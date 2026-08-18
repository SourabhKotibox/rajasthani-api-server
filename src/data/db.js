import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { User, Profile, Portfolio, CastingCall, Application, Inquiry, Notification, Message, SubscriptionPlan, Settings, Event } from '../models/index.js';

dotenv.config();

export const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/rajasthani_cinema_association';
    await mongoose.connect(mongoURI);
    console.log(`MongoDB Connected to ${mongoURI}`);
    await seedDatabase();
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
        password: bcrypt.hashSync('password123', 10)
      });

      const talent1 = await User.create({
        email: 'amara@example.com',
        fullName: 'Amara Okello',
        role: 'talent',
        password: bcrypt.hashSync('password123', 10)
      });
      
      const talent2 = await User.create({
        email: 'james@example.com',
        fullName: 'James Mwangi',
        role: 'talent',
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
          platformName: 'Rajasthani Cinema Association',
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
          fromName: 'Rajasthani Cinema Association'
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
              eyebrow: 'Rajasthani Cinema Association Verified',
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
              subtitle: 'Join thousands of verified Rajasthani entertainment professionals on Rajasthani Cinema Association.',
              ctaText: 'Join as Talent',
              ctaLink: '/register',
              secondaryCtaText: 'Browse Talent'
            },
            howItWorks: {
              visible: true,
              eyebrow: 'Simple process',
              title: 'How Rajasthani Cinema Association Works',
              step1Title: 'Register & Build Your ID',
              step1Desc: 'Sign up as a talent professional, fill out your profile, and build your structured portfolio of credits.',
              step2Title: 'Subscribe to Go Live',
              step2Desc: "Choose a plan that fits your career stage. Once active, Rajasthani Cinema Association's team reviews and can feature your profile.",
              step3Title: 'Get Discovered',
              step3Desc: 'Industry professionals browse featured talent and submit inquiries through Rajasthani Cinema Association — who mediates every introduction.',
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
              eyebrow: 'About Rajasthani Cinema Association',
              title: 'The Professional Home for Indian Entertainment Talent.',
              subtitle: 'Talent builds structured portfolios — movies, TV series, music videos, and short dramas — as credits, not video uploads. Industry discovers featured profiles and inquires through Rajasthani Cinema Association.',
              primaryCtaText: 'Browse Talent',
              secondaryCtaText: 'Join as Talent'
            },
            mission: {
              visible: true,
              title: 'Our Mission',
              body: 'Rajasthani Cinema Association was founded to give Indian entertainment professionals a credible, structured home. We believe every actor, director, and creative deserves a professional identity — one that speaks to the industry before they even walk into an audition room.'
            },
            workTypes: {
              visible: true,
              eyebrow: 'Formats we cover',
              title: 'Explore by Format'
            },
            values: {
              visible: true,
              eyebrow: 'What we offer',
              title: 'Why Rajasthani Cinema Association?',
              val1Title: 'Structured Portfolios',
              val1Desc: 'List your credits — movies, TV, music videos, short dramas — as structured details, not video uploads. No hosting required.',
              val2Title: 'Admin-Mediated Introductions',
              val2Desc: "Rajasthani Cinema Association's team personally reviews every inquiry from industry. Your contact details are never publicly exposed — shared only at your discretion.",
              val3Title: 'Real Casting Opportunities',
              val3Desc: 'Browse open roles for productions posted directly through Rajasthani Cinema Association. Apply with your portfolio auto-attached.',
              val4Title: 'Curated Visibility',
              val4Desc: "Rajasthani Cinema Association's editorial team hand-picks which profiles appear publicly. Quality over quantity — industry knows every featured profile is vetted."
            }
          },
          contact: {
            hero: {
              visible: true,
              eyebrow: "We'd love to hear from you.",
              title: 'Get in Touch',
              subtitle: 'Whether you\'re an industry professional looking to connect with talent, a journalist covering the Indian film scene, or a production house wanting to post casting calls — Rajasthani Cinema Association is here to help.'
            },
            info: {
              visible: true,
              emailLabel: 'Email',
              email: 'info@rajasthaniacinema.org',
              locationLabel: 'Location',
              address: 'Jaipur, Rajasthan · India',
              phoneLabel: 'Phone',
              phone: '+91 98765 43210',
              noteText: 'Looking to reach a specific talent? Visit their profile page and click the "Contact / Inquire" button. Rajasthani Cinema Association mediates all introductions.'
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
              joinLabel: 'Join Rajasthani Cinema Association'
            }
          },
          footer: {
            ticker: {
              visible: true,
              text: 'Movies, TV Series, Music Videos, Short Dramas, Actors, Directors, Cinematographers, Editors, Writers, Producers, Rajasthani Talent, Casting Calls, Rajasthani Cinema Association Platform'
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
      const needsUpdate = 
        settings.branding?.platformName !== 'Rajasthani Cinema Association' ||
        settings.branding?.primaryColor !== '#FA931A' ||
        settings.branding?.accentColor !== '#FDD9AB';

      if (needsUpdate) {
        await Settings.updateOne(
          { type: 'global' },
          { $set: { 
            'branding.platformName': 'Rajasthani Cinema Association',
            'branding.tagline': 'Cinema Association',
            'branding.primaryColor': '#FA931A',
            'branding.accentColor': '#FDD9AB',
            'branding.logoUrl': '',
            'branding.faviconUrl': '',
            'branding.logoShape': 'rounded',
            'pages.about.hero.title': 'The Professional Home for Indian Entertainment Talent.',
            'pages.about.hero.eyebrow': 'About Rajasthani Cinema Association',
            'pages.about.mission.body': 'Rajasthani Cinema Association was founded to give Indian entertainment professionals a credible, structured home. We believe every actor, director, and creative deserves a professional identity — one that speaks to the industry before they even walk into an audition room.',
            'pages.contact.info.address': 'Jaipur, Rajasthan · India',
            'pages.contact.info.email': 'info@rajasthaniacinema.org',
            'pages.navbar.auth.joinLabel': 'Join Rajasthani Cinema Association',
            'pages.footer.brand.subtitle': 'Professional home for Rajasthani entertainment talent — movies, TV, music videos, and short dramas.',
            'smtp.fromEmail': 'admin@rajasthaniacinema.org',
            'smtp.fromName': 'Rajasthani Cinema Association'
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
  return {
    id: user._id,
    email: user.email,
    fullName: user.fullName,
    role: user.role,
    planId: user.planId
  };
};
