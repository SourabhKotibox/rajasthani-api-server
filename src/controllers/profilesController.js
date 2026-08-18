import { User, Profile, Portfolio, Application } from '../models/index.js';
import { publicUser } from '../data/db.js';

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
    if (req.query.status) query.status = req.query.status;
    if (req.query.q) {
      const q = String(req.query.q);
      query.$or = [
        { displayName: { $regex: q, $options: 'i' } },
        { bio: { $regex: q, $options: 'i' } },
        { location: { $regex: q, $options: 'i' } },
        { skills: { $regex: q, $options: 'i' } }
      ];
    }
    const user = req.user;
    if (user?.role !== 'admin') {
      if (!user) {
        query.status = 'approved';
      } else {
        query.$or = [{ status: 'approved' }, { userId: user.id }];
      }
    }
    
    // Fallback: If original array relied on the `id` being identical to `userId` for simplicity,
    // let's just make sure we populate or format as needed. Mongoose returns `_id`.
    const profiles = await Profile.find(query).lean();
    // Convert _id to id for frontend
    const mapped = profiles.map(p => ({ ...p, id: p._id }));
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
    
    if (user?.role !== 'admin' && profile.status !== 'approved' && String(profile.userId) !== String(user?.id)) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    const portfolio = await Portfolio.find({ profileId: profile._id }).lean();
    const mappedPortfolio = portfolio.map(p => ({ ...p, id: p._id }));
    
    res.json({ ...profile, id: profile._id, portfolio: mappedPortfolio });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
}

export async function upsertProfile(req, res) {
  try {
    const payload = { ...req.body };
    const user = req.user;
    if (!user) return res.status(401).json({ error: 'Unauthorized' });
    
    let profileId = req.params.id;
    if (user.role !== 'admin') {
      // Find the profile belonging to this user
      const existing = await Profile.findOne({ userId: user.id });
      if (existing) profileId = existing._id;
      payload.userId = user.id;
    }

    if (profileId) {
      const updated = await Profile.findByIdAndUpdate(profileId, payload, { new: true }).lean();
      return res.json({ ...updated, id: updated._id });
    } else {
      payload.userId = user.id;
      const created = await Profile.create(payload);
      const plain = created.toObject();
      return res.status(201).json({ ...plain, id: plain._id });
    }
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
}

export async function setProfileStatus(req, res) {
  try {
    const update = {};
    if (req.body.status) update.status = req.body.status;
    if (typeof req.body.isFeatured === 'boolean') update.isFeatured = req.body.isFeatured;
    
    const profile = await Profile.findByIdAndUpdate(req.params.id, update, { new: true }).lean();
    if (!profile) return res.status(404).json({ error: 'Profile not found' });
    res.json({ ...profile, id: profile._id });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
}

export async function deleteProfile(req, res) {
  try {
    const id = req.params.id;
    const user = req.user;
    if (!user) return res.status(401).json({ error: 'Unauthorized' });
    
    const profile = await Profile.findById(id);
    if (!profile) return res.status(404).json({ error: 'Profile not found' });
    
    if (user.role !== 'admin' && String(profile.userId) !== String(user.id)) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    
    await Portfolio.deleteMany({ profileId: id });
    await Profile.findByIdAndDelete(id);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
}
