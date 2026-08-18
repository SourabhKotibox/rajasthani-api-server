import Razorpay from 'razorpay';
import crypto from 'crypto';
import { Settings, User, Profile, CastingCall, Application } from '../models/index.js';
import bcrypt from 'bcryptjs';
import { signToken } from '../middleware/auth.js';
import { publicUser } from '../data/db.js';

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
// Full self-contained public application: registers user + creates profile + submits application
export async function publicApply(req, res) {
  try {
    const {
      // Step 1 — applicant details
      name, email, phone,
      roleAppliedFor, availability, coverNote,
      castingCallId,
      // Step 2 — account payment
      accountPaymentId,
      // Step 3 — account creation
      password,
      // Step 4 — file URLs (already uploaded via /api/upload)
      photoUrl, portfolioUrls,
      // Step 5 — application payment (if applicable)
      applicationPaymentId,
    } = req.body;

    if (!name || !email || !castingCallId) {
      return res.status(400).json({ error: 'name, email and castingCallId are required' });
    }

    const call = await CastingCall.findById(castingCallId);
    if (!call) return res.status(404).json({ error: 'Casting call not found' });

    // --- Upsert user ---
    let user = await User.findOne({ email: email.toLowerCase().trim() });
    let isNew = false;
    if (!user) {
      if (!password) return res.status(400).json({ error: 'Password required to create account' });
      user = await User.create({
        email: email.toLowerCase().trim(),
        fullName: name,
        role: 'talent',
        password: bcrypt.hashSync(password, 10),
      });
      isNew = true;
    }

    // --- Upsert profile ---
    let profile = await Profile.findOne({ userId: user._id });
    if (!profile) {
      profile = await Profile.create({
        userId: user._id,
        displayName: name,
        photoUrl: photoUrl || '',
        categories: [],
        status: 'pending',
        isFeatured: false,
      });
    } else if (photoUrl) {
      await Profile.updateOne({ _id: profile._id }, { photoUrl });
    }

    // --- Check duplicate application ---
    const existing = await Application.findOne({ castingCallId, userId: user._id });
    if (existing) {
      const token = signToken(user);
      return res.status(200).json({
        duplicate: true,
        application: { ...existing.toObject(), id: existing._id },
        token,
        user: publicUser(user),
        isNew,
      });
    }

    // --- Create application ---
    const app = await Application.create({
      castingCallId,
      userId: user._id,
      roleAppliedFor: roleAppliedFor || '',
      availability: availability || '',
      coverNote: coverNote || '',
      accountPaymentId: accountPaymentId || null,
      applicationPaymentId: applicationPaymentId || null,
      paymentId: accountPaymentId || applicationPaymentId || null, // Legacy field
      status: 'submitted',
    });

    const token = signToken(user);
    return res.status(201).json({
      application: { ...app.toObject(), id: app._id },
      token,
      user: publicUser(user),
      isNew,
      profileId: profile._id,
    });
  } catch (err) {
    console.error('publicApply error:', err);
    res.status(500).json({ error: 'Server error' });
  }
}
