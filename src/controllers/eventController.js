import { Event } from '../models/index.js';

const DEFAULT_IMG = 'https://images.unsplash.com/photo-1511765224389-37f0e75cf1eb?auto=format&fit=crop&q=80&w=1200';

export async function listEvents(req, res) {
  try {
    const query = {};
    if (req.query.status) query.status = req.query.status;
    if (req.query.eventType) query.eventType = req.query.eventType;
    if (!req.user || req.user.role !== 'admin') {
      query.visible = true;
      query.status = 'active';
    }
    const rows = await Event.find(query).sort({ order: 1, createdAt: -1 }).lean();
    res.json(rows.map(r => ({ ...r, id: r._id })));
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
}

export async function getEvent(req, res) {
  try {
    const row = await Event.findById(req.params.id).lean();
    if (!row) return res.status(404).json({ error: 'Event not found' });
    res.json({ ...row, id: row._id });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
}

export async function createEvent(req, res) {
  try {
    const payload = {
      ...req.body,
      imageUrl: req.body.imageUrl || DEFAULT_IMG,
      order: req.body.order ?? 0,
    };
    const row = await Event.create(payload);
    const plain = row.toObject();
    res.status(201).json({ ...plain, id: plain._id });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
}

export async function updateEvent(req, res) {
  try {
    const row = await Event.findByIdAndUpdate(req.params.id, req.body, { new: true }).lean();
    if (!row) return res.status(404).json({ error: 'Event not found' });
    res.json({ ...row, id: row._id });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
}

export async function deleteEvent(req, res) {
  try {
    await Event.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
}
