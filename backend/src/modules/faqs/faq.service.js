import { Faq } from '../../models/Faq.js';
import { cleanString } from '../../utils/sanitize.js';

export async function listPublicFaqs({ locationSlug }) {
  const filter = { isActive: true };
  if (locationSlug) filter.locationSlug = locationSlug;
  return Faq.find(filter).sort({ displayOrder: 1, createdAt: 1 }).lean();
}

export async function listAdminFaqs({ search = '', category = '', status = '', locationSlug = '' }) {
  const filter = {};
  if (category && category !== 'all') filter.category = category;
  if (locationSlug && locationSlug !== 'all') filter.locationSlug = locationSlug;
  if (status === 'active') filter.isActive = true;
  if (status === 'inactive') filter.isActive = false;
  if (search) {
    const rx = new RegExp(search.trim(), 'i');
    filter.$or = [{ question: rx }, { answer: rx }];
  }
  return Faq.find(filter).sort({ locationSlug: 1, displayOrder: 1, createdAt: 1 }).lean();
}

export async function getFaqById(id) {
  const doc = await Faq.findById(id).lean();
  if (!doc) {
    const err = new Error('FAQ not found.');
    err.statusCode = 404;
    throw err;
  }
  return doc;
}

export async function createFaq(payload) {
  const question = cleanString(payload.question);
  const answer = cleanString(payload.answer);
  if (!question || !answer) {
    const err = new Error('Question and answer are required.');
    err.statusCode = 400;
    throw err;
  }

  return Faq.create({
    question,
    answer,
    category: cleanString(payload.category) || 'General',
    locationSlug: cleanString(payload.locationSlug) || 'general',
    displayOrder: Number(payload.displayOrder) || 0,
    isActive: payload.isActive !== undefined ? Boolean(payload.isActive) : true,
    schemaEligible:
      payload.schemaEligible !== undefined ? Boolean(payload.schemaEligible) : true,
  });
}

export async function updateFaq(id, payload) {
  const doc = await Faq.findById(id);
  if (!doc) {
    const err = new Error('FAQ not found.');
    err.statusCode = 404;
    throw err;
  }

  if (payload.question !== undefined) doc.question = cleanString(payload.question);
  if (payload.answer !== undefined) doc.answer = cleanString(payload.answer);
  if (payload.category !== undefined) doc.category = cleanString(payload.category);
  if (payload.locationSlug !== undefined) doc.locationSlug = cleanString(payload.locationSlug);
  if (payload.displayOrder !== undefined) doc.displayOrder = Number(payload.displayOrder) || 0;
  if (payload.isActive !== undefined) doc.isActive = Boolean(payload.isActive);
  if (payload.schemaEligible !== undefined) doc.schemaEligible = Boolean(payload.schemaEligible);

  await doc.save();
  return doc;
}

export async function deleteFaq(id) {
  const doc = await Faq.findByIdAndDelete(id);
  if (!doc) {
    const err = new Error('FAQ not found.');
    err.statusCode = 404;
    throw err;
  }
  return doc;
}
