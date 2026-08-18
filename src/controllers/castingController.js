import { CastingCall, Application } from '../models/index.js';

const DEFAULT_IMG = 'https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=1200&auto=format&fit=crop';

export async function listCasting(req, res) {
  try {
    const query = {};
    if (req.query.status) query.status = req.query.status;
    if (req.query.projectType) query.projectType = req.query.projectType;
    
    const rows = await CastingCall.find(query).sort({ _id: -1 }).lean();
    res.json(rows.map(r => ({ ...r, id: r._id })));
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
}

export async function getCasting(req, res) {
  try {
    const call = await CastingCall.findById(req.params.id).lean();
    if (!call) return res.status(404).json({ error: 'Casting call not found' });
    res.json({ ...call, id: call._id });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
}

export async function createCasting(req, res) {
  try {
    const payload = {
      ...req.body,
      status: req.body.status || 'open',
      imageUrl: req.body.imageUrl || DEFAULT_IMG,
    };
    const call = await CastingCall.create(payload);
    const plain = call.toObject();
    res.status(201).json({ ...plain, id: plain._id });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
}

export async function updateCasting(req, res) {
  try {
    const call = await CastingCall.findByIdAndUpdate(req.params.id, req.body, { new: true }).lean();
    if (!call) return res.status(404).json({ error: 'Casting call not found' });
    res.json({ ...call, id: call._id });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
}

export async function deleteCasting(req, res) {
  try {
    const id = req.params.id;
    await CastingCall.findByIdAndDelete(id);
    await Application.deleteMany({ castingCallId: id });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
}

export async function listApplications(req, res) {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ error: 'Unauthorized' });
    
    const query = {};
    if (user.role !== 'admin') {
      query.userId = user.id;
    } else if (req.query.userId) {
      query.userId = req.query.userId;
    }
    
    if (req.query.castingCallId) {
      query.castingCallId = req.query.castingCallId;
    }
    
    const rows = await Application.find(query).sort({ _id: -1 }).lean();
    res.json(rows.map(r => ({ ...r, id: r._id })));
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
}

export async function applyCasting(req, res) {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ error: 'Unauthorized' });
    
    const payload = {
      ...req.body,
      userId: user.id,
      status: 'submitted',
    };
    
    const app = await Application.create(payload);
    const plain = app.toObject();
    res.status(201).json({ ...plain, id: plain._id });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
}

export async function updateApplication(req, res) {
  try {
    const update = {};
    if (req.body.status) update.status = req.body.status;
    
    const app = await Application.findByIdAndUpdate(req.params.id, update, { new: true }).lean();
    if (!app) return res.status(404).json({ error: 'Application not found' });
    res.json({ ...app, id: app._id });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
}

export async function deleteApplication(req, res) {
  try {
    await Application.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
}
