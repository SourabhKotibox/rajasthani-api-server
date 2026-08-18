import { User, Profile, Membership } from '../models/index.js';
import bcrypt from 'bcryptjs';
import { signToken } from '../middleware/auth.js';
import { publicUser } from '../data/db.js';

export async function login(req, res) {
  try {
    const { email, password, role } = req.body || {};
    const query = { email };
    if (role) query.role = role;
    
    const user = await User.findOne(query);
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });
    
    const ok = bcrypt.compareSync(String(password || ''), user.password);
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
    
    const token = signToken(user);
    return res.json({ user: publicUser(user), token });
  } catch (error) {
    return res.status(500).json({ error: 'Server error' });
  }
}

export async function register(req, res) {
  try {
    const { email, password, fullName } = req.body || {};
    if (!email || !password || !fullName) {
      return res.status(400).json({ error: 'email, password, and fullName are required' });
    }
    
    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ error: 'Email already registered' });
    }
    
    const user = await User.create({
      email,
      password: bcrypt.hashSync(String(password), 10),
      fullName,
      role: 'talent',
    });

    await Profile.create({
      userId: user._id,
      displayName: fullName,
      status: 'pending',
      isFeatured: false,
    });

    const {
      fatherName, age, gender, dob, qualification, presentStatus,
      address, pincode, contact, aadharNo, occupation,
      proposedBy, proposedByMembershipNo, secondedBy, secondedByMembershipNo, place
    } = req.body;

    const photoUrl = req.file ? `/api/uploads/${req.file.filename}` : req.body.photoUrl;

    let membership = await Membership.create({
      userId: user._id,
      name: fullName,
      email,
      fatherName, age, gender, dob, qualification, presentStatus,
      address, pincode, contact, aadharNo, occupation,
      proposedBy, proposedByMembershipNo, secondedBy, secondedByMembershipNo, place, photoUrl,
      status: 'pending'
    });

    const token = signToken(user);
    return res.status(201).json({ user: publicUser(user), token, membership: membership ? { ...membership.toObject(), id: membership._id } : null });
  } catch (error) {
    return res.status(500).json({ error: 'Server error', details: error.message });
  }
}

export function me(req, res) {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
  return res.json({ user: req.user });
}
