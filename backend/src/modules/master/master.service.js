import { MasterItem } from '../../models/MasterItem.js';
import { cleanString, slugify } from '../../utils/sanitize.js';

export async function listPublicMaster({ type }) {
  const filter = { isActive: true };
  if (type && ['specialty', 'location'].includes(type)) {
    filter.type = type;
  }
  return MasterItem.find(filter).sort({ displayOrder: 1, name: 1 }).lean();
}

export async function listAdminMaster({ type }) {
  const filter = {};
  if (type && ['specialty', 'location'].includes(type)) {
    filter.type = type;
  }
  return MasterItem.find(filter).sort({ type: 1, displayOrder: 1, name: 1 }).lean();
}

export async function createMasterItem(payload) {
  const type = cleanString(payload.type);
  const name = cleanString(payload.name);
  if (!['specialty', 'location'].includes(type)) {
    const err = new Error('Master type must be "specialty" or "location".');
    err.statusCode = 400;
    throw err;
  }
  if (!name) {
    const err = new Error('Name is required.');
    err.statusCode = 400;
    throw err;
  }
  const slug = slugify(payload.slug || name);
  return MasterItem.create({
    type,
    name,
    slug,
    city: type === 'location' ? cleanString(payload.city || '') : '',
    state: type === 'location' ? cleanString(payload.state || '') : '',
    displayOrder: Number(payload.displayOrder) || 0,
    isActive: payload.isActive !== undefined ? Boolean(payload.isActive) : true,
  });
}

export async function updateMasterItem(id, payload) {
  const doc = await MasterItem.findById(id);
  if (!doc) {
    const err = new Error('Master item not found.');
    err.statusCode = 404;
    throw err;
  }
  if (payload.name !== undefined) {
    doc.name = cleanString(payload.name);
    if (!payload.slug) doc.slug = slugify(doc.name);
  }
  if (payload.slug !== undefined) doc.slug = slugify(payload.slug);
  if (doc.type === 'location') {
    if (payload.city !== undefined) doc.city = cleanString(payload.city);
    if (payload.state !== undefined) doc.state = cleanString(payload.state);
  }
  if (payload.displayOrder !== undefined) doc.displayOrder = Number(payload.displayOrder) || 0;
  if (payload.isActive !== undefined) doc.isActive = Boolean(payload.isActive);
  await doc.save();
  return doc;
}

export async function deleteMasterItem(id) {
  const doc = await MasterItem.findByIdAndDelete(id);
  if (!doc) {
    const err = new Error('Master item not found.');
    err.statusCode = 404;
    throw err;
  }
  return doc;
}
