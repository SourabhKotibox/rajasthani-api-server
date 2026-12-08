import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { User, Profile, Portfolio, CastingCall, Application, Inquiry, Notification, Message, SubscriptionPlan, Settings, Event } from '../models/index.js';
import { backfillAccountStatuses } from '../services/approval.js';

dotenv.config();

export const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGO_URI || 'mongodb+srv://manch24com_db_user:v0XWiWz5ctdYk0QN@cluster0.igsiwha.mongodb.net/?appName=Cluster0';
    await mongoose.connect(mongoURI);
    console.log('MongoDB Connected');
    await seedDatabase();
    await backfillAccountStatuses();
    await forceUpdateAdmin();
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};

const seedDatabase = async () => {
  try {
    const userCount = await User.countDocuments();
    if (userCount === 0) {
      console.log('Seeding initial database...');
      
      const admin = await User.create({
        email: 'admin@rajasthaniacinema.org',
        fullName: 'RCA Admin',
        role: 'admin',
        accountStatus: 'active',
        password: bcrypt.hashSync('password123', 10)
      });

      const talent1 = await User.create({
        email: 'amara@example.com',
        fullName: 'Amara Okello',
        role: 'talent',
        accountStatus: 'active',
        password: bcrypt.hashSync('password123', 10)
      });
      
      const talent2 = await User.create({
        email: 'james@example.com',
        fullName: 'James Mwangi',
        role: 'talent',
        accountStatus: 'active',
        password: bcrypt.hashSync('password123', 10)
      });

      const pendingTalent = await User.create({
        email: 'pending@example.com',
        fullName: 'Pending Applicant',
        role: 'talent',
        accountStatus: 'pending',
        password: bcrypt.hashSync('password123', 10)
      });

      const profile1 = await Profile.create({
        userId: talent1._id,
        displayName: 'Amara Okello',
        stageName: 'Amara O.',
        photoUrl: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=800&auto=format&fit=crop',
        categories: ['Actor', 'Writer'],
        yearsOfExperience: 8,
        location: 'Jaipur, Rajasthan',
        bio: 'Award-winning actor and screenwriter known for lead roles in Indian cinema and streaming dramas.',
        skills: ['Drama', 'Comedy', 'Improvisation'],
        languages: ['English', 'Swahili'],
        status: 'approved',
        isFeatured: true
      });

      const profile2 = await Profile.create({
        userId: talent2._id,
        displayName: 'James Mwangi',
        stageName: 'J. Mwangi',
        photoUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=800&auto=format&fit=crop',
        categories: ['Director', 'Producer'],
        yearsOfExperience: 12,
        location: 'Udaipur, Rajasthan',
        bio: 'Director and producer focused on socially driven feature films and music video storytelling.',
        skills: ['Feature Film', 'Music Videos', 'Documentary'],
        languages: ['English', 'Luganda'],
        status: 'approved',
        isFeatured: true
      });

      const pendingProfile = await Profile.create({
        userId: pendingTalent._id,
        displayName: 'Pending Applicant',
        location: 'Jaipur, Rajasthan',
        bio: 'Seeded registration that is still waiting for admin approval.',
        categories: ['Actor'],
        status: 'pending',
        isFeatured: false
      });

      await Portfolio.create({
        profileId: pendingProfile._id,
        projectTitle: 'Unapproved Credit',
        projectType: 'movies',
        role: 'Lead Actor',
        productionHouse: 'Rajasthani Studios',
        releaseYear: 2024,
        description: 'This credit belongs to a profile that has not been approved.',
        platform: 'Festival',
        imageUrl: 'https://images.unsplash.com/photo-1485846234645-a62644f84728?w=800&auto=format&fit=crop',
        visible: true
      });

      await Portfolio.create({
        profileId: profile1._id,
        projectTitle: 'Jaipur Nights',
        projectType: 'movies',
        role: 'Lead Actor',
        productionHouse: 'Rajasthani Studios',
        releaseYear: 2023,
        description: 'A neo-noir thriller set in modern Jaipur.',
        platform: 'Netflix',
        imageUrl: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=800&auto=format&fit=crop'
      });

      await Portfolio.create({
        profileId: profile2._id,
        projectTitle: 'Afrobeats Symphony',
        projectType: 'music-videos',
        role: 'Director',
        productionHouse: 'Creative Sounds',
        releaseYear: 2024,
        description: 'A high-energy music video shot in the streets of Jaipur.',
        platform: 'YouTube',
        imageUrl: 'https://images.unsplash.com/photo-1516280440502-3c2243d5084a?w=800&auto=format&fit=crop'
      });

      await Portfolio.create({
        profileId: profile1._id,
        projectTitle: 'City Undercover',
        projectType: 'tv-series',
        role: 'Guest Star',
        productionHouse: 'Savanna Network',
        releaseYear: 2023,
        description: 'A popular crime drama television series in Rajasthan.',
        platform: 'Showmax',
        imageUrl: 'https://images.unsplash.com/photo-1594909122845-11baa439b7bf?w=800&auto=format&fit=crop'
      });

      await CastingCall.create({
        projectTitle: 'The Serengeti Epic',
        projectType: 'Movie',
        productionHouse: 'Rajasthani Studios',
        roles: ['Supporting Actor', 'Extra'],
        rolesDescription: 'Looking for a male actor (30-45) for a historical epic shooting in Jaisalmer.',
        eligibilityCriteria: 'Must be fluent in Swahili. Physical fitness required.',
        applicationFee: 500,
        deadline: '2026-12-01',
        imageUrl: 'https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=1200&auto=format&fit=crop',
        status: 'open'
      });

      await CastingCall.create({
        projectTitle: 'Rhythm of the Sun',
        projectType: 'MusicVideo',
        productionHouse: 'Pulse Label',
        roles: ['Lead Dancer', 'Background Dancer'],
        rolesDescription: 'Casting energetic dancers for a major afrobeats music video.',
        eligibilityCriteria: 'Professional dance experience required. Age 18-28.',
        applicationFee: 0,
        deadline: '2026-10-15',
        imageUrl: 'https://images.unsplash.com/photo-1547153760-18fc86324498?w=1200&auto=format&fit=crop',
        status: 'open'
      });

      await CastingCall.create({
        projectTitle: 'Midnight Shift',
        projectType: 'ShortDrama',
        productionHouse: 'Indie Collective',
        roles: ['Lead Role (Female)', 'Supporting'],
        rolesDescription: 'A tense short drama about a nightshift nurse discovering a dark secret.',
        eligibilityCriteria: 'Strong emotional range. Age 25-40.',
        applicationFee: 200,
        deadline: '2026-11-20',
        imageUrl: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=1200&auto=format&fit=crop',
        status: 'open'
      });

      await CastingCall.create({
        projectTitle: 'The Jaipur Chronicles',
        projectType: 'TVSeries',
        productionHouse: 'Savanna Network',
        roles: ['Series Regular (Antagonist)', 'Guest Star'],
        rolesDescription: 'Seeking a charismatic actor to play the main villain in season 2.',
        eligibilityCriteria: 'Must speak English and Luganda.',
        applicationFee: 750,
        deadline: '2026-12-15',
        imageUrl: 'https://images.unsplash.com/photo-1626814026160-2237a95fc5a0?w=1200&auto=format&fit=crop',
        status: 'open'
      });

      await Event.create({
        title: 'Jaipur Fashion Week',
        eventType: 'Fashion Show',
        projectType: 'MusicVideo',
        productionHouse: 'Rajasthani Studios',
        roles: ['Runway Model', 'Backstage Assistant', 'Production Assistant'],
        rolesDescription: 'Join us for Jaipur Fashion Week — models and crew needed across runway shows and backstage production.',
        description: 'Rajasthan\'s premier fashion showcase featuring top designers and 200+ models across 3 days.',
        eligibilityCriteria: 'Age 18-35, 5\'5"+ preferred for runway. Portfolio of previous work encouraged.',
        applicationFee: 500,
        deadline: '2026-10-20',
        eventDate: '2026-11-15',
        location: 'Jaipur, Rajasthan',
        imageUrl: 'https://images.unsplash.com/photo-1511765224389-37f0e75cf1eb?auto=format&fit=crop&q=80&w=1200',
        status: 'active',
        visible: true,
        order: 0,
      });

      await Event.create({
        title: 'Jaipur Style Fashion Showcase',
        eventType: 'Fashion Show',
        projectType: 'MusicVideo',
        productionHouse: 'Pulse Entertainment',
        roles: ['Lead Model', 'Extra', 'Stylist Assistant'],
        rolesDescription: 'A vibrant showcase of Rajasthani fashion and culture on the runway.',
        description: 'A star-studded fashion showcase celebrating Rajasthani design and talent.',
        eligibilityCriteria: 'Age 18-30, confident presence on camera.',
        applicationFee: 300,
        deadline: '2026-11-01',
        eventDate: '2026-12-05',
        location: 'Udaipur, Rajasthan',
        imageUrl: 'https://images.unsplash.com/photo-1539139394092-9583bb5d0369?auto=format&fit=crop&q=80&w=1200',
        status: 'active',
        visible: true,
        order: 1,
      });

      await Event.create({
        title: 'Dakar Couture Week',
        eventType: 'Fashion Show',
        projectType: 'Movie',
        productionHouse: 'West African productions',
        roles: ['Fashion Model', 'Host', 'Crew Member'],
        rolesDescription: 'Regional fashion week seeking models and production crew for televised coverage.',
        description: 'Three days of haute couture and emerging West African designers.',
        eligibilityCriteria: 'Must be available for full coverage week. Age 18-40.',
        applicationFee: 750,
        deadline: '2026-11-15',
        eventDate: '2026-12-20',
        location: 'Dakar, Senegal',
        imageUrl: 'https://images.unsplash.com/photo-1562157874507-a5f3b3a9de7c?auto=format&fit=crop&q=80&w=1200',
        status: 'active',
        visible: true,
        order: 2,
      });

      await Event.create({
        title: 'Rajasthan Talent Show',
        eventType: 'Talent Show',
        projectType: 'TVSeries',
        productionHouse: 'RajasthaniStream Originals',
        roles: ['Contestant Performer', 'Stage Assistant', 'Audience Member'],
        rolesDescription: 'Live televised talent competition. Performers, stage crew and audience members wanted.',
        description: 'A televised talent competition searching for the next big star across Rajasthan.',
        eligibilityCriteria: 'Age 16+, any discipline. Performance reel recommended.',
        applicationFee: 0,
        deadline: '2026-12-30',
        eventDate: '2027-01-15',
        location: 'Jaipur, Rajasthan',
        imageUrl: 'https://images.unsplash.com/photo-1519452635957-f6f5b9c6f9d4?auto=format&fit=crop&q=80&w=1200',
        status: 'active',
        visible: true,
        order: 0,
      });

      await SubscriptionPlan.create([
        { name: 'Free', priceMonthly: 0, maxEntries: 1, features: ['1 Portfolio Item', 'Apply to 3 Casting Calls / mo', 'Basic Profile'] },
        { name: 'Pro', priceMonthly: 3499, maxEntries: 10, features: ['10 Portfolio Items', 'Unlimited Casting Calls', 'Priority Support', 'Verified Badge'] },
        { name: 'Elite', priceMonthly: 7999, maxEntries: 200, features: ['Unlimited entries', 'Priority featuring', 'Dedicated support'] }
      ]);
      console.log('Database seeded successfully.');
    }

    const settingsCount = await Settings.countDocuments();
    if (settingsCount === 0) {
      await Settings.create({
        type: 'global',
        branding: {
          platformName: 'Rajasthan Cine Association',
          tagline: 'Cinema Association',
          logoUrl: '',
          faviconUrl: '',
          primaryColor: '#FA931A',
          accentColor: '#FDD9AB',
          logoShape: 'rounded'
        },
        razorpay: { enabled: false, keyId: '', keySecret: '' },
        smtp: {
          enabled: false,
          host: '',
          port: 587,
          secure: false,
          user: '',
          password: '',
          fromEmail: 'admin@rajasthaniacinema.org',
          fromName: 'Rajasthan Cine Association'
        },
        pages: {
          home: {
            hero: {
              visible: true,
              eyebrow: "Rajasthan's Premier Cinema Association",
              title: 'Discover Exceptional Talent',
              subtitle: 'The premier casting network for film, television, and commercial productions across Rajasthan.',
              imageUrl: 'https://images.unsplash.com/photo-1600880292203-757bb62b4baf?q=80&w=2500&auto=format&fit=crop',
              ctaText: 'Browse Talent',
              ctaLink: '/talent',
              secondaryCtaText: 'View Casting'
            },
            stats: {
              visible: true,
              stat1Value: '500+', stat1Label: 'Verified Talents',
              stat2Value: '120+', stat2Label: 'Active Casting Calls',
              stat3Value: '50+',  stat3Label: 'Productions Served',
              stat4Value: '100%', stat4Label: 'Curated'
            },
            featured: {
              visible: true,
              eyebrow: 'Rajasthan Cine Association Verified',
              title: 'Featured Talent',
              viewAllText: 'View all talent'
            },
            casting: {
              visible: true,
              eyebrow: 'Now Casting',
              title: 'Open Casting Calls'
            },
            events: {
              visible: true,
              eyebrow: 'Coming Up',
              title: 'Events & Shows',
              viewAllText: 'View all events'
            },
            works: {
              visible: true,
              eyebrow: 'Portfolio Credits',
              moviesVisible: true,
              tvVisible: true,
              musicVisible: true,
              dramaVisible: true
            },
            cta: {
              visible: true,
              title: 'Ready to get discovered?',
              subtitle: 'Join thousands of verified Rajasthani entertainment professionals on Rajasthan Cine Association.',
              ctaText: 'Join as Talent',
              ctaLink: '/register',
              secondaryCtaText: 'Browse Talent'
            },
            howItWorks: {
              visible: true,
              eyebrow: 'Simple process',
              title: 'How Rajasthan Cine Association Works',
              step1Title: 'Register & Build Your ID',
              step1Desc: 'Sign up as a talent professional, fill out your profile, and build your structured portfolio of credits.',
              step2Title: 'Subscribe to Go Live',
              step2Desc: "Choose a plan that fits your career stage. Once active, Rajasthan Cine Association's team reviews and can feature your profile.",
              step3Title: 'Get Discovered',
              step3Desc: 'Industry professionals browse featured talent and submit inquiries through Rajasthan Cine Association — who mediates every introduction.',
              step4Title: 'Apply to Casting',
              step4Desc: 'Browse open casting calls and apply with your portfolio auto-attached. Only a small fee per application.',
              trustPoint1: 'Admin-mediated introductions',
              trustPoint2: 'No video upload required',
              trustPoint3: 'Structured credit portfolios',
              trustPoint4: 'Rajasthan focused'
            }
          },
          about: {
            hero: {
              visible: true,
              eyebrow: 'About Rajasthan Cine Association',
              title: 'The Professional Home for Indian Entertainment Talent.',
              subtitle: 'Talent builds structured portfolios — movies, TV series, music videos, and short dramas — as credits, not video uploads. Industry discovers featured profiles and inquires through Rajasthan Cine Association.',
              primaryCtaText: 'Browse Talent',
              secondaryCtaText: 'Join as Talent'
            },
            mission: {
              visible: true,
              title: 'Our Mission',
              body: 'Rajasthan Cine Association was founded to give Indian entertainment professionals a credible, structured home. We believe every actor, director, and creative deserves a professional identity — one that speaks to the industry before they even walk into an audition room.'
            },
            workTypes: {
              visible: true,
              eyebrow: 'Formats we cover',
              title: 'Explore by Format'
            },
            values: {
              visible: true,
              eyebrow: 'What we offer',
              title: 'Why Rajasthan Cine Association?',
              val1Title: 'Structured Portfolios',
              val1Desc: 'List your credits — movies, TV, music videos, short dramas — as structured details, not video uploads. No hosting required.',
              val2Title: 'Admin-Mediated Introductions',
              val2Desc: "Rajasthan Cine Association's team personally reviews every inquiry from industry. Your contact details are never publicly exposed — shared only at your discretion.",
              val3Title: 'Real Casting Opportunities',
              val3Desc: 'Browse open roles for productions posted directly through Rajasthan Cine Association. Apply with your portfolio auto-attached.',
              val4Title: 'Curated Visibility',
              val4Desc: "Rajasthan Cine Association's editorial team hand-picks which profiles appear publicly. Quality over quantity — industry knows every featured profile is vetted."
            }
          },
          contact: {
            hero: {
              visible: true,
              eyebrow: "We'd love to hear from you.",
              title: 'Get in Touch',
              subtitle: 'Whether you\'re an industry professional looking to connect with talent, a journalist covering the Indian film scene, or a production house wanting to post casting calls — Rajasthan Cine Association is here to help.'
            },
            info: {
              visible: true,
              emailLabel: 'Email',
              email: 'info@rajasthaniacinema.org',
              locationLabel: 'Location',
              address: 'Jaipur, Rajasthan · India',
              phoneLabel: 'Phone',
              phone: '+91 98765 43210',
              noteText: 'Looking to reach a specific talent? Visit their profile page and click the "Contact / Inquire" button. Rajasthan Cine Association mediates all introductions.'
            },
            form: {
              visible: true,
              nameField: 'Your Name',
              emailField: 'Email Address',
              companyField: 'Company / Organization (optional)',
              subjectField: 'Subject',
              messageField: 'Message',
              submitButton: 'Send Message',
              disclaimerText: 'We typically respond within 1-2 business days.'
            }
          },
          navbar: {
            links: {
              visible: true,
              homeLabel: 'Home',
              talentLabel: 'Talent',
              worksLabel: 'Works',
              castingLabel: 'Casting',
              aboutLabel: 'About',
              contactLabel: 'Contact'
            },
            auth: {
              visible: true,
              loginLabel: 'Log in',
              joinLabel: 'Join Rajasthan Cine Association'
            }
          },
          footer: {
            ticker: {
              visible: true,
              text: 'Movies, TV Series, Music Videos, Short Dramas, Actors, Directors, Cinematographers, Editors, Writers, Producers, Rajasthani Talent, Casting Calls, Rajasthan Cine Association Platform'
            },
            brand: {
              visible: true,
              subtitle: 'Professional home for Rajasthani entertainment talent — movies, TV, music videos, and short dramas.'
            },
            columns: {
              visible: true,
              col1Title: 'Talent',
              col2Title: 'Works',
              col3Title: 'Company'
            }
          }
        }
      });
      console.log('Settings seeded successfully.');
    }
  } catch (error) {
    console.error('Error seeding database:', error);
  }
};

const forceUpdateAdmin = async () => {
  try {
    console.log('\nForce-updating admin user and settings...');
    
    const admin = await User.findOne({ role: 'admin' });
    if (admin) {
      if (admin.fullName !== 'RCA Admin' || admin.email !== 'admin@rajasthaniacinema.org') {
        await User.updateOne(
          { role: 'admin' },
          { $set: { fullName: 'RCA Admin', email: 'admin@rajasthaniacinema.org' } }
        );
        console.log('Admin user updated to: RCA Admin');
      } else {
        console.log('Admin user already correct.');
      }
    }

    const settings = await Settings.findOne({ type: 'global' });
    if (settings) {
      const validNames = ['Rajasthan Cine Association', 'The Rajasthan Cine Association'];
      const needsUpdate = 
        !validNames.includes(settings.branding?.platformName) ||
        settings.branding?.primaryColor !== '#FA931A' ||
        settings.branding?.accentColor !== '#FDD9AB';

      if (needsUpdate) {
        await Settings.updateOne(
          { type: 'global' },
          { $set: { 
            'branding.platformName': settings.branding?.platformName && validNames.includes(settings.branding.platformName) ? settings.branding.platformName : 'The Rajasthan Cine Association',
            'branding.tagline': settings.branding?.tagline || 'आपणी बोली, आपणां लोग',
            'branding.primaryColor': '#FA931A',
            'branding.accentColor': '#FDD9AB',
            'branding.logoShape': 'rounded',
          }}
        );
        console.log('Settings updated to new branding.');
      } else {
        console.log('Settings already correct.');
      }
    }
  } catch (error) {
    console.error('Error force-updating:', error);
  }
};

export const publicUser = (user) => {
  const accountStatus = user.role === 'admin' ? 'active' : (user.accountStatus || 'pending');
  return {
    id: user._id,
    email: user.email,
    fullName: user.fullName,
    role: user.role,
    planId: user.planId,
    accountStatus,
  };
};
