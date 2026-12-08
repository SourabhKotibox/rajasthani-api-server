import { Membership, Profile, ProfileEdit, User } from '../models/index.js';

/** Text fields an approved talent may submit. Media, status, and account fields are not in this map. */
const FIELD_TYPES = {
  displayName: 'string',
  fullName: 'string',
  stageName: 'string',
  categories: 'string[]',
  yearsOfExperience: 'number',
  location: 'string',
  bio: 'string',
  skills: 'string[]',
  languages: 'string[]',
  instagramUrl: 'string',
  youtubeUrl: 'string',
  imdbUrl: 'string',
  gender: 'string',
  age: 'number',
  phone: 'string',
  height: 'number',
  website: 'string',
  fatherName: 'string',
  dob: 'string',
  qualification: 'string',
  presentStatus: 'string',
  address: 'string',
  pincode: 'string',
  contact: 'string',
  occupation: 'string',
  place: 'string',
  aadharNo: 'string',
  proposedBy: 'string',
  proposedByMembershipNo: 'string',
  secondedBy: 'string',
  secondedByMembershipNo: 'string',
};

const IGNORED_KEYS = new Set(['id', '_id']);

const BLOCKED_KEYS = [
  'photoUrl', 'imageUrl', 'file', 'filename', 'portfolio', 'status', 'isFeatured',
  'userId', 'profileId', 'password', 'email', 'role', 'accountStatus', 'visible',
  'membershipNo', 'cardColor', 'paymentId', 'pendingEdit',
];

const PROFILE_KEYS = new Set([
  'displayName', 'stageName', 'categories', 'yearsOfExperience', 'location', 'bio',
  'skills', 'languages', 'instagramUrl', 'youtubeUrl', 'imdbUrl', 'gender', 'age',
  'phone', 'height', 'website',
]);

const MEMBERSHIP_KEYS = new Set([
  'fatherName', 'dob', 'qualification', 'presentStatus', 'address', 'pincode',
  'contact', 'occupation', 'place', 'aadharNo', 'proposedBy', 'proposedByMembershipNo',
  'secondedBy', 'secondedByMembershipNo',
]);

export function profileEditsRequireApproval() {
  const raw = process.env.PROFILE_EDITS_REQUIRE_APPROVAL;
  if (raw === undefined || raw === '') return true;
  return !['0', 'false', 'no', 'off'].includes(String(raw).trim().toLowerCase());
}

function parseValue(type, value) {
  if (value === null) return { value: null };
  if (type === 'string') {
    if (typeof value !== 'string') return { error: 'must be a string' };
    return { value };
  }
  if (type === 'number') {
    if (typeof value === 'number' && Number.isFinite(value)) return { value };
    if (typeof value === 'string' && value.trim() !== '' && Number.isFinite(Number(value))) {
      return { value: Number(value) };
    }
    return { error: 'must be a number' };
  }
  if (typeof value === 'string') {
    return { value: value.split(',').map((item) => item.trim()).filter(Boolean) };
  }
  if (!Array.isArray(value) || value.some((item) => typeof item !== 'string')) {
    return { error: 'must be an array of strings' };
  }
  return { value: value.map((item) => item.trim()).filter(Boolean) };
}

export function parseProfileEdit(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { ok: false, status: 400, error: 'A JSON object of text fields is required' };
  }
  const blocked = BLOCKED_KEYS.filter((key) => Object.prototype.hasOwnProperty.call(body, key));
  if (blocked.length) {
    return {
      ok: false,
      status: 400,
      error: `These fields cannot be changed by a talent account: ${blocked.join(', ')}`,
      code: 'field_not_editable',
      fields: blocked,
    };
  }
  const unknown = Object.keys(body).filter((key) => !IGNORED_KEYS.has(key) && !Object.prototype.hasOwnProperty.call(FIELD_TYPES, key));
  if (unknown.length) {
    return {
      ok: false,
      status: 400,
      error: `Unknown fields: ${unknown.join(', ')}`,
      code: 'field_not_editable',
      fields: unknown,
    };
  }

  const proposed = {};
  for (const [key, type] of Object.entries(FIELD_TYPES)) {
    if (!Object.prototype.hasOwnProperty.call(body, key)) continue;
    const parsed = parseValue(type, body[key]);
    if (parsed.error) {
      return { ok: false, status: 400, error: `${key} ${parsed.error}`, code: 'invalid_field', fields: [key] };
    }
    proposed[key] = parsed.value;
  }
  if (Object.prototype.hasOwnProperty.call(proposed, 'fullName') && !Object.prototype.hasOwnProperty.call(proposed, 'displayName')) {
    proposed.displayName = proposed.fullName;
  }
  delete proposed.fullName;
  if (Object.prototype.hasOwnProperty.call(proposed, 'phone') && !Object.prototype.hasOwnProperty.call(proposed, 'contact')) {
    proposed.contact = proposed.phone;
  } else if (Object.prototype.hasOwnProperty.call(proposed, 'contact') && !Object.prototype.hasOwnProperty.call(proposed, 'phone')) {
    proposed.phone = proposed.contact;
  }
  if (!Object.keys(proposed).length) {
    return { ok: false, status: 400, error: 'At least one editable text field is required' };
  }
  return { ok: true, proposed };
}

export function presentEdit(edit) {
  if (!edit) return null;
  return {
    id: edit._id,
    profileId: edit.profileId,
    userId: edit.userId,
    status: edit.status,
    proposed: edit.proposed || {},
    reviewNote: edit.reviewNote || '',
    reviewedBy: edit.reviewedBy || null,
    reviewedAt: edit.reviewedAt || null,
    createdAt: edit.createdAt,
    updatedAt: edit.updatedAt,
  };
}

function sameValue(left, right) {
  return JSON.stringify(left ?? null) === JSON.stringify(right ?? null);
}

export function currentFlat(profile, membership) {
  const current = {};
  for (const key of PROFILE_KEYS) current[key] = profile?.[key] ?? null;
  for (const key of MEMBERSHIP_KEYS) current[key] = membership?.[key] ?? null;
  current.fullName = profile?.displayName ?? null;
  return current;
}

export function diffChanges(current, proposed) {
  return Object.keys(proposed || {}).map((field) => ({
    field,
    from: current[field] ?? null,
    to: proposed[field],
    changed: !sameValue(current[field] ?? null, proposed[field]),
  }));
}

export async function applyProposedEdit(edit) {
  const proposed = edit.proposed || {};
  const profileUpdate = {};
  const membershipUpdate = {};
  for (const [key, value] of Object.entries(proposed)) {
    if (PROFILE_KEYS.has(key)) profileUpdate[key] = value;
    if (MEMBERSHIP_KEYS.has(key)) membershipUpdate[key] = value;
  }
  if (Object.prototype.hasOwnProperty.call(profileUpdate, 'displayName')) {
    membershipUpdate.name = profileUpdate.displayName;
  }

  let profile = await Profile.findById(edit.profileId).lean();
  if (Object.keys(profileUpdate).length) {
    profile = await Profile.findByIdAndUpdate(edit.profileId, { $set: profileUpdate }, { new: true }).lean();
  }
  let membership = await Membership.findOne({ userId: edit.userId }).lean();
  if (Object.keys(membershipUpdate).length) {
    if (membership) {
      membership = await Membership.findByIdAndUpdate(membership._id, { $set: membershipUpdate }, { new: true }).lean();
    } else {
      const created = await Membership.create({ userId: edit.userId, status: 'pending', ...membershipUpdate });
      membership = created.toObject();
    }
  }
  if (Object.prototype.hasOwnProperty.call(profileUpdate, 'displayName')) {
    await User.updateOne({ _id: edit.userId }, { $set: { fullName: profileUpdate.displayName } });
  }
  return { profile, membership };
}

export async function ownProfileView(userId) {
  const profile = await Profile.findOne({ userId }).lean();
  const membership = await Membership.findOne({ userId }).lean();
  const pending = await ProfileEdit.findOne({ userId, status: 'pending' }).sort({ updatedAt: -1 }).lean();
  const reviewed = await ProfileEdit.findOne({ userId, status: { $in: ['approved', 'rejected'] } }).sort({ reviewedAt: -1, updatedAt: -1 }).lean();
  return {
    profile: profile ? { ...profile, id: profile._id } : null,
    membership: membership ? { ...membership, id: membership._id } : null,
    pendingEdit: presentEdit(pending),
    latestReviewedEdit: presentEdit(reviewed),
    editsRequireApproval: profileEditsRequireApproval(),
  };
}

export async function saveTalentEdit({ profile, userId, proposed, reviewerId }) {
  const now = new Date();
  if (!profileEditsRequireApproval()) {
    await ProfileEdit.updateMany(
      { profileId: profile._id, userId, status: 'pending' },
      { $set: { status: 'rejected', reviewNote: 'Superseded by an immediate save', reviewedAt: now, updatedAt: now } }
    );
    const applied = await applyProposedEdit({ profileId: profile._id, userId, proposed });
    const edit = await ProfileEdit.create({
      profileId: profile._id,
      userId,
      status: 'approved',
      proposed,
      reviewNote: 'Applied immediately because PROFILE_EDITS_REQUIRE_APPROVAL is off',
      reviewedBy: reviewerId || null,
      reviewedAt: now,
      createdAt: now,
      updatedAt: now,
    });
    return { appliedImmediately: true, edit, ...applied };
  }

  const existing = await ProfileEdit.findOne({ profileId: profile._id, userId, status: 'pending' });
  if (existing) {
    existing.proposed = proposed;
    existing.markModified('proposed');
    existing.updatedAt = now;
    await existing.save();
    return { appliedImmediately: false, edit: existing.toObject(), profile, membership: await Membership.findOne({ userId }).lean() };
  }
  const edit = await ProfileEdit.create({
    profileId: profile._id,
    userId,
    status: 'pending',
    proposed,
    createdAt: now,
    updatedAt: now,
  });
  return { appliedImmediately: false, edit: edit.toObject(), profile, membership: await Membership.findOne({ userId }).lean() };
}
