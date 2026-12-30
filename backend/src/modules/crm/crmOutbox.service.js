import { ENV } from '../../config/env.js';
import { CrmOutboxEvent } from '../../models/CrmOutboxEvent.js';

const REQUEST_TIMEOUT_MS = 10_000;
const STALE_LOCK_MS = 5 * 60 * 1000;
const BASE_BACKOFF_SECONDS = 60;
const MAX_BACKOFF_SECONDS = 6 * 60 * 60; // 6 hours
const DEFAULT_MAX_ATTEMPTS = 10;

let workerTimer = null;
let startupTimer = null;
let sweepRunning = false;
let warnedMissingConfig = false;

function normalizeUtm(rawUtm) {
  const src = rawUtm && typeof rawUtm === 'object' ? rawUtm : {};
  return {
    source: String(src.source || '').trim(),
    medium: String(src.medium || '').trim(),
    campaign: String(src.campaign || '').trim(),
    term: String(src.term || '').trim(),
    content: String(src.content || '').trim(),
  };
}

function resolveFormName({ leadType, formName, pageUrl }) {
  const explicit = String(formName || '').trim();
  if (explicit) return explicit;
  if (leadType === 'doctor_inquiry') return 'Doctor Directory Application';
  const url = String(pageUrl || '').toLowerCase();
  if (url.includes('/contact-us')) return 'Contact Form';
  if (url.includes('/request-an-appointment')) return 'Appointment Request Form';
  return 'Appointment Inquiry Form';
}

function extractCrmLeadId(body) {
  if (!body || typeof body !== 'object') return '';
  const nested = body.data && typeof body.data === 'object' ? body.data : null;
  const candidate =
    body.crmLeadId ??
    body.leadId ??
    body.id ??
    body._id ??
    nested?.crmLeadId ??
    nested?.leadId ??
    nested?.id ??
    nested?._id ??
    '';
  return candidate ? String(candidate) : '';
}

function extractDuplicateFlag(body) {
  if (!body || typeof body !== 'object') return false;
  const nested = body.data && typeof body.data === 'object' ? body.data : null;
  return Boolean(
    body.duplicate ||
      body.idempotent ||
      body.isDuplicate ||
      nested?.duplicate ||
      nested?.idempotent ||
      nested?.isDuplicate
  );
}

function computeNextAttemptAt(attemptsCompleted) {
  const exp = Math.min(
    BASE_BACKOFF_SECONDS * Math.pow(2, Math.max(0, attemptsCompleted - 1)),
    MAX_BACKOFF_SECONDS
  );
  // Add small +/-10% jitter to avoid thundering herd on CRM recovery
  const jitter = exp * 0.1 * (Math.random() * 2 - 1);
  return new Date(Date.now() + Math.max(30, Math.round(exp + jitter)) * 1000);
}

function getCrmConfig() {
  const baseUrl = String(ENV.CRM_BASE_URL || '')
    .trim()
    .replace(/\/+$/, '');
  const apiKey = String(ENV.CRM_API_KEY || '').trim();
  return { baseUrl, apiKey, ready: Boolean(baseUrl && apiKey) };
}

function safeTruncate(value, maxLen = 800) {
  const text = typeof value === 'string' ? value : JSON.stringify(value ?? '');
  return text.length > maxLen ? `${text.slice(0, maxLen)}…` : text;
}

/**
 * Builds the exact CRM lead ingestion payload (never includes websiteId).
 */
export function buildCrmLeadPayload({ lead, leadType, requestContext = {} }) {
  const externalLeadId = String(lead._id);
  const pageUrl = String(
    requestContext.pageUrl || requestContext.referer || ''
  ).trim();
  const utm = normalizeUtm(requestContext.utm);
  const formName = resolveFormName({
    leadType,
    formName: requestContext.formName,
    pageUrl,
  });

  if (leadType === 'doctor_inquiry') {
    const fallbackMessage = [
      lead.clinicName ? `Clinic: ${lead.clinicName}` : '',
      lead.specialty ? `Specialty: ${lead.specialty}` : '',
      lead.location ? `Location: ${lead.location}` : '',
    ]
      .filter(Boolean)
      .join(' | ');

    return {
      name: String(lead.doctorName || '').trim(),
      email: String(lead.email || '').trim(),
      phone: String(lead.phone || '').trim(),
      message: String(lead.notes || '').trim() || fallbackMessage,
      source: 'website_form',
      formName,
      pageUrl,
      externalLeadId,
      utm,
      metadata: {
        leadType: 'doctor_inquiry',
        clinicName: String(lead.clinicName || '').trim(),
        specialty: String(lead.specialty || '').trim(),
        location: String(lead.location || '').trim(),
        insuranceAccepted: Array.isArray(lead.insuranceAccepted)
          ? lead.insuranceAccepted
          : [],
      },
    };
  }

  return {
    name: String(lead.name || '').trim(),
    email: String(lead.email || '').trim(),
    phone: String(lead.phone || '').trim(),
    message: String(lead.message || '').trim(),
    source: 'website_form',
    formName,
    pageUrl,
    externalLeadId,
    utm,
    metadata: {
      leadType: 'appointment',
      zipCode: String(lead.zipCode || '').trim(),
      accidentDate: String(lead.accidentDate || '').trim(),
      hasAttorney: String(lead.hasAttorney || '').trim(),
      doctorName: String(lead.doctorName || '').trim(),
      doctorPhone: String(lead.doctorPhone || '').trim(),
      refererTitle: String(lead.refererTitle || '').trim(),
    },
  };
}

/**
 * Persists a CrmOutboxEvent (idempotent on externalLeadId & idempotencyKey)
 * and kicks off a non-blocking async dispatch immediately.
 */
export async function enqueueCrmLead({ lead, leadType, requestContext = {} }) {
  try {
    if (!lead?._id) return null;
    const externalLeadId = String(lead._id);
    const payload = buildCrmLeadPayload({ lead, leadType, requestContext });
    const leadCollection =
      leadType === 'doctor_inquiry' ? 'doctor_inquiries' : 'appointments';

    const event = await CrmOutboxEvent.findOneAndUpdate(
      { externalLeadId },
      {
        $setOnInsert: {
          externalLeadId,
          idempotencyKey: externalLeadId,
          leadType,
          leadCollection,
          payload,
          status: 'pending',
          attempts: 0,
          maxAttempts: DEFAULT_MAX_ATTEMPTS,
          nextAttemptAt: new Date(),
        },
      },
      { upsert: true, new: true }
    );

    if (event.status === 'pending') {
      setImmediate(() => {
        dispatchOutboxEvent(event._id).catch((err) => {
          console.error(
            `CRM async dispatch error for ${externalLeadId}:`,
            err.message
          );
        });
      });
    }

    return event;
  } catch (err) {
    // Never disrupt primary lead storage or email notifications
    console.error('Failed to enqueue CRM outbox event:', err.message);
    return null;
  }
}

/**
 * Sends a single outbox event to the Sales CRM API with idempotency headers
 * and persists outcome/backoff state.
 */
export async function dispatchOutboxEvent(eventId) {
  const { baseUrl, apiKey, ready } = getCrmConfig();
  if (!ready) {
    if (!warnedMissingConfig) {
      warnedMissingConfig = true;
      console.warn(
        'CRM sync skipped: CRM_BASE_URL or CRM_API_KEY is not configured. Events remain queued in crm_outbox_events.'
      );
    }
    return { skipped: true, reason: 'missing_config' };
  }
  warnedMissingConfig = false;

  const now = new Date();
  const staleBefore = new Date(now.getTime() - STALE_LOCK_MS);

  // Atomically claim the event to avoid duplicate concurrent sends
  const event = await CrmOutboxEvent.findOneAndUpdate(
    {
      _id: eventId,
      $or: [
        { status: 'pending', nextAttemptAt: { $lte: now } },
        { status: 'processing', lockedAt: { $lte: staleBefore } },
      ],
    },
    {
      $set: { status: 'processing', lockedAt: now },
    },
    { new: true }
  );

  if (!event) {
    return { skipped: true, reason: 'not_claimable' };
  }

  const endpoint = `${baseUrl}/api/v1/integrations/leads`;
  const nextAttemptCount = (event.attempts || 0) + 1;

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': apiKey,
        'Idempotency-Key': event.idempotencyKey,
      },
      body: JSON.stringify(event.payload),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });

    const rawText = await response.text();
    let parsed = null;
    if (rawText) {
      try {
        parsed = JSON.parse(rawText);
      } catch {
        parsed = { raw: safeTruncate(rawText, 500) };
      }
    }

    if (response.ok) {
      const crmLeadId = extractCrmLeadId(parsed);
      const isDuplicate = extractDuplicateFlag(parsed);

      await CrmOutboxEvent.updateOne(
        { _id: event._id },
        {
          $set: {
            status: 'synced',
            crmLeadId,
            isDuplicate,
            syncedAt: new Date(),
            lastHttpStatus: response.status,
            lastError: '',
            lastResponse: parsed,
            lockedAt: null,
            attempts: nextAttemptCount,
          },
        }
      );

      console.log(
        `CRM lead synced: externalLeadId=${event.externalLeadId} status=${response.status}${crmLeadId ? ` crmLeadId=${crmLeadId}` : ''}${isDuplicate ? ' (duplicate/idempotent)' : ''}`
      );
      return { ok: true, status: response.status, crmLeadId, isDuplicate };
    }

    const isRetryable = response.status === 429 || response.status >= 500;
    const errorMsg = `HTTP ${response.status}: ${safeTruncate(rawText || response.statusText, 400)}`;

    if (isRetryable && nextAttemptCount < (event.maxAttempts || DEFAULT_MAX_ATTEMPTS)) {
      const nextAttemptAt = computeNextAttemptAt(nextAttemptCount);
      await CrmOutboxEvent.updateOne(
        { _id: event._id },
        {
          $set: {
            status: 'pending',
            nextAttemptAt,
            lastHttpStatus: response.status,
            lastError: errorMsg,
            lastResponse: parsed,
            lockedAt: null,
            attempts: nextAttemptCount,
          },
        }
      );
      console.warn(
        `CRM lead retry scheduled: externalLeadId=${event.externalLeadId} attempt=${nextAttemptCount} next=${nextAttemptAt.toISOString()} (${errorMsg})`
      );
      return { ok: false, retryable: true, status: response.status };
    }

    await CrmOutboxEvent.updateOne(
      { _id: event._id },
      {
        $set: {
          status: 'failed',
          lastHttpStatus: response.status,
          lastError: errorMsg,
          lastResponse: parsed,
          lockedAt: null,
          attempts: nextAttemptCount,
        },
      }
    );
    console.error(
      `CRM lead sync failed permanently: externalLeadId=${event.externalLeadId} attempt=${nextAttemptCount} (${errorMsg})`
    );
    return { ok: false, retryable: false, status: response.status };
  } catch (err) {
    const errorMsg = safeTruncate(err?.message || String(err), 400);
    if (nextAttemptCount < (event.maxAttempts || DEFAULT_MAX_ATTEMPTS)) {
      const nextAttemptAt = computeNextAttemptAt(nextAttemptCount);
      await CrmOutboxEvent.updateOne(
        { _id: event._id },
        {
          $set: {
            status: 'pending',
            nextAttemptAt,
            lastHttpStatus: null,
            lastError: errorMsg,
            lockedAt: null,
            attempts: nextAttemptCount,
          },
        }
      );
      console.warn(
        `CRM lead network retry scheduled: externalLeadId=${event.externalLeadId} attempt=${nextAttemptCount} next=${nextAttemptAt.toISOString()} (${errorMsg})`
      );
      return { ok: false, retryable: true, error: errorMsg };
    }

    await CrmOutboxEvent.updateOne(
      { _id: event._id },
      {
        $set: {
          status: 'failed',
          lastHttpStatus: null,
          lastError: errorMsg,
          lockedAt: null,
          attempts: nextAttemptCount,
        },
      }
    );
    console.error(
      `CRM lead network sync failed permanently: externalLeadId=${event.externalLeadId} (${errorMsg})`
    );
    return { ok: false, retryable: false, error: errorMsg };
  }
}

export async function processPendingCrmOutbox({ batchSize = 10 } = {}) {
  if (sweepRunning) return { skipped: true, reason: 'already_running' };
  const { ready } = getCrmConfig();
  if (!ready) {
    if (!warnedMissingConfig) {
      warnedMissingConfig = true;
      console.warn(
        'CRM outbox worker waiting: set CRM_BASE_URL and CRM_API_KEY in backend/.env to enable live sync.'
      );
    }
    return { skipped: true, reason: 'missing_config' };
  }

  sweepRunning = true;
  try {
    const now = new Date();
    const staleBefore = new Date(now.getTime() - STALE_LOCK_MS);
    const dueEvents = await CrmOutboxEvent.find({
      $or: [
        { status: 'pending', nextAttemptAt: { $lte: now } },
        { status: 'processing', lockedAt: { $lte: staleBefore } },
      ],
    })
      .sort({ nextAttemptAt: 1, createdAt: 1 })
      .limit(batchSize)
      .select('_id')
      .lean();

    for (const ev of dueEvents) {
      await dispatchOutboxEvent(ev._id);
    }

    return { processed: dueEvents.length };
  } catch (err) {
    console.error('CRM outbox sweep error:', err.message);
    return { error: err.message };
  } finally {
    sweepRunning = false;
  }
}

export function startCrmOutboxWorker({
  intervalMs = ENV.CRM_OUTBOX_INTERVAL_MS || 60_000,
} = {}) {
  if (workerTimer) return;

  const safeInterval = Math.max(10_000, Number(intervalMs) || 60_000);
  const { ready } = getCrmConfig();
  if (!ready) {
    console.warn(
      'CRM outbox worker started in standby mode: CRM_BASE_URL or CRM_API_KEY missing in backend/.env.'
    );
    warnedMissingConfig = true;
  } else {
    console.log(
      `CRM outbox worker started (interval: ${Math.round(safeInterval / 1000)}s, target: ${ENV.CRM_BASE_URL})`
    );
  }

  startupTimer = setTimeout(() => {
    processPendingCrmOutbox().catch(() => {});
  }, 5_000);
  startupTimer.unref?.();

  workerTimer = setInterval(() => {
    processPendingCrmOutbox().catch(() => {});
  }, safeInterval);
  workerTimer.unref?.();
}

export function stopCrmOutboxWorker() {
  if (startupTimer) {
    clearTimeout(startupTimer);
    startupTimer = null;
  }
  if (workerTimer) {
    clearInterval(workerTimer);
    workerTimer = null;
  }
}
