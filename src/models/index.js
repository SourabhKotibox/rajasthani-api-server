import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  fullName: { type: String, required: true },
  role: { type: String, enum: ['admin', 'talent'], default: 'talent' },
  // Omitted on legacy documents. Login derives it from the profile, and startup backfill stores it.
  // New registrations must set this explicitly to 'pending'.
  accountStatus: { type: String, enum: ['pending', 'active', 'rejected'] },
  password: { type: String, required: true },
  planId: { type: mongoose.Schema.Types.ObjectId, ref: 'SubscriptionPlan' }
});
export const User = mongoose.model('User', userSchema);

const profileSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  displayName: String,
  stageName: String,
  photoUrl: String,
  categories: [String],
  yearsOfExperience: Number,
  location: String,
  bio: String,
  skills: [String],
  languages: [String],
  instagramUrl: String,
  youtubeUrl: String,
  imdbUrl: String,
  gender: String,
  age: Number,
  phone: String,
  height: Number,
  website: String,
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  isFeatured: { type: Boolean, default: false }
});
export const Profile = mongoose.model('Profile', profileSchema);

const profileEditSchema = new mongoose.Schema({
  profileId: { type: mongoose.Schema.Types.ObjectId, ref: 'Profile', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  proposed: { type: mongoose.Schema.Types.Mixed, required: true },
  reviewNote: String,
  reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  reviewedAt: Date,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});
profileEditSchema.index({ userId: 1, status: 1 });
profileEditSchema.index({ status: 1, updatedAt: -1 });
export const ProfileEdit = mongoose.model('ProfileEdit', profileEditSchema);

const portfolioSchema = new mongoose.Schema({
  profileId: { type: mongoose.Schema.Types.ObjectId, ref: 'Profile' },
  projectTitle: String,
  projectType: String,
  role: String,
  productionHouse: String,
  releaseYear: Number,
  description: String,
  platform: String,
  imageUrl: String,
  visible: { type: Boolean, default: true }
});
export const Portfolio = mongoose.model('Portfolio', portfolioSchema);

const castingSchema = new mongoose.Schema({
  projectTitle: String,
  projectType: { type: String, enum: ['Movie', 'TVSeries', 'MusicVideo', 'ShortDrama'] },
  productionHouse: String,
  roles: [String],
  rolesDescription: String,
  eligibilityCriteria: String,
  applicationFee: { type: Number, default: 0 },
  deadline: String,
  imageUrl: String,
  status: { type: String, enum: ['open', 'closed'], default: 'open' },
  createdAt: { type: Date, default: Date.now }
});
export const CastingCall = mongoose.model('CastingCall', castingSchema);

const applicationSchema = new mongoose.Schema({
  castingCallId: { type: mongoose.Schema.Types.ObjectId, ref: 'CastingCall' },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  roleAppliedFor: String,
  availability: String,
  coverNote: String,
  accountPaymentId: String, // Payment for account creation
  applicationPaymentId: String, // Payment for casting application
  paymentId: String, // Legacy field for backward compatibility
  photoUrl: String, // Casting headshot; not copied onto the public profile
  status: { type: String, enum: ['submitted', 'shortlisted', 'rejected'], default: 'submitted' },
  createdAt: { type: Date, default: Date.now }
});
export const Application = mongoose.model('Application', applicationSchema);

const inquirySchema = new mongoose.Schema({
  name: String,
  email: String,
  company: String,
  subject: String,
  message: String,
  profileId: { type: mongoose.Schema.Types.ObjectId, ref: 'Profile' },
  status: { type: String, enum: ['new', 'actioned'], default: 'new' },
  createdAt: { type: Date, default: Date.now }
});
export const Inquiry = mongoose.model('Inquiry', inquirySchema);

const eventSchema = new mongoose.Schema({
  title: String,
  eventType: { type: String, default: 'Fashion Show' },
  projectType: { type: String, enum: ['Movie', 'TVSeries', 'MusicVideo', 'ShortDrama'] },
  productionHouse: String,
  roles: [String],
  rolesDescription: String,
  description: String,
  eligibilityCriteria: String,
  applicationFee: { type: Number, default: 0 },
  deadline: String,
  eventDate: String,
  location: String,
  imageUrl: String,
  status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  visible: { type: Boolean, default: true },
  order: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});
export const Event = mongoose.model('Event', eventSchema);

const notificationSchema = new mongoose.Schema({
  title: String,
  message: String,
  type: String,
  priority: String,
  targetRole: String, // 'all', 'talent', 'admin'
  createdBy: String,
  readBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  createdAt: { type: Date, default: Date.now }
});
export const Notification = mongoose.model('Notification', notificationSchema);

const messageSchema = new mongoose.Schema({
  subject: String,
  body: String,
  senderName: String,
  senderEmail: String,
  toUserId: String, // String to allow 'all', 'talent', 'admin', or ObjectId
  readBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  createdAt: { type: Date, default: Date.now }
});
export const Message = mongoose.model('Message', messageSchema);

const membershipSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  name: String,
  fatherName: String,
  age: String,
  gender: String,
  dob: String,
  qualification: String,
  presentStatus: String,
  address: String,
  pincode: String,
  contact: String,
  aadharNo: String,
  email: String,
  occupation: String,
  proposedBy: String,
  proposedByMembershipNo: String,
  secondedBy: String,
  secondedByMembershipNo: String,
  place: String,
  paymentId: String,
  status: { type: String, enum: ['pending', 'paid', 'approved', 'rejected'], default: 'pending' },
  membershipNo: String,
  photoUrl: String,
  cardColor: { type: String, default: 'gold' },
  createdAt: { type: Date, default: Date.now }
});
export const Membership = mongoose.model('Membership', membershipSchema);

const planSchema = new mongoose.Schema({
  name: String,
  priceMonthly: Number,
  maxEntries: Number,
  features: [String]
});
export const SubscriptionPlan = mongoose.model('SubscriptionPlan', planSchema);

const gallerySchema = new mongoose.Schema({
  title: String,
  event: String,
  description: String,
  imageUrl: String,
  year: String,
  order: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});
export const Gallery = mongoose.model('Gallery', gallerySchema);

const settingsSchema = new mongoose.Schema({
  type: { type: String, default: 'global', unique: true },
  categorySubcategories: [{
    category: String,
    subs: [String]
  }],
  branding: {
    platformName: String,
    tagline: String,
    logoUrl: String,
    faviconUrl: String,
    primaryColor: String,
    accentColor: String,
    logoShape: String
  },
  razorpay: {
    enabled: Boolean,
    keyId: String,
    keySecret: String
  },
  banners: {
    homepageHero: {
      title: String,
      subtitle: String,
      imageUrl: String,
      ctaText: String,
      ctaLink: String
    },
    castingBanners: [{
      id: String,
      title: String,
      subtitle: String,
      imageUrl: String,
      ctaText: String,
      castingCallId: String,
      order: Number,
      visible: { type: Boolean, default: true }
    }]
  },
  smtp: {
    enabled: { type: Boolean, default: false },
    host: String,
    port: { type: Number, default: 587 },
    secure: { type: Boolean, default: false },
    user: String,
    password: String,
    fromEmail: String,
    fromName: String
  },
  pages: {
    home: {
      hero: {
        visible: { type: Boolean, default: true },
        eyebrow: String,
        title: String,
        subtitle: String,
        imageUrl: String,
        ctaText: String,
        ctaLink: String,
        secondaryCtaText: String
      },
      stats: {
        visible: { type: Boolean, default: true },
        stat1Value: String,
        stat1Label: String,
        stat2Value: String,
        stat2Label: String,
        stat3Value: String,
        stat3Label: String,
        stat4Value: String,
        stat4Label: String
      },
      featured: {
        visible: { type: Boolean, default: true },
        eyebrow: String,
        title: String,
        viewAllText: String
      },
       casting: {
         visible: { type: Boolean, default: true },
         eyebrow: String,
         title: String
       },
       events: {
         visible: { type: Boolean, default: true },
         eyebrow: String,
         title: String,
         viewAllText: String
       },
       works: {
        visible: { type: Boolean, default: true },
        eyebrow: String,
        moviesVisible: { type: Boolean, default: true },
        tvVisible: { type: Boolean, default: true },
        musicVisible: { type: Boolean, default: true },
        dramaVisible: { type: Boolean, default: true }
      },
      cta: {
        visible: { type: Boolean, default: true },
        title: String,
        subtitle: String,
        ctaText: String,
        ctaLink: String,
        secondaryCtaText: String
      },
      howItWorks: {
        visible: { type: Boolean, default: true },
        eyebrow: String,
        title: String,
        step1Title: String,
        step1Desc: String,
        step2Title: String,
        step2Desc: String,
        step3Title: String,
        step3Desc: String,
        step4Title: String,
        step4Desc: String,
        trustPoint1: String,
        trustPoint2: String,
        trustPoint3: String,
        trustPoint4: String
      }
    },
    about: {
      hero: {
        visible: { type: Boolean, default: true },
        eyebrow: String,
        title: String,
        subtitle: String,
        primaryCtaText: String,
        secondaryCtaText: String
      },
      mission: {
        visible: { type: Boolean, default: true },
        title: String,
        body: String
      },
      workTypes: {
        visible: { type: Boolean, default: true },
        eyebrow: String,
        title: String
      },
      team: {
        visible: { type: Boolean, default: true },
        eyebrow: String,
        title: String,
        members: [{
          name: String,
          role: String,
          photoUrl: String,
          order: Number
        }]
      },
      values: {
        visible: { type: Boolean, default: true },
        eyebrow: String,
        title: String,
        val1Title: String,
        val1Desc: String,
        val2Title: String,
        val2Desc: String,
        val3Title: String,
        val3Desc: String,
        val4Title: String,
        val4Desc: String
      }
    },
    contact: {
      hero: {
        visible: { type: Boolean, default: true },
        eyebrow: String,
        title: String,
        subtitle: String
      },
      info: {
        visible: { type: Boolean, default: true },
        emailLabel: String,
        email: String,
        locationLabel: String,
        address: String,
        phoneLabel: String,
        phone: String,
        noteText: String
      },
      form: {
        visible: { type: Boolean, default: true },
        nameField: String,
        emailField: String,
        companyField: String,
        subjectField: String,
        messageField: String,
        submitButton: String,
        disclaimerText: String
      }
    },
    navbar: {
      links: {
        visible: { type: Boolean, default: true },
        homeLabel: String,
        talentLabel: String,
        worksLabel: String,
        castingLabel: String,
        aboutLabel: String,
        contactLabel: String
      },
      auth: {
        visible: { type: Boolean, default: true },
        loginLabel: String,
        joinLabel: String
      }
    },
    footer: {
      ticker: {
        visible: { type: Boolean, default: true },
        text: String
      },
      brand: {
        visible: { type: Boolean, default: true },
        subtitle: String
      },
      columns: {
        visible: { type: Boolean, default: true },
        col1Title: String,
        col2Title: String,
        col3Title: String
      }
    }
  }
});

const testimonialSchema = new mongoose.Schema({
  quote: String,
  authorName: String,
  authorRole: String,
  authorPhoto: String,
  visible: { type: Boolean, default: true },
  order: { type: Number, default: 0 }
});
export const Testimonial = mongoose.model('Testimonial', testimonialSchema);

export const Settings = mongoose.model('Settings', settingsSchema);
