import Razorpay from 'razorpay';
import crypto from 'crypto';
import { Settings, User, Profile, CastingCall, Application } from '../models/index.js';
import bcrypt from 'bcryptjs';
import { publicUser } from '../data/db.js';
import { PENDING_APPROVAL_MESSAGE, TALENT_FEATURE_MESSAGE } from '../services/approval.js';

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function getRazorpayInstance() {
  const settings = await Settings.findOne({ type: 'global' }).lean();
  const rz = settings?.razorpay;
  if (!rz?.enabled || !rz?.keyId || !rz?.keySecret) return null;
  return new Razorpay({ key_id: rz.keyId, key_secret: rz.keySecret });
}

// POST /api/payments/create-order
export async function createOrder(req, res) {
  try {
    const { amount, currency = 'INR', castingCallId, applicantEmail } = req.body;
    if (!amount || amount <= 0) return res.status(400).json({ error: 'Amount required' });

    const rz = await getRazorpayInstance();
    if (!rz) {
      // Razorpay not configured — return a mock order so the flow can be tested
      return res.json({
        id: `mock_order_${Date.now()}`,
        amount: amount * 100,
        currency,
        mock: true,
      });
    }

    const order = await rz.orders.create({
      amount: Math.round(amount * 100), // paise / smallest unit
      currency,
      notes: { 
        castingCallId: castingCallId ? String(castingCallId) : '', 
        membershipId: req.body.membershipId ? String(req.body.membershipId) : '',
        applicantEmail: applicantEmail || '' 
      },
    });

    const settings = await Settings.findOne({ type: 'global' }).lean();
    res.json({ ...order, keyId: settings.razorpay.keyId });
  } catch (err) {
    console.error('Razorpay order error:', err);
    res.status(500).json({ error: 'Payment gateway error' });
  }
}

// POST /api/payments/verify
export async function verifyPayment(req, res) {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, membershipId } = req.body;
    const settings = await Settings.findOne({ type: 'global' }).lean();
    const secret = settings?.razorpay?.keySecret;

    if (secret) {
      const body = razorpay_order_id + '|' + razorpay_payment_id;
      const expectedSig = crypto.createHmac('sha256', secret).update(body).digest('hex');
      if (expectedSig !== razorpay_signature) {
        return res.status(400).json({ error: 'Invalid payment signature' });
      }
    }

    if (membershipId) {
      const { Membership } = await import('../models/index.js');
      const membership = await Membership.findById(membershipId);
      if (membership?.userId) {
        const owner = await User.findById(membership.userId).select('role');
        if (owner?.role === 'talent') {
          return res.status(403).json({
            error: TALENT_FEATURE_MESSAGE,
            code: 'talent_feature_unavailable',
          });
        }
      }
      if (membership) {
        membership.status = 'paid';
        membership.paymentId = razorpay_payment_id;
        // Generate a random membership number like RCA-XXXX
        membership.membershipNo = 'RCA-' + Math.floor(1000 + Math.random() * 9000);
        await membership.save();
      }
    }

    res.json({ ok: true, paymentId: razorpay_payment_id });
  } catch (err) {
    res.status(500).json({ error: 'Verification error' });
  }
}

// POST /api/apply-public
// Records a casting/event application. New accounts stay pending and are not logged in.
// Profile and portfolio documents are never updated from this path.
export async function publicApply(req, res) {
  try {
    const {
      name, email,
      roleAppliedFor, availability, coverNote,
      castingCallId,
      accountPaymentId,
      password,
      photoUrl,
      applicationPaymentId,
    } = req.body;

    if (!name || !email || !castingCallId) {
      return res.status(400).json({ error: 'name, email and castingCallId are required' });
    }

    const call = await CastingCall.findById(castingCallId);
    if (!call) return res.status(404).json({ error: 'Casting call not found' });

    const normalized = String(email).trim().toLowerCase();
    let user = await User.findOne({ email: normalized });
    if (!user) {
      user = await User.findOne({ email: { $regex: `^${escapeRegex(normalized)}$`, $options: 'i' } });
    }

    if (user) {
      return res.status(403).json({
        error: user.role === 'admin'
          ? 'Admin accounts cannot apply through the public form'
          : TALENT_FEATURE_MESSAGE,
        code: user.role === 'admin' ? 'admin_apply_forbidden' : 'talent_feature_unavailable',
      });
    }
    if (!password) return res.status(400).json({ error: 'Password required to create account' });

    user = await User.create({
      email: normalized,
      fullName: name,
      role: 'talent',
      accountStatus: 'pending',
      password: bcrypt.hashSync(String(password), 10),
    });
    const profile = await Profile.create({
      userId: user._id,
      displayName: name,
      categories: [],
      status: 'pending',
      isFeatured: false,
    });

    const app = await Application.create({
      castingCallId,
      userId: user._id,
      roleAppliedFor: roleAppliedFor || '',
      availability: availability || '',
      coverNote: coverNote || '',
      accountPaymentId: accountPaymentId || null,
      applicationPaymentId: applicationPaymentId || null,
      paymentId: accountPaymentId || applicationPaymentId || null,
      photoUrl: photoUrl || '',
      status: 'submitted',
    });

    return res.status(201).json({
      application: { ...app.toObject(), id: app._id },
      user: publicUser(user),
      isNew: true,
      accountStatus: 'pending',
      pendingApproval: true,
      profileId: profile._id,
      message: `${PENDING_APPROVAL_MESSAGE}. Your profile is not live and you cannot sign in yet.`,
    });
  } catch (err) {
    console.error('publicApply error:', err);
    res.status(500).json({ error: 'Server error' });
  }
}
