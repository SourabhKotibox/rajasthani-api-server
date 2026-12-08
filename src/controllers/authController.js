import { User, Profile, Membership } from '../models/index.js';
import bcrypt from 'bcryptjs';
import { signToken } from '../middleware/auth.js';
import { publicUser } from '../data/db.js';
import { approvalError, resolveAccountStatus, PENDING_APPROVAL_MESSAGE } from '../services/approval.js';

function withId(doc) {
  if (!doc) return null;
  const plain = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  return { ...plain, id: plain._id };
}

function numberOrUndefined(value) {
  if (value === undefined || value === null || value === '') return undefined;
  const n = Number(value);
  return Number.isFinite(n) ? n : undefined;
}

export async function login(req, res) {
  try {
    const { email, password, role } = req.body || {};
    const query = { email };
    if (role) query.role = role;

    const user = await User.findOne(query);
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    const ok = bcrypt.compareSync(String(password || ''), user.password);
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });

    const accountStatus = await resolveAccountStatus(user);
    if (user.accountStatus !== accountStatus) {
      user.accountStatus = accountStatus;
      await user.save();
    }
    if (user.role !== 'admin' && accountStatus !== 'active') {
      const denied = approvalError(accountStatus);
      return res.status(denied.status).json(denied.body);
    }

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
      accountStatus: 'pending',
    });

    const {
      fatherName, age, gender, dob, qualification, presentStatus,
      address, pincode, contact, aadharNo, occupation,
      proposedBy, proposedByMembershipNo, secondedBy, secondedByMembershipNo, place
    } = req.body;

    const photoUrl = req.file ? `/api/uploads/${req.file.filename}` : (req.body.photoUrl || '');
    const category = String(presentStatus || '').trim();
    const location = [place, address].map((part) => String(part || '').trim()).filter(Boolean).join(', ');
    const bio = [occupation, qualification].map((part) => String(part || '').trim()).filter(Boolean).join(' · ');

    const profile = await Profile.create({
      userId: user._id,
      displayName: fullName,
      photoUrl,
      categories: category ? [category] : [],
      location,
      gender: gender || undefined,
      age: numberOrUndefined(age),
      phone: contact || undefined,
      bio,
      status: 'pending',
      isFeatured: false,
    });

    const membership = await Membership.create({
      userId: user._id,
      name: fullName,
      email,
      fatherName, age, gender, dob, qualification, presentStatus,
      address, pincode, contact, aadharNo, occupation,
      proposedBy, proposedByMembershipNo, secondedBy, secondedByMembershipNo, place, photoUrl,
      status: 'pending'
    });

    return res.status(201).json({
      user: publicUser(user),
      profile: withId(profile),
      membership: withId(membership),
      accountStatus: 'pending',
      message: `${PENDING_APPROVAL_MESSAGE}. You can sign in after an admin approves your profile.`,
    });
  } catch (error) {
    return res.status(500).json({ error: 'Server error', details: error.message });
  }
}

export function me(req, res) {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
  return res.json({ user: req.user });
}
