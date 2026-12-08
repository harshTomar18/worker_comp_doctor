import { ProviderClick } from '../../models/ProviderClick.js';
import { cleanString } from '../../utils/sanitize.js';

export async function recordProviderClick(payload = {}, meta = {}) {
  const providerName = cleanString(payload.providerName);
  const buttonType = payload.buttonType === 'call' ? 'call' : 'book_appointment';

  if (!providerName) {
    const err = new Error('providerName is required.');
    err.statusCode = 400;
    throw err;
  }

  return ProviderClick.create({
    providerId: cleanString(payload.providerId || ''),
    providerName,
    specialty: cleanString(payload.specialty || ''),
    location: cleanString(payload.location || ''),
    phone: cleanString(payload.phone || ''),
    buttonType,
    pagePath: cleanString(payload.pagePath || '/').slice(0, 200),
    ip: cleanString(meta.ip || ''),
    userAgent: cleanString(meta.userAgent || '').slice(0, 300),
  });
}

export async function listAdminProviderClicks({
  page = 1,
  limit = 20,
  search = '',
  buttonType = 'all',
}) {
  const filter = {};
  if (buttonType && buttonType !== 'all') {
    filter.buttonType = buttonType;
  }
  if (search && search.trim()) {
    const rx = new RegExp(search.trim(), 'i');
    filter.$or = [
      { providerName: rx },
      { specialty: rx },
      { location: rx },
      { pagePath: rx },
    ];
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(1000, Math.max(1, Number(limit) || 20));
  const skip = (pageNum - 1) * limitNum;

  const [items, total, totalClicks, bookClicks, callClicks] = await Promise.all([
    ProviderClick.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limitNum).lean(),
    ProviderClick.countDocuments(filter),
    ProviderClick.countDocuments(),
    ProviderClick.countDocuments({ buttonType: 'book_appointment' }),
    ProviderClick.countDocuments({ buttonType: 'call' }),
  ]);

  return {
    items,
    summary: {
      totalClicks,
      bookClicks,
      callClicks,
    },
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.max(1, Math.ceil(total / limitNum)),
    },
  };
}
