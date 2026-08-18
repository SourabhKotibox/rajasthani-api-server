import { Portfolio, Profile } from '../models/index.js';

const DEFAULT_IMG = 'https://images.unsplash.com/photo-1485846234645-a62644f84728?w=900&auto=format&fit=crop';

export async function listPortfolio(req, res) {
  try {
    const query = {};
    if (req.query.profileId) {
      query.profileId = req.query.profileId;
    }
    if (req.query.projectType) {
      query.projectType = req.query.projectType;
    }
    if (!req.user || req.user.role !== 'admin') {
      query.visible = true;
    }
    
    const rows = await Portfolio.find(query).sort({ _id: -1 }).lean();
    const mapped = rows.map(r => ({ ...r, id: r._id }));
    res.json(mapped);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
}

export async function createPortfolio(req, res) {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ error: 'Unauthorized' });
    
    let profileId = req.body.profileId;
    if (user.role !== 'admin') {
      const profile = await Profile.findOne({ userId: user.id });
      if (!profile) return res.status(400).json({ error: 'Create profile first' });
      profileId = profile._id;
    }

    const payload = {
      ...req.body,
      profileId,
      imageUrl: req.body.imageUrl || DEFAULT_IMG,
    };
    
    const entry = await Portfolio.create(payload);
    const plain = entry.toObject();
    res.status(201).json({ ...plain, id: plain._id });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
}

export async function updatePortfolio(req, res) {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ error: 'Unauthorized' });

    const existing = await Portfolio.findById(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Entry not found' });
    
    if (user.role !== 'admin') {
      const profile = await Profile.findOne({ userId: user.id });
      if (!profile || String(existing.profileId) !== String(profile._id)) {
        return res.status(403).json({ error: 'Forbidden' });
      }
    }
    
    const next = { ...req.body };
    if (user.role !== 'admin') delete next.profileId; // Do not allow changing profileId
    
    const updated = await Portfolio.findByIdAndUpdate(req.params.id, next, { new: true }).lean();
    res.json({ ...updated, id: updated._id });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
}

export async function deletePortfolio(req, res) {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ error: 'Unauthorized' });

    const existing = await Portfolio.findById(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Entry not found' });
    
    if (user.role !== 'admin') {
      const profile = await Profile.findOne({ userId: user.id });
      if (!profile || String(existing.profileId) !== String(profile._id)) {
        return res.status(403).json({ error: 'Forbidden' });
      }
    }
    
    await Portfolio.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
}
