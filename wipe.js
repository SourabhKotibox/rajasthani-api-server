import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { User, Profile, Portfolio, CastingCall, SubscriptionPlan, Settings, Event } from './src/models/index.js';

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/rajasthani_cinema_association';

async function wipeAll() {
  await mongoose.connect(MONGO_URI);
  console.log('Connected to MongoDB');

  const db = mongoose.connection.db;
  const collections = await db.listCollections().toArray();
  
  for (const col of collections) {
    try {
      await db.collection(col.name).drop();
      console.log(`Dropped: ${col.name}`);
    } catch (e) {
      console.log(`Could not drop ${col.name}: ${e.message}`);
    }
  }

  console.log('\nCreating admin user...');
  const admin = await User.create({
    email: 'admin@rajasthaniacinema.org',
    fullName: 'RCA Admin',
    role: 'admin',
    accountStatus: 'active',
    password: bcrypt.hashSync('password123', 10)
  });
  console.log('Admin created: RCA Admin (admin@rajasthaniacinema.org / password123)');

  console.log('\nCreating talent users and profiles...');
  const talentUsers = [];
  const talentProfiles = [];
  
  const sampleNames = [
    'Amara Okello', 'James Mwangi', 'Zuri Achieng', 'David Kamau', 'Fatima Ali',
    'Kofi Mensah', 'Nia Johnson', 'Tariq Hassan', 'Layla Ahmed', 'Marcus Ochieng'
  ];
  
  const sampleEmails = [
    'amara@example.com', 'james@example.com', 'zuri@example.com', 'david@example.com', 'fatima@example.com',
    'kofi@example.com', 'nia@example.com', 'tariq@example.com', 'layla@example.com', 'marcus@example.com'
  ];
  
  const categories = ['Actor', 'Director', 'Cinematographer', 'Editor', 'Music Video Artist', 'Writer', 'Producer'];
  const locations = ['Jaipur, Rajasthan', 'Udaipur, Rajasthan', 'Jodhpur, Rajasthan', 'Jaisalmer, Rajasthan', 'Mount Abu, Rajasthan'];
  const imageUrls = [
    'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1524504388940-b1c17226555e?w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=800&auto=format&fit=crop'
  ];

  for (let i = 0; i < 10; i++) {
    const user = await User.create({
      email: sampleEmails[i],
      fullName: sampleNames[i],
      role: i === 0 ? 'admin' : 'talent',
      accountStatus: i < 5 ? 'active' : 'pending',
      password: bcrypt.hashSync('password123', 10)
    });
    talentUsers.push(user);

    if (i > 0) {
      const profile = await Profile.create({
        userId: user._id,
        displayName: sampleNames[i],
        stageName: sampleNames[i].split(' ')[0] + ' O.',
        photoUrl: imageUrls[i],
        categories: [categories[i % categories.length], categories[(i + 1) % categories.length]],
        yearsOfExperience: Math.floor(Math.random() * 15) + 1,
        location: locations[i % locations.length],
        bio: `Professional ${categories[i % categories.length]} with ${Math.floor(Math.random() * 15) + 1} years of experience in the Rajasthani entertainment industry.`,
        skills: ['Drama', 'Comedy', 'Improvisation', 'Directing', 'Editing', 'Cinematography'].slice(0, Math.floor(Math.random() * 4) + 2),
        languages: ['English', 'Hindi', 'Rajasthani'].slice(0, Math.floor(Math.random() * 3) + 1),
        status: i < 5 ? 'approved' : 'pending',
        isFeatured: i < 4,
      });
      talentProfiles.push(profile);
    }
  }
  console.log(`Created ${talentUsers.length} users and ${talentProfiles.length} profiles`);

  console.log('\nCreating portfolio entries...');
  const projectTitles = [
    'Lake Victoria', 'Rhythm City Remix', 'Series Pilot: Kinship', 'Whispers at Dawn', 'Savannah Echoes',
    'Pulse Drop', 'Golden Horizon', 'Urban Dreams', 'Desert Rose', 'City Lights'
  ];
  const projectTypes = ['Movie', 'TVSeries', 'MusicVideo', 'ShortDrama'];
  const productionHouses = [
    'Blue Horizon Studios', 'Savannah Films', 'EastStream Originals', 'Horizon Pictures',
    'Pulse Label', 'Wave Records', 'Indie Collective', 'Coastal Media', 'Jaipur Films', 'Udaipur Productions'
  ];
  const portfolioImages = [
    'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=900&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1522869635100-9f4c5e86aa37?w=900&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1440404653325-ab127d49abc1?w=900&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=900&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=900&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1598899134739-24c46f58b8c0?w=900&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=900&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=900&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1485846234645-a62644f84728?w=900&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1574267432553-4b4628081c31?w=900&auto=format&fit=crop'
  ];

  for (let i = 0; i < 10; i++) {
    await Portfolio.create({
      profileId: talentProfiles[i % talentProfiles.length]._id,
      projectTitle: projectTitles[i],
      projectType: projectTypes[i % projectTypes.length],
      role: categories[i % categories.length],
      productionHouse: productionHouses[i % productionHouses.length],
      releaseYear: 2020 + (i % 5),
      platform: ['Theatrical', 'OTT', 'TV', 'YouTube', 'Festival'][i % 5],
      description: `Worked on ${projectTitles[i]} as ${categories[i % categories.length]} for ${productionHouses[i % productionHouses.length]}.`,
      imageUrl: portfolioImages[i],
    });
  }
  console.log('Created 10 portfolio entries');

  console.log('\nCreating casting calls...');
  const castingImages = [
    'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=1200&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1522869635100-9f4c5e86aa37?w=1200&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=1200&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1516426122078-c23e76319801?w=1200&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=1200&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1485846234645-a62644f84728?w=1200&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1440404653325-ab127d49abc1?w=1200&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1598899134739-24c46f58b8c0?w=1200&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1574267432553-4b4628081c31?w=1200&auto=format&fit=crop'
  ];

  for (let i = 0; i < 10; i++) {
    const daysFromNow = Math.floor(Math.random() * 60) + 7;
    const deadline = new Date();
    deadline.setDate(deadline.getDate() + daysFromNow);
    
    await CastingCall.create({
      projectTitle: projectTitles[i],
      projectType: projectTypes[i % projectTypes.length],
      roles: [['Lead Actor', 'Supporting Actor'], ['Lead Dancer', 'Background Dancer'], ['Series Regular', 'Guest Star'], ['Lead Role (Female)', 'Supporting']][i % 4],
      rolesDescription: `Seeking talented performers for ${projectTitles[i]}. This is an exciting opportunity for experienced professionals.`,
      eligibilityCriteria: `Age 18-45, Rajasthan based, previous experience preferred.`,
      deadline: deadline.toISOString().slice(0, 10),
      productionHouse: productionHouses[i % productionHouses.length],
      applicationFee: [0, 200, 300, 500, 750][i % 5],
      status: 'open',
      imageUrl: castingImages[i],
    });
  }
  console.log('Created 10 casting calls');

  console.log('\nCreating events...');
  const eventImages = [
    'https://images.unsplash.com/photo-1511765224389-37f0e75cf1eb?auto=format&fit=crop&q=80&w=1200',
    'https://images.unsplash.com/photo-1539139394092-9583bb5d0369?auto=format&fit=crop&q=80&w=1200',
    'https://images.unsplash.com/photo-1562157874507-a5f3b3a9de7c?auto=format&fit=crop&q=80&w=1200',
    'https://images.unsplash.com/photo-1519452635957-f6f5b9c6f9d4?auto=format&fit=crop&q=80&w=1200'
  ];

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
    imageUrl: eventImages[0],
    status: 'active',
    visible: true,
    order: 0,
  });

  await Event.create({
    title: 'Udaipur Style Fashion Showcase',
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
    imageUrl: eventImages[1],
    status: 'active',
    visible: true,
    order: 1,
  });

  await Event.create({
    title: 'Jodhpur Couture Week',
    eventType: 'Fashion Show',
    projectType: 'Movie',
    productionHouse: 'Rajasthani Productions',
    roles: ['Fashion Model', 'Host', 'Crew Member'],
    rolesDescription: 'Regional fashion week seeking models and production crew for televised coverage.',
    description: 'Three days of haute couture and emerging Rajasthani designers.',
    eligibilityCriteria: 'Must be available for full coverage week. Age 18-40.',
    applicationFee: 750,
    deadline: '2026-11-15',
    eventDate: '2026-12-20',
    location: 'Jodhpur, Rajasthan',
    imageUrl: eventImages[2],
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
    imageUrl: eventImages[3],
    status: 'active',
    visible: true,
    order: 0,
  });
  console.log('Created 4 events');

  console.log('\nCreating settings...');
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
  console.log('Settings created');

  console.log('\nCreating subscription plans...');
  await SubscriptionPlan.create([
    { name: 'Free', priceMonthly: 0, maxEntries: 1, features: ['1 Portfolio Item', 'Apply to 3 Casting Calls / mo', 'Basic Profile'] },
    { name: 'Pro', priceMonthly: 3499, maxEntries: 10, features: ['10 Portfolio Items', 'Unlimited Casting Calls', 'Priority Support', 'Verified Badge'] },
    { name: 'Elite', priceMonthly: 7999, maxEntries: 200, features: ['Unlimited entries', 'Priority featuring', 'Dedicated support'] }
  ]);
  console.log('Plans created');

  console.log('\nWipe complete! All data seeded with new branding.');
  console.log('Admin login: admin@rajasthaniacinema.org / password123');
  process.exit(0);
}

wipeAll().catch(e => {
  console.error('Error:', e);
  process.exit(1);
});
