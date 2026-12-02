import { Provider } from '../../models/Provider.js';
import { cleanString, slugify } from '../../utils/sanitize.js';

function mapPublicProvider(doc) {
  return {
    id: doc.slug || doc._id.toString(),
    _id: doc._id,
    name: doc.name,
    specialty: doc.specialty,
    category: doc.category,
    location: doc.location,
    address: doc.address,
    city: doc.city || '',
    state: doc.state || '',
    zipCode: doc.zipCode || '',
    phone: doc.phone || '',
    email: doc.email || '',
    website: doc.website || '',
    description: doc.description || '',
    experience: doc.experience || '',
    services: doc.services || [],
    availability: doc.availability || '',
    image: doc.image || '',
    insurance: doc.insurance || ["Workers' Comp"],
    verified: Boolean(doc.verified),
    featured: Boolean(doc.featured),
    isActive: Boolean(doc.isActive),
  };
}

export async function listPublicProviders({ category, location, featured, search }) {
  const filter = { isActive: true };
  if (category && category !== 'All') filter.category = category;
  if (location && location !== 'All') filter.location = location;
  if (featured === 'true') filter.featured = true;
  if (search) {
    const rx = new RegExp(search.trim(), 'i');
    filter.$or = [{ name: rx }, { specialty: rx }, { location: rx }, { address: rx }];
  }
  const docs = await Provider.find(filter).sort({ featured: -1, createdAt: 1 }).lean();
  return docs.map(mapPublicProvider);
}

export async function listAdminProviders({
  page = 1,
  limit = 12,
  search = '',
  category = '',
  location = '',
  status = '',
}) {
  const filter = {};
  if (category && category !== 'All') filter.category = category;
  if (location && location !== 'All') filter.location = location;
  if (status === 'active') filter.isActive = true;
  if (status === 'inactive') filter.isActive = false;
  if (search) {
    const rx = new RegExp(search.trim(), 'i');
    filter.$or = [{ name: rx }, { specialty: rx }, { location: rx }, { address: rx }];
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 12));
  const skip = (pageNum - 1) * limitNum;

  const [items, total] = await Promise.all([
    Provider.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limitNum).lean(),
    Provider.countDocuments(filter),
  ]);

  return {
    items,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.max(1, Math.ceil(total / limitNum)),
    },
  };
}

export async function getProviderById(id) {
  const doc = await Provider.findById(id).lean();
  if (!doc) {
    const err = new Error('Provider not found.');
    err.statusCode = 404;
    throw err;
  }
  return doc;
}

export async function createProvider(payload) {
  const name = cleanString(payload.name);
  if (!name) {
    const err = new Error('Provider name is required.');
    err.statusCode = 400;
    throw err;
  }
  const baseSlug = slugify(payload.slug || name) || `provider-${Date.now()}`;
  const existing = await Provider.findOne({ slug: baseSlug }).lean();
  const slug = existing ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

  const doc = await Provider.create({
    slug,
    name,
    specialty: cleanString(payload.specialty),
    category: cleanString(payload.category),
    location: cleanString(payload.location),
    address: cleanString(payload.address),
    city: cleanString(payload.city),
    state: cleanString(payload.state),
    zipCode: cleanString(payload.zipCode),
    phone: cleanString(payload.phone),
    email: cleanString(payload.email),
    website: cleanString(payload.website),
    description: cleanString(payload.description),
    experience: cleanString(payload.experience),
    services: Array.isArray(payload.services) ? payload.services : [],
    availability: cleanString(payload.availability),
    image: cleanString(payload.image),
    insurance:
      Array.isArray(payload.insurance) && payload.insurance.length > 0
        ? payload.insurance
        : ["Workers' Comp"],
    verified: payload.verified !== undefined ? Boolean(payload.verified) : true,
    featured: Boolean(payload.featured),
    isActive: payload.isActive !== undefined ? Boolean(payload.isActive) : true,
  });

  return doc;
}

export async function updateProvider(id, payload) {
  const doc = await Provider.findById(id);
  if (!doc) {
    const err = new Error('Provider not found.');
    err.statusCode = 404;
    throw err;
  }

  const fields = [
    'name',
    'specialty',
    'category',
    'location',
    'address',
    'city',
    'state',
    'zipCode',
    'phone',
    'email',
    'website',
    'description',
    'experience',
    'availability',
    'image',
  ];
  for (const f of fields) {
    if (payload[f] !== undefined) doc[f] = cleanString(payload[f]);
  }
  if (Array.isArray(payload.services)) doc.services = payload.services;
  if (Array.isArray(payload.insurance)) doc.insurance = payload.insurance;
  if (payload.verified !== undefined) doc.verified = Boolean(payload.verified);
  if (payload.featured !== undefined) doc.featured = Boolean(payload.featured);
  if (payload.isActive !== undefined) doc.isActive = Boolean(payload.isActive);

  await doc.save();
  return doc;
}

export async function deleteProvider(id) {
  const doc = await Provider.findByIdAndDelete(id);
  if (!doc) {
    const err = new Error('Provider not found.');
    err.statusCode = 404;
    throw err;
  }
  return doc;
}
