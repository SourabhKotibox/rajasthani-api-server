import { User, Profile, Portfolio, CastingCall, Application, Inquiry, Notification, Message, SubscriptionPlan, Settings, Event, Testimonial } from '../models/index.js';
import { publicUser } from '../data/db.js';
import bcrypt from 'bcryptjs';
import nodemailer from 'nodemailer';

async function getGlobalSettings() {
  let settings = await Settings.findOne({ type: 'global' }).lean();
  if (!settings) {
    settings = await Settings.create({ type: 'global' });
  }
  return settings;
}

function safeSettings(settings) {
  if (!settings?.razorpay) return settings;
  return { ...settings, razorpay: { ...settings.razorpay, keySecret: '' } };
}

export async function listInquiries(_req, res) {
  try {
    const rows = await Inquiry.find().sort({ _id: -1 }).lean();
    res.json(rows.map(r => ({ ...r, id: r._id })));
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
}

export async function createInquiry(req, res) {
  try {
    const row = await Inquiry.create({ ...req.body, status: 'new' });
    const plain = row.toObject();
    res.status(201).json({ ...plain, id: plain._id });
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
}

export async function actionInquiry(req, res) {
  try {
    const row = await Inquiry.findByIdAndUpdate(req.params.id, { status: 'actioned' }, { new: true }).lean();
    if (!row) return res.status(404).json({ error: 'Not found' });
    res.json({ ...row, id: row._id });
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
}

export async function deleteInquiry(req, res) {
  try {
    await Inquiry.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
}

export async function listPlans(_req, res) {
  try {
    const rows = await SubscriptionPlan.find().lean();
    res.json(rows.map(r => ({ ...r, id: r._id })));
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
}

export async function createPlan(req, res) {
  try {
    const row = await SubscriptionPlan.create(req.body);
    const plain = row.toObject();
    res.status(201).json({ ...plain, id: plain._id });
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
}

export async function updatePlan(req, res) {
  try {
    const row = await SubscriptionPlan.findByIdAndUpdate(req.params.id, req.body, { new: true }).lean();
    if (!row) return res.status(404).json({ error: 'Not found' });
    res.json({ ...row, id: row._id });
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
}

export async function deletePlan(req, res) {
  try {
    await SubscriptionPlan.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
}

export async function subscribeToPlan(req, res) {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ error: 'Unauthorized' });
    const { planId } = req.body;
    if (!planId) return res.status(400).json({ error: 'planId is required' });
    const plan = await SubscriptionPlan.findById(planId).lean();
    if (!plan) return res.status(404).json({ error: 'Plan not found' });
    await User.findByIdAndUpdate(user.id, { planId: plan._id });
    res.json({ success: true, planId: plan._id, priceMonthly: plan.priceMonthly });
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
}

export async function listNotifications(req, res) {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ error: 'Unauthorized' });
    
    let query = {};
    if (user.role !== 'admin') {
      query.targetRole = { $in: ['all', user.role] };
    }
    const rows = await Notification.find(query).sort({ _id: -1 }).lean();
    res.json(rows.map(r => ({ ...r, id: r._id })));
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
}

export async function createNotification(req, res) {
  try {
    const row = await Notification.create({ ...req.body, readBy: [] });
    const plain = row.toObject();
    res.status(201).json({ ...plain, id: plain._id });
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
}

export async function markNotificationRead(req, res) {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ error: 'Unauthorized' });
    const userId = user.role === 'admin' ? req.body.userId : user.id;
    
    const row = await Notification.findByIdAndUpdate(req.params.id, { $addToSet: { readBy: userId } }, { new: true }).lean();
    if (!row) return res.status(404).json({ error: 'Not found' });
    res.json({ ...row, id: row._id });
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
}

export async function deleteNotification(req, res) {
  try {
    await Notification.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
}

export async function listMessages(req, res) {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ error: 'Unauthorized' });
    
    let query = {};
    if (user.role !== 'admin') {
      query.toUserId = { $in: ['all', user.role, String(user.id)] };
    }
    const rows = await Message.find(query).sort({ _id: -1 }).lean();
    res.json(rows.map(r => ({ ...r, id: r._id })));
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
}

export async function createMessage(req, res) {
  try {
    const row = await Message.create({ ...req.body, readBy: [] });
    
    // Log the "email" being sent for local dev
    console.log(`\n\n--- MOCK EMAIL SENT ---
To: ${row.toUserId}
Subject: ${row.subject}
Body:
${row.body}
-----------------------\n\n`);

    const plain = row.toObject();
    res.status(201).json({ ...plain, id: plain._id });
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
}

export async function markMessageRead(req, res) {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ error: 'Unauthorized' });
    const userId = user.role === 'admin' ? req.body.userId : user.id;
    
    const row = await Message.findByIdAndUpdate(req.params.id, { $addToSet: { readBy: userId } }, { new: true }).lean();
    if (!row) return res.status(404).json({ error: 'Not found' });
    res.json({ ...row, id: row._id });
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
}

export async function deleteMessage(req, res) {
  try {
    await Message.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
}

export async function getBranding(_req, res) {
  try {
    const settings = await getGlobalSettings();
    res.json(settings.branding || {});
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
}

export async function updateBranding(req, res) {
  try {
    const settings = await getGlobalSettings();
    settings.branding = { ...settings.branding, ...req.body };
    await Settings.updateOne({ type: 'global' }, { branding: settings.branding });
    res.json(settings.branding);
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
}

export async function getBanners(_req, res) {
  try {
    const settings = await getGlobalSettings();
    res.json(settings.banners || {});
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
}

export async function updateHomepageHero(req, res) {
  try {
    const settings = await getGlobalSettings();
    settings.banners = settings.banners || {};
    settings.banners.homepageHero = { ...settings.banners.homepageHero, ...req.body };
    await Settings.updateOne({ type: 'global' }, { banners: settings.banners });
    res.json(settings.banners.homepageHero);
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
}

export async function addCastingBanner(req, res) {
  try {
    const settings = await getGlobalSettings();
    settings.banners = settings.banners || {};
    settings.banners.castingBanners = settings.banners.castingBanners || [];
    
    const newBanner = {
      id: 'casting_banner_' + Date.now(),
      order: settings.banners.castingBanners.length,
      visible: true,
      ...req.body
    };
    
    settings.banners.castingBanners.push(newBanner);
    await Settings.updateOne({ type: 'global' }, { banners: settings.banners });
    res.json(newBanner);
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
}

export async function updateCastingBanner(req, res) {
  try {
    const settings = await getGlobalSettings();
    settings.banners = settings.banners || {};
    settings.banners.castingBanners = settings.banners.castingBanners || [];
    
    const index = settings.banners.castingBanners.findIndex(b => b.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: 'Banner not found' });
    
    settings.banners.castingBanners[index] = { ...settings.banners.castingBanners[index], ...req.body };
    await Settings.updateOne({ type: 'global' }, { banners: settings.banners });
    res.json(settings.banners.castingBanners[index]);
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
}

export async function deleteCastingBanner(req, res) {
  try {
    const settings = await getGlobalSettings();
    settings.banners = settings.banners || {};
    settings.banners.castingBanners = settings.banners.castingBanners || [];
    
    settings.banners.castingBanners = settings.banners.castingBanners.filter(b => b.id !== req.params.id);
    await Settings.updateOne({ type: 'global' }, { banners: settings.banners });
    res.json({ ok: true });
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
}

export async function getSettings(_req, res) {
  try {
    const settings = await getGlobalSettings();
    res.json(safeSettings(settings));
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
}

export async function updateSettings(req, res) {
  try {
    const settings = await getGlobalSettings();
    if (req.body.razorpay) {
      settings.razorpay = { ...settings.razorpay, ...req.body.razorpay };
      await Settings.updateOne({ type: 'global' }, { razorpay: settings.razorpay });
    }
    res.json(safeSettings(settings));
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
}

export async function getSmtpSettings(_req, res) {
  try {
    const settings = await getGlobalSettings();
    res.json(settings.smtp || { enabled: false, host: '', port: 587, secure: false, user: '', password: '', fromEmail: '', fromName: '' });
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
}

export async function updateSmtpSettings(req, res) {
  try {
    const settings = await getGlobalSettings();
    settings.smtp = { ...settings.smtp, ...req.body };
    await Settings.updateOne({ type: 'global' }, { smtp: settings.smtp });
    res.json(settings.smtp);
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
}

export async function testSmtpEmail(req, res) {
  try {
    const settings = await getGlobalSettings();
    const smtp = settings.smtp || {};
    if (!smtp.host || !smtp.user || !smtp.password) {
      return res.status(400).json({ error: 'SMTP host, user, and password are required' });
    }
    const transporter = nodemailer.createTransport({
      host: smtp.host,
      port: Number(smtp.port) || 587,
      secure: smtp.secure || false,
      auth: { user: smtp.user, pass: smtp.password },
    });
    const info = await transporter.sendMail({
      from: `${smtp.fromName || 'Rajasthani Cinema Association'} <${smtp.fromEmail || smtp.user}>`,
      to: smtp.fromEmail || smtp.user,
      subject: 'Rajasthani Cinema Association SMTP Test',
      text: 'This is a test email from Rajasthani Cinema Association. Your SMTP settings are working correctly.',
    });
    res.json({ success: true, message: 'Test email sent successfully', messageId: info.messageId });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to send test email' });
  }
}

export async function bootstrap(_req, res) {
  try {
    const user = _req.user;
    
    // Fetch all needed collections
    const settings = await getGlobalSettings();
    const plans = await SubscriptionPlan.find().lean();
    const mappedPlans = plans.map(r => ({ ...r, id: r._id }));

    if (user?.role === 'admin') {
      const users = await User.find().lean();
      const profiles = await Profile.find().lean();
      const portfolio = await Portfolio.find().lean();
      const casting = await CastingCall.find().lean();
      const inquiries = await Inquiry.find().lean();
      const applications = await Application.find().lean();
      const notifications = await Notification.find().lean();
      const messages = await Message.find().lean();
      const testimonials = await Testimonial.find().lean();

      const events = await Event.find().sort({ order: 1, createdAt: -1 }).lean();

      return res.json({
        users: users.map(publicUser),
        profiles: profiles.map(r => ({ ...r, id: r._id })),
        portfolio: portfolio.map(r => ({ ...r, id: r._id })),
        casting: casting.map(r => ({ ...r, id: r._id })),
        inquiries: inquiries.map(r => ({ ...r, id: r._id })),
        applications: applications.map(r => ({ ...r, id: r._id })),
        events: events.map(r => ({ ...r, id: r._id })),
        plans: mappedPlans,
        notifications: notifications.map(r => ({ ...r, id: r._id })),
        messages: messages.map(r => ({ ...r, id: r._id })),
        testimonials: testimonials.map(r => ({ ...r, id: r._id })),
        branding: settings.branding,
        banners: settings.banners,
        pages: settings.pages || {},
        settings: safeSettings(settings),
        smtp: settings.smtp || {},
        subcategories: settings.categorySubcategories || [],
      });
    }

    const profiles = await Profile.find(
      user ? { $or: [{ status: 'approved' }, { userId: user.id }] } : { status: 'approved' }
    ).lean();
    const profileIds = profiles.map(p => p._id);

    const portfolio = await Portfolio.find({ profileId: { $in: profileIds } }).lean();
    const casting = await CastingCall.find({ status: 'open' }).lean();
    const events = await Event.find({ visible: true, status: 'active' }).sort({ order: 1, createdAt: -1 }).lean();

    const notifications = user
      ? await Notification.find({ targetRole: { $in: ['all', user.role] } }).lean()
      : [];
    const messages = user
      ? await Message.find({ toUserId: { $in: ['all', user.role, String(user.id)] } }).lean()
      : [];
    const applications = user
      ? await Application.find({ userId: user.id }).lean()
      : [];
    const testimonials = await Testimonial.find({ visible: true }).sort({ order: 1 }).lean();

    return res.json({
      profiles: profiles.map(r => ({ ...r, id: r._id })),
      portfolio: portfolio.map(r => ({ ...r, id: r._id })),
      casting: casting.map(r => ({ ...r, id: r._id })),
      events: events.map(r => ({ ...r, id: r._id })),
      applications: applications.map(r => ({ ...r, id: r._id })),
      plans: mappedPlans,
      notifications: notifications.map(r => ({ ...r, id: r._id })),
      messages: messages.map(r => ({ ...r, id: r._id })),
      testimonials: testimonials.map(r => ({ ...r, id: r._id })),
      branding: settings.branding,
      banners: settings.banners,
      pages: settings.pages || {},
      subcategories: settings.categorySubcategories || [],
    });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
}

export async function adminStats(req, res) {
  try {
    const userCount = await User.countDocuments();
    const featuredCount = await Profile.countDocuments({ isFeatured: true });
    const pendingCount = await Profile.countDocuments({ status: 'pending' });
    const openCastingCount = await CastingCall.countDocuments({ status: 'open' });
    const applicationCount = await Application.countDocuments();
    const newInquiryCount = await Inquiry.countDocuments({ status: 'new' });
    res.json({
      users: userCount,
      featured: featuredCount,
      pending: pendingCount,
      openCasting: openCastingCount,
      applications: applicationCount,
      newInquiries: newInquiryCount,
    });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
}

export async function getPages(_req, res) {
  try {
    const settings = await getGlobalSettings();
    res.json(settings.pages || {});
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
}

export async function updatePageSection(req, res) {
  try {
    const { page, section } = req.params;
    const settings = await getGlobalSettings();
    if (!settings.pages) settings.pages = {};
    if (!settings.pages[page]) settings.pages[page] = {};
    settings.pages[page][section] = { ...settings.pages[page][section], ...req.body };
    await Settings.updateOne({ type: 'global' }, { $set: { [`pages.${page}.${section}`]: settings.pages[page][section] } });
    res.json(settings.pages[page][section]);
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
}

export async function togglePageSection(req, res) {
  try {
    const { page, section } = req.params;
    const settings = await getGlobalSettings();
    const current = settings.pages?.[page]?.[section]?.visible;
    const newVal = current === false ? true : false;
    await Settings.updateOne({ type: 'global' }, { $set: { [`pages.${page}.${section}.visible`]: newVal } });
    res.json({ visible: newVal });
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
}

export async function updateAdminCredentials(req, res) {
  try {
    const { email, currentPassword, newPassword } = req.body;
    const user = req.user;

    if (!user || user.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden: Admin access required' });
    }

    // Find the admin user
    const adminUser = await User.findById(user.id);
    if (!adminUser) {
      return res.status(404).json({ error: 'Admin user not found' });
    }

    // Verify current password if provided
    if (currentPassword) {
      const isMatch = bcrypt.compareSync(currentPassword, adminUser.password);
      if (!isMatch) {
        return res.status(400).json({ error: 'Current password is incorrect' });
      }
    }

    // Update email if provided
    if (email && email !== adminUser.email) {
      const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
      if (existingUser && existingUser._id.toString() !== adminUser._id.toString()) {
        return res.status(400).json({ error: 'Email already in use' });
      }
      adminUser.email = email.toLowerCase().trim();
    }

    // Update password if provided
    if (newPassword && newPassword.length >= 6) {
      adminUser.password = bcrypt.hashSync(newPassword, 10);
    }

    await adminUser.save();

    res.json({ 
      success: true, 
      message: 'Admin credentials updated successfully',
      email: adminUser.email 
    });
  } catch (err) {
    console.error('updateAdminCredentials error:', err);
    res.status(500).json({ error: 'Server error' });
  }
}

// ── Category Subcategories ──
export async function getSubcategories(_req, res) {
  try {
    const settings = await getGlobalSettings();
    res.json(settings.categorySubcategories || []);
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
}

export async function updateSubcategories(req, res) {
  try {
    const { subcategories } = req.body; // array of { category, subs }
    if (!Array.isArray(subcategories)) return res.status(400).json({ error: 'subcategories must be an array' });
    await Settings.updateOne({ type: 'global' }, { $set: { categorySubcategories: subcategories } }, { upsert: true });
    res.json({ ok: true, subcategories });
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
}

// ── Testimonials ──
export async function listTestimonials(_req, res) {
  try {
    const { Testimonial } = await import('../models/index.js');
    const rows = await Testimonial.find().sort({ order: 1, _id: -1 }).lean();
    res.json(rows.map(r => ({ ...r, id: r._id })));
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
}

export async function createTestimonial(req, res) {
  try {
    const { Testimonial } = await import('../models/index.js');
    const row = await Testimonial.create(req.body);
    const plain = row.toObject();
    res.status(201).json({ ...plain, id: plain._id });
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
}

export async function updateTestimonial(req, res) {
  try {
    const { Testimonial } = await import('../models/index.js');
    const updated = await Testimonial.findByIdAndUpdate(req.params.id, req.body, { new: true }).lean();
    if (!updated) return res.status(404).json({ error: 'Not found' });
    res.json({ ...updated, id: updated._id });
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
}

export async function deleteTestimonial(req, res) {
  try {
    const { Testimonial } = await import('../models/index.js');
    await Testimonial.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
}

export async function listGallery(_req, res) { try { const { Gallery } = await import('../models/index.js'); const rows = await Gallery.find().sort({ order: 1, createdAt: -1 }).lean(); res.json(rows.map(r => ({ ...r, id: r._id }))); } catch (err) { res.status(500).json({ error: 'Server error' }); } }
export async function createGallery(req, res) { try { const { Gallery } = await import('../models/index.js'); const row = await Gallery.create(req.body); res.status(201).json({ ...row.toObject(), id: row._id }); } catch (err) { res.status(500).json({ error: 'Server error' }); } }
export async function updateGallery(req, res) { try { const { Gallery } = await import('../models/index.js'); const row = await Gallery.findByIdAndUpdate(req.params.id, req.body, { new: true }).lean(); if (!row) return res.status(404).json({ error: 'Not found' }); res.json({ ...row, id: row._id }); } catch (err) { res.status(500).json({ error: 'Server error' }); } }
export async function deleteGallery(req, res) { try { const { Gallery } = await import('../models/index.js'); await Gallery.findByIdAndDelete(req.params.id); res.json({ ok: true }); } catch (err) { res.status(500).json({ error: 'Server error' }); } }
