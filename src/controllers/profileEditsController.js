import { Membership, Profile, ProfileEdit, User } from '../models/index.js';
import { publicUser } from '../data/db.js';
import {
  applyProposedEdit,
  currentFlat,
  diffChanges,
  ownProfileView,
  parseProfileEdit,
  presentEdit,
  profileEditsRequireApproval,
  saveTalentEdit,
} from '../services/profileEdits.js';

function withDoc(doc) {
  if (!doc) return null;
  return { ...doc, id: doc._id };
}

export async function getMine(req, res) {
  try {
    const view = await ownProfileView(req.user.id);
    if (!view.profile) return res.status(404).json({ error: 'Profile not found' });
    return res.json({ user: req.user, ...view });
  } catch (err) {
    return res.status(500).json({ error: 'Server error' });
  }
}

export async function submitMine(req, res) {
  try {
    if (req.user.role !== 'talent') {
      return res.status(403).json({ error: 'Admins update a profile directly with PUT /api/profiles/:id' });
    }
    const profile = await Profile.findOne({ userId: req.user.id });
    if (!profile) return res.status(404).json({ error: 'Profile not found' });
    if (profile.status !== 'approved') {
      return res.status(403).json({ error: 'Your profile is not live', code: 'profile_not_live' });
    }

    const parsed = parseProfileEdit(req.body);
    if (!parsed.ok) {
      return res.status(parsed.status).json({ error: parsed.error, code: parsed.code, fields: parsed.fields });
    }

    const saved = await saveTalentEdit({
      profile: profile.toObject(),
      userId: req.user.id,
      proposed: parsed.proposed,
    });
    const live = saved.appliedImmediately
      ? await Profile.findById(profile._id).lean()
      : profile.toObject();
    const message = saved.appliedImmediately
      ? 'Your changes were saved to the live profile.'
      : 'Your changes are pending admin approval. The live profile is unchanged.';
    return res.status(saved.appliedImmediately ? 200 : 202).json({
      message,
      editsRequireApproval: profileEditsRequireApproval(),
      appliedImmediately: saved.appliedImmediately,
      pendingEdit: saved.appliedImmediately ? null : presentEdit(saved.edit),
      profile: withDoc(live),
    });
  } catch (err) {
    return res.status(500).json({ error: 'Server error' });
  }
}

export async function listEdits(req, res) {
  try {
    const status = req.query.status || 'pending';
    if (!['pending', 'approved', 'rejected', 'all'].includes(status)) {
      return res.status(400).json({ error: 'status must be pending, approved, rejected, or all' });
    }
    const query = {};
    if (status !== 'all') query.status = status;
    const rows = await ProfileEdit.find(query).sort({ updatedAt: -1 }).lean();
    const userIds = [...new Set(rows.map((row) => String(row.userId)))];
    const profileIds = [...new Set(rows.map((row) => String(row.profileId)))];
    const [users, profiles] = await Promise.all([
      User.find({ _id: { $in: userIds } }).select('email fullName role accountStatus'),
      Profile.find({ _id: { $in: profileIds } }).select('displayName status'),
    ]);
    const usersById = new Map(users.map((user) => [String(user._id), user]));
    const profilesById = new Map(profiles.map((profile) => [String(profile._id), profile]));
    res.json(rows.map((row) => {
      const user = usersById.get(String(row.userId));
      const profile = profilesById.get(String(row.profileId));
      return {
        ...presentEdit(row),
        fields: Object.keys(row.proposed || {}),
        user: user ? publicUser(user) : null,
        profile: profile ? { id: profile._id, displayName: profile.displayName, status: profile.status } : null,
      };
    }));
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
}

async function loadEditContext(id) {
  const edit = await ProfileEdit.findById(id).lean();
  if (!edit) return null;
  const [profile, membership, user] = await Promise.all([
    Profile.findById(edit.profileId).lean(),
    Membership.findOne({ userId: edit.userId }).lean(),
    User.findById(edit.userId),
  ]);
  const current = currentFlat(profile, membership);
  return {
    edit,
    profile,
    membership,
    user,
    current,
    changes: diffChanges(current, edit.proposed || {}),
  };
}

export async function getEdit(req, res) {
  try {
    const context = await loadEditContext(req.params.id);
    if (!context) return res.status(404).json({ error: 'Edit not found' });
    res.json({
      ...presentEdit(context.edit),
      user: context.user ? publicUser(context.user) : null,
      current: context.current,
      proposed: context.edit.proposed || {},
      changes: context.changes,
      profile: withDoc(context.profile),
      membership: withDoc(context.membership),
    });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
}

async function reviewEdit(req, res, status) {
  try {
    const edit = await ProfileEdit.findById(req.params.id);
    if (!edit) return res.status(404).json({ error: 'Edit not found' });
    if (edit.status !== 'pending') {
      return res.status(409).json({
        error: 'This edit is not pending',
        code: 'edit_not_pending',
        status: edit.status,
      });
    }

    let profile = await Profile.findById(edit.profileId).lean();
    let membership = await Membership.findOne({ userId: edit.userId }).lean();
    const changes = diffChanges(currentFlat(profile, membership), edit.proposed || {});
    if (status === 'approved') {
      const applied = await applyProposedEdit(edit);
      profile = applied.profile;
      membership = applied.membership;
    }

    edit.status = status;
    edit.reviewNote = typeof req.body?.reviewNote === 'string' ? req.body.reviewNote : '';
    edit.reviewedBy = req.user.id;
    edit.reviewedAt = new Date();
    edit.updatedAt = edit.reviewedAt;
    await edit.save();

    res.json({
      edit: presentEdit(edit.toObject()),
      changes,
      profile: withDoc(profile),
      membership: withDoc(membership),
    });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
}

export function approveEdit(req, res) {
  return reviewEdit(req, res, 'approved');
}

export function rejectEdit(req, res) {
  return reviewEdit(req, res, 'rejected');
}
