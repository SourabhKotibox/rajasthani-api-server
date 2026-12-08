import { User, Profile, Portfolio, Application } from '../models/index.js';
import { publicUser } from '../data/db.js';
import { PROFILE_STATUSES, syncUserAccountStatus, statusToAccount, TALENT_WRITE_FORBIDDEN_MESSAGE } from '../services/approval.js';

function withId(doc) {
  if (!doc) return null;
  return { ...doc, id: doc._id, accountStatus: doc.userId ? statusToAccount(doc.status) : undefined };
}

function rejectTalentWrite(user, res) {
  if (!user || user.role !== 'admin') {
    res.status(403).json({
      error: TALENT_WRITE_FORBIDDEN_MESSAGE,
      code: 'talent_write_forbidden',
    });
    return true;
  }
  return false;
}

export async function listUsers(_req, res) {
  try {
    const users = await User.find({});
    res.json(users.map(publicUser));
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
}

export async function updateUserRole(req, res) {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    user.role = req.body.role;
    await user.save();
    res.json(publicUser(user));
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
}

export async function deleteUser(req, res) {
  try {
    const id = req.params.id;
    await User.findByIdAndDelete(id);
    
    // In Mongoose, find out if Profile existed for this user and delete its Portfolio
    const profile = await Profile.findOne({ userId: id });
    if (profile) {
      await Portfolio.deleteMany({ profileId: profile._id });
      await Profile.findByIdAndDelete(profile._id);
    }
    
    await Application.deleteMany({ userId: id });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
}

export async function listProfiles(req, res) {
  try {
    const query = {};
    if (req.query.featured === 'true') query.isFeatured = true;
    const isAdmin = req.user?.role === 'admin';
    if (isAdmin) {
      if (req.query.status) query.status = req.query.status;
    } else {
      query.status = 'approved';
    }
    if (req.query.q) {
      const q = String(req.query.q);
      query.$or = [
        { displayName: { $regex: q, $options: 'i' } },
        { bio: { $regex: q, $options: 'i' } },
        { location: { $regex: q, $options: 'i' } },
        { skills: { $regex: q, $options: 'i' } }
      ];
    }

    const profiles = await Profile.find(query).lean();
    const mapped = profiles.map((p) => withId(p));
    res.json(mapped);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
}

export async function getProfile(req, res) {
  try {
    const profile = await Profile.findById(req.params.id).lean();
    if (!profile) return res.status(404).json({ error: 'Profile not found' });
    const user = req.user;

    if (user?.role !== 'admin' && profile.status !== 'approved') {
      return res.status(404).json({ error: 'Profile not found' });
    }
    const portfolio = await Portfolio.find({ profileId: profile._id }).lean();
    const mappedPortfolio = portfolio.map(p => ({ ...p, id: p._id }));

    res.json({ ...withId(profile), portfolio: mappedPortfolio });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
}

export async function upsertProfile(req, res) {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ error: 'Unauthorized' });
    if (rejectTalentWrite(user, res)) return;

    const payload = { ...req.body };
    delete payload.id;
    delete payload._id;
    delete payload.portfolio;
    delete payload.accountStatus;
    if (payload.status && !PROFILE_STATUSES.includes(payload.status)) {
      return res.status(400).json({ error: 'status must be pending, approved, or rejected' });
    }
    if (payload.status && payload.status !== 'approved') payload.isFeatured = false;

    let profileId = req.params.id;
    if (profileId) {
      const updated = await Profile.findByIdAndUpdate(profileId, payload, { new: true }).lean();
      if (!updated) return res.status(404).json({ error: 'Profile not found' });
      if (payload.status) await syncUserAccountStatus(updated.userId, updated.status);
      return res.json(withId(updated));
    }

    if (!payload.status) payload.status = 'pending';
    if (payload.status !== 'approved') payload.isFeatured = false;
    const created = await Profile.create(payload);
    const plain = created.toObject();
    if (plain.status) await syncUserAccountStatus(plain.userId, plain.status);
    return res.status(201).json(withId(plain));
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
}

export async function setProfileStatus(req, res) {
  try {
    if (req.body.status && !PROFILE_STATUSES.includes(req.body.status)) {
      return res.status(400).json({ error: 'status must be pending, approved, or rejected' });
    }

    const existing = await Profile.findById(req.params.id).select('status userId').lean();
    if (!existing) return res.status(404).json({ error: 'Profile not found' });

    const update = {};
    if (req.body.status) update.status = req.body.status;
    if (typeof req.body.isFeatured === 'boolean') update.isFeatured = req.body.isFeatured;
    const nextStatus = update.status || existing.status;
    if (nextStatus !== 'approved') update.isFeatured = false;

    const profile = await Profile.findByIdAndUpdate(req.params.id, update, { new: true }).lean();
    await syncUserAccountStatus(profile.userId, profile.status);
    res.json(withId(profile));
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
}

export async function deleteProfile(req, res) {
  try {
    const id = req.params.id;
    const user = req.user;
    if (!user) return res.status(401).json({ error: 'Unauthorized' });
    if (rejectTalentWrite(user, res)) return;

    const profile = await Profile.findById(id);
    if (!profile) return res.status(404).json({ error: 'Profile not found' });
    
    await Portfolio.deleteMany({ profileId: id });
    await Profile.findByIdAndDelete(id);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
}
