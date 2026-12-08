import { Portfolio, Profile } from '../models/index.js';
import { TALENT_WRITE_FORBIDDEN_MESSAGE } from '../services/approval.js';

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
      const approvedIds = await Profile.find({ status: 'approved' }).distinct('_id');
      if (query.profileId && !approvedIds.some((id) => String(id) === String(query.profileId))) {
        return res.json([]);
      }
      if (!query.profileId) query.profileId = { $in: approvedIds };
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
    if (rejectTalentWrite(user, res)) return;

    const profileId = req.body.profileId;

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

    if (rejectTalentWrite(user, res)) return;

    const existing = await Portfolio.findById(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Entry not found' });

    const next = { ...req.body };
    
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

    if (rejectTalentWrite(user, res)) return;

    const existing = await Portfolio.findById(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Entry not found' });

    await Portfolio.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
}
