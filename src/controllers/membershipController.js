import { Membership } from '../models/index.js';

export async function listMemberships(req, res) {
  try {
    const rows = await Membership.find().sort({ _id: -1 }).lean();
    res.json(rows.map(r => ({ ...r, id: r._id })));
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
}

export async function listPublicMemberships(req, res) {
  try {
    const rows = await Membership.find({ status: { $in: ['paid', 'approved'] } })
      .select('name photoUrl age gender occupation presentStatus qualification membershipNo')
      .sort({ _id: -1 }).lean();
    res.json(rows.map(r => ({ ...r, id: r._id })));
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
}

export async function createMembership(req, res) {
  try {
    const user = req.user;
    const row = await Membership.create({
      ...req.body,
      userId: user?.id,
      status: 'pending'
    });
    const plain = row.toObject();
    res.status(201).json({ ...plain, id: plain._id });
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
}

export async function getMembership(req, res) {
  try {
    const row = await Membership.findById(req.params.id).lean();
    if (!row) return res.status(404).json({ error: 'Not found' });
    res.json({ ...row, id: row._id });
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
}

export async function getMyMembership(req, res) {
  try {
    const row = await Membership.findOne({ userId: req.user.id }).lean();
    if (!row) return res.json(null);
    res.json({ ...row, id: row._id });
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
}

export async function updateMembership(req, res) {
  try {
    const { status, cardColor, membershipNo } = req.body;
    let updatePayload = { status, cardColor };
    if (membershipNo) updatePayload.membershipNo = membershipNo;
    else if (status === 'approved' || status === 'paid') {
      const existing = await Membership.findById(req.params.id);
      if (!existing.membershipNo) {
        updatePayload.membershipNo = 'RCA-' + Math.floor(1000 + Math.random() * 9000);
      }
    }
    const updated = await Membership.findByIdAndUpdate(req.params.id, { $set: updatePayload }, { new: true }).lean();
    if (!updated) return res.status(404).json({ error: 'Not found' });
    res.json({ ...updated, id: updated._id });
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
}
