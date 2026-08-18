import { Router } from 'express';
import * as auth from '../controllers/authController.js';
import * as profiles from '../controllers/profilesController.js';
import * as portfolio from '../controllers/portfolioController.js';
import * as casting from '../controllers/castingController.js';
import * as misc from '../controllers/miscController.js';
import * as payment from '../controllers/paymentController.js';
import * as event from '../controllers/eventController.js';
import * as membership from '../controllers/membershipController.js';
import { requireAuth, requireRole, optionalAuth } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = Router();

router.get('/memberships/public', membership.listPublicMemberships);
router.get('/memberships/me', requireAuth, membership.getMyMembership);
router.get('/memberships', requireAuth, requireRole('admin'), membership.listMemberships);
router.post('/memberships', optionalAuth, membership.createMembership);
router.get('/memberships/:id', membership.getMembership);
router.put('/memberships/:id', requireAuth, requireRole('admin'), membership.updateMembership);

// Category Subcategories
router.get('/subcategories', misc.getSubcategories);
router.put('/subcategories', requireAuth, requireRole('admin'), misc.updateSubcategories);

router.get('/health', (_req, res) => res.json({ status: 'ok' }));
router.get('/bootstrap', misc.bootstrap);
router.get('/admin/stats', requireAuth, requireRole('admin'), misc.adminStats);

router.post('/auth/login', auth.login);
router.post('/auth/register', upload.single('file'), auth.register);
router.get('/auth/me', requireAuth, auth.me);

router.post('/upload', requireAuth, upload.single('file'), (req, res) => {
  const file = req.file;
  if (!file) return res.status(400).json({ error: 'file is required' });
  return res.json({
    url: `/api/uploads/${file.filename}`,
    filename: file.filename,
    originalName: file.originalname,
    mimetype: file.mimetype,
    size: file.size,
  });
});

// Public upload — used during guest casting application (photo before account creation)
router.post('/upload-public', upload.single('file'), (req, res) => {
  const file = req.file;
  if (!file) return res.status(400).json({ error: 'file is required' });
  return res.json({ url: `/api/uploads/${file.filename}` });
});

router.get('/users', requireAuth, requireRole('admin'), profiles.listUsers);
router.patch('/users/:id/role', requireAuth, requireRole('admin'), profiles.updateUserRole);
router.delete('/users/:id', requireAuth, requireRole('admin'), profiles.deleteUser);

router.get('/profiles', profiles.listProfiles);
router.get('/profiles/:id', profiles.getProfile);
router.post('/profiles', requireAuth, profiles.upsertProfile);
router.put('/profiles/:id', requireAuth, profiles.upsertProfile);
router.patch('/profiles/:id/status', requireAuth, requireRole('admin'), profiles.setProfileStatus);
router.delete('/profiles/:id', requireAuth, profiles.deleteProfile);

router.get('/portfolio', portfolio.listPortfolio);
router.post('/portfolio', requireAuth, portfolio.createPortfolio);
router.put('/portfolio/:id', requireAuth, portfolio.updatePortfolio);
router.delete('/portfolio/:id', requireAuth, portfolio.deletePortfolio);

router.get('/casting', casting.listCasting);
router.get('/casting/:id', casting.getCasting);
router.post('/casting', requireAuth, requireRole('admin'), casting.createCasting);
router.put('/casting/:id', requireAuth, requireRole('admin'), casting.updateCasting);
router.delete('/casting/:id', requireAuth, requireRole('admin'), casting.deleteCasting);

router.get('/applications', requireAuth, casting.listApplications);
router.post('/applications', requireAuth, casting.applyCasting);
router.patch('/applications/:id', requireAuth, requireRole('admin'), casting.updateApplication);
router.delete('/applications/:id', requireAuth, requireRole('admin'), casting.deleteApplication);

router.get('/inquiries', requireAuth, requireRole('admin'), misc.listInquiries);
router.post('/inquiries', misc.createInquiry);
router.patch('/inquiries/:id/action', requireAuth, requireRole('admin'), misc.actionInquiry);
router.delete('/inquiries/:id', requireAuth, requireRole('admin'), misc.deleteInquiry);

router.get('/plans', misc.listPlans);
router.post('/plans', requireAuth, requireRole('admin'), misc.createPlan);
router.put('/plans/:id', requireAuth, requireRole('admin'), misc.updatePlan);
router.delete('/plans/:id', requireAuth, requireRole('admin'), misc.deletePlan);

router.get('/pages', misc.getPages);
router.put('/pages/:page/:section', requireAuth, requireRole('admin'), misc.updatePageSection);
router.patch('/pages/:page/:section/visibility', requireAuth, requireRole('admin'), misc.togglePageSection);

router.get('/notifications', requireAuth, misc.listNotifications);
router.post('/notifications', requireAuth, requireRole('admin'), misc.createNotification);
router.patch('/notifications/:id/read', requireAuth, misc.markNotificationRead);
router.delete('/notifications/:id', requireAuth, requireRole('admin'), misc.deleteNotification);

router.get('/messages', requireAuth, misc.listMessages);
router.post('/messages', requireAuth, requireRole('admin'), misc.createMessage);
router.patch('/messages/:id/read', requireAuth, misc.markMessageRead);
router.delete('/messages/:id', requireAuth, requireRole('admin'), misc.deleteMessage);

router.get('/branding', misc.getBranding);
router.put('/branding', requireAuth, requireRole('admin'), misc.updateBranding);

router.get('/banners', misc.getBanners);
router.put('/banners/homepage-hero', requireAuth, requireRole('admin'), misc.updateHomepageHero);
router.post('/banners/casting', requireAuth, requireRole('admin'), misc.addCastingBanner);
router.put('/banners/casting/:id', requireAuth, requireRole('admin'), misc.updateCastingBanner);
router.delete('/banners/casting/:id', requireAuth, requireRole('admin'), misc.deleteCastingBanner);

router.get('/settings', misc.getSettings);
router.put('/settings', requireAuth, requireRole('admin'), misc.updateSettings);
router.put('/admin/credentials', requireAuth, requireRole('admin'), misc.updateAdminCredentials);

router.get('/settings/smtp', requireAuth, requireRole('admin'), misc.getSmtpSettings);
router.put('/settings/smtp', requireAuth, requireRole('admin'), misc.updateSmtpSettings);
router.post('/settings/smtp/test', requireAuth, requireRole('admin'), misc.testSmtpEmail);

// Event sliders (home page sliders of events — e.g. fashion shows)
router.get('/events', event.listEvents);
router.get('/events/:id', event.getEvent);
router.post('/events', requireAuth, requireRole('admin'), event.createEvent);
router.put('/events/:id', requireAuth, requireRole('admin'), event.updateEvent);
router.delete('/events/:id', requireAuth, requireRole('admin'), event.deleteEvent);

// Public Razorpay key (safe to expose)
router.get('/settings/razorpay-key', async (req, res) => {
  try {
    const { Settings } = await import('../models/index.js');
    const s = await Settings.findOne({ type: 'global' }).lean();
    res.json({ enabled: s?.razorpay?.enabled || false, keyId: s?.razorpay?.keyId || '' });
  } catch { res.json({ enabled: false, keyId: '' }); }
});

// Payment routes
router.post('/payments/create-order', payment.createOrder);
router.post('/payments/verify', payment.verifyPayment);

// Subscription
router.post('/subscription/subscribe', requireAuth, misc.subscribeToPlan);

// Public casting application (no auth required — registers user in one go)
router.post('/apply-public', optionalAuth, upload.single('photo'), payment.publicApply);

// Testimonials
router.get('/testimonials', misc.listTestimonials);
router.post('/testimonials', requireAuth, requireRole('admin'), misc.createTestimonial);
router.put('/testimonials/:id', requireAuth, requireRole('admin'), misc.updateTestimonial);
router.delete('/testimonials/:id', requireAuth, requireRole('admin'), misc.deleteTestimonial);

// Gallery
router.get('/gallery', misc.listGallery);
router.post('/gallery', requireAuth, requireRole('admin'), misc.createGallery);
router.put('/gallery/:id', requireAuth, requireRole('admin'), misc.updateGallery);
router.delete('/gallery/:id', requireAuth, requireRole('admin'), misc.deleteGallery);

export default router;
