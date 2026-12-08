import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { User, Profile, Portfolio, CastingCall, SubscriptionPlan, Settings, Event, Gallery, Testimonial } from './models/index.js';

// ─── Live MongoDB URI ───
const MONGO_URI = 'mongodb+srv://manch24com_db_user:v0XWiWz5ctdYk0QN@cluster0.igsiwha.mongodb.net/?appName=Cluster0';

// ─── Local upload image paths (served at /api/uploads/<filename>) ───
const IMAGES = {
  // TRCA official logo (half-dome with camel, film reels, TRCA)
  trcaLogo: '/api/uploads/1786343004312_b46ad730-b504-4b84-93ef-896935eef62c.jpg',
  trcaLogoPng: '/api/uploads/1786346399958_259bbace-31d9-42d4-b56d-7990038045b6.png',
  // Cinema event photo (audience in red seats)
  eventPhoto: '/api/uploads/1787055744068_b2399e8676e471b3bdcdeca964c36ad5.jpeg',
  // Additional logo variants
  logoAlt1: '/api/uploads/1786346764298_81125f4a-e4a7-4f74-8883-a9de922b1d93.jpg',
  logoAlt2: '/api/uploads/1786346767953_b9813ce3-752e-4043-a3ef-d33ac7da8245.png',
  // M cinema logo
  mLogo: '/api/uploads/1786099054743_152fb077-afa1-4320-9223-1c0fa3571ac4.png',
};

// ─── Rajasthani names ───
const talentNames = [
  'Mahendra Singh Rathore', 'Kavita Sharma', 'Ravi Meena', 'Sunita Joshi',
  'Dinesh Choudhary', 'Priya Rajpurohit', 'Vikram Shekhawat', 'Anjali Kumari',
  'Bhanwar Lal', 'Neha Kanwar'
];

const talentEmails = [
  'mahendra@trca.in', 'kavita@trca.in', 'ravi@trca.in', 'sunita@trca.in',
  'dinesh@trca.in', 'priya@trca.in', 'vikram@trca.in', 'anjali@trca.in',
  'bhanwar@trca.in', 'neha@trca.in'
];

const categories = ['Actor', 'Director', 'Cinematographer', 'Editor', 'Music Video Artist', 'Writer', 'Producer'];

const locations = [
  'Jaipur, Rajasthan', 'Udaipur, Rajasthan', 'Jodhpur, Rajasthan',
  'Jaisalmer, Rajasthan', 'Bikaner, Rajasthan', 'Ajmer, Rajasthan',
  'Kota, Rajasthan', 'Mount Abu, Rajasthan', 'Pushkar, Rajasthan',
  'Chittorgarh, Rajasthan'
];

const productionHouses = [
  'Rajasthani Studios', 'Padharo Films', 'Desert Rose Productions',
  'Marwari Entertainment', 'Pink City Films', 'Thar Cinema',
  'Mewar Productions', 'Shekhawati Films', 'Aravali Studios', 'Rajputana Pictures'
];

const projectTitles = [
  'Jaipur Nights', 'Desert Dreams', 'Padharo Mhare Desh', 'Mewar Ki Rani',
  'Thar Ka Safar', 'Pink City Blues', 'Rajputana', 'Ghoomar',
  'Kesariya Balam', 'Rang Rajasthan'
];

const profileImages = [
  'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1524504388940-b1c17226555e?w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=800&auto=format&fit=crop'
];

const portfolioImages = [
  'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=900&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=900&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1440404653325-ab127d49abc1?w=900&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=900&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1598899134739-24c46f58b8c0?w=900&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=900&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1574267432553-4b4628081c31?w=900&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1485846234645-a62644f84728?w=900&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1522869635100-9f4c5e86aa37?w=900&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=900&auto=format&fit=crop'
];

const castingImages = [
  IMAGES.eventPhoto,
  'https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=1200&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=1200&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1485846234645-a62644f84728?w=1200&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=1200&auto=format&fit=crop',
];

const projectTypes = ['Movie', 'TVSeries', 'MusicVideo', 'ShortDrama'];

// ═══════════════════════════════════════════════
//  SEED FUNCTIONS
// ═══════════════════════════════════════════════

async function seedUsers() {
  console.log('🌱 Seeding users...');
  await User.deleteMany({});

  const users = [];
  // Admin
  users.push(await User.create({
    email: 'admin@rajasthaniacinema.org',
    fullName: 'RCA Admin',
    role: 'admin',
    accountStatus: 'active',
    password: bcrypt.hashSync('password123', 10)
  }));

  // Talent users
  for (let i = 0; i < 10; i++) {
    users.push(await User.create({
      email: talentEmails[i],
      fullName: talentNames[i],
      role: 'talent',
      accountStatus: i < 6 ? 'active' : 'pending',
      password: bcrypt.hashSync('password123', 10)
    }));
  }
  console.log(`✅ Created ${users.length} users (1 admin + 10 talent)`);
  return users;
}

async function seedProfiles(users) {
  console.log('🌱 Seeding profiles...');
  await Profile.deleteMany({});

  const profiles = [];
  // Skip index 0 (admin)
  for (let i = 1; i <= 10; i++) {
    const idx = i - 1;
    const profile = await Profile.create({
      userId: users[i]._id,
      displayName: talentNames[idx],
      stageName: talentNames[idx].split(' ')[0],
      photoUrl: profileImages[idx],
      categories: [categories[idx % categories.length], categories[(idx + 2) % categories.length]],
      yearsOfExperience: Math.floor(Math.random() * 20) + 1,
      location: locations[idx],
      bio: `Professional ${categories[idx % categories.length]} based in ${locations[idx]}. Active in Rajasthani cinema with experience in feature films, music videos, and television series.`,
      skills: ['Drama', 'Comedy', 'Action', 'Dance', 'Voice Acting', 'Directing'].slice(0, Math.floor(Math.random() * 4) + 2),
      languages: ['Hindi', 'Rajasthani', 'English', 'Marwari'].slice(0, Math.floor(Math.random() * 3) + 2),
      status: idx < 6 ? 'approved' : 'pending',
      isFeatured: idx < 5,
    });
    profiles.push(profile);
  }
  console.log(`✅ Created ${profiles.length} profiles`);
  return profiles;
}

async function seedCastingCalls() {
  console.log('🌱 Seeding casting calls...');
  await CastingCall.deleteMany({});

  const castingData = [
    {
      projectTitle: 'Padharo Mhare Desh',
      projectType: 'Movie',
      productionHouse: 'Rajasthani Studios',
      roles: ['Lead Actor', 'Supporting Actress'],
      rolesDescription: 'Feature film celebrating Rajasthani culture and hospitality. Seeking lead actors with strong Hindi/Rajasthani language skills.',
      eligibilityCriteria: 'Age 22-40, fluent in Rajasthani, acting experience preferred.',
      applicationFee: 500,
    },
    {
      projectTitle: 'Kesariya Balam',
      projectType: 'MusicVideo',
      productionHouse: 'Desert Rose Productions',
      roles: ['Lead Performer', 'Background Dancer'],
      rolesDescription: 'A vibrant Rajasthani folk music video. Dancers and performers with Ghoomar/Kalbeliya experience preferred.',
      eligibilityCriteria: 'Age 18-30, dance experience required.',
      applicationFee: 0,
    },
    {
      projectTitle: 'Mewar Ki Rani',
      projectType: 'TVSeries',
      productionHouse: 'Mewar Productions',
      roles: ['Queen Padmavati (Lead)', 'Alauddin Khilji', 'Rawal Ratan Singh'],
      rolesDescription: 'Historical drama series based on the legend of Padmavati. Grand production shooting in Udaipur and Chittorgarh.',
      eligibilityCriteria: 'Strong acting range, age 25-45. Historical drama experience preferred.',
      applicationFee: 750,
    },
    {
      projectTitle: 'Thar Ka Safar',
      projectType: 'ShortDrama',
      productionHouse: 'Thar Cinema',
      roles: ['Lead (Male)', 'Supporting (Female)'],
      rolesDescription: 'A poignant short film about a shepherd\'s journey across the Thar Desert. Shot in Jaisalmer.',
      eligibilityCriteria: 'Age 25-50, comfortable with outdoor shooting in desert conditions.',
      applicationFee: 200,
    },
    {
      projectTitle: 'Rang Rajasthan',
      projectType: 'Movie',
      productionHouse: 'Pink City Films',
      roles: ['Ensemble Cast', 'Supporting Roles'],
      rolesDescription: 'A multi-story anthology film showcasing life across different regions of Rajasthan.',
      eligibilityCriteria: 'Various age groups, must speak at least one Rajasthani dialect.',
      applicationFee: 300,
    },
  ];

  const castingCalls = [];
  for (let i = 0; i < castingData.length; i++) {
    const daysFromNow = Math.floor(Math.random() * 90) + 30;
    const deadline = new Date();
    deadline.setDate(deadline.getDate() + daysFromNow);

    castingCalls.push(await CastingCall.create({
      ...castingData[i],
      deadline: deadline.toISOString().slice(0, 10),
      imageUrl: castingImages[i],
      status: 'open'
    }));
  }
  console.log(`✅ Created ${castingCalls.length} casting calls`);
  return castingCalls;
}

async function seedPortfolio(profiles) {
  console.log('🌱 Seeding portfolio entries...');
  await Portfolio.deleteMany({});

  const portfolio = [];
  for (let i = 0; i < profiles.length; i++) {
    const entry = await Portfolio.create({
      profileId: profiles[i]._id,
      projectTitle: projectTitles[i],
      projectType: projectTypes[i % projectTypes.length],
      role: categories[i % categories.length],
      productionHouse: productionHouses[i],
      releaseYear: 2020 + (i % 6),
      platform: ['Theatrical', 'OTT', 'TV', 'YouTube', 'Film Festival'][i % 5],
      description: `Worked on ${projectTitles[i]} as ${categories[i % categories.length]} for ${productionHouses[i]}.`,
      imageUrl: portfolioImages[i],
    });
    portfolio.push(entry);
  }
  console.log(`✅ Created ${portfolio.length} portfolio entries`);
  return portfolio;
}

async function seedEvents() {
  console.log('🌱 Seeding events...');
  await Event.deleteMany({});

  const events = [
    {
      title: 'Rajasthani Film Festival 2027',
      eventType: 'Film Festival',
      projectType: 'Movie',
      productionHouse: 'The Rajasthan Cine Association',
      roles: ['Actor', 'Director', 'Cinematographer', 'Writer'],
      rolesDescription: 'Annual Rajasthani Film Festival celebrating the best in regional cinema. Open to all TRCA members and filmmakers.',
      description: 'The flagship event of The Rajasthan Cine Association — showcasing the best Rajasthani films, honoring outstanding talent, and connecting filmmakers with industry leaders.',
      eligibilityCriteria: 'TRCA members and registered filmmakers. Film submissions accepted until deadline.',
      applicationFee: 0,
      deadline: '2027-01-15',
      eventDate: '2027-02-14',
      location: 'Jaipur, Rajasthan',
      imageUrl: IMAGES.eventPhoto,
      status: 'active',
      visible: true,
      order: 0,
    },
    {
      title: 'TRCA Talent Showcase',
      eventType: 'Talent Show',
      projectType: 'TVSeries',
      productionHouse: 'The Rajasthan Cine Association',
      roles: ['Performer', 'Singer', 'Dancer', 'Actor'],
      rolesDescription: 'An open platform for Rajasthani artists to showcase their talent. Winners get featured on the TRCA platform and production opportunities.',
      description: 'A grand talent competition organized by TRCA to discover fresh faces and rising stars of Rajasthani entertainment industry.',
      eligibilityCriteria: 'Age 16+. Any performing discipline. Open to all Rajasthan residents.',
      applicationFee: 0,
      deadline: '2026-12-01',
      eventDate: '2027-01-10',
      location: 'Udaipur, Rajasthan',
      imageUrl: 'https://images.unsplash.com/photo-1519452635957-f6f5b9c6f9d4?auto=format&fit=crop&q=80&w=1200',
      status: 'active',
      visible: true,
      order: 1,
    },
    {
      title: 'Rajasthani Cine Awards 2027',
      eventType: 'Award Ceremony',
      projectType: 'Movie',
      productionHouse: 'The Rajasthan Cine Association',
      roles: ['Nominee', 'Presenter', 'Performer'],
      rolesDescription: 'The annual TRCA awards ceremony recognizing excellence in Rajasthani cinema across all categories.',
      description: 'The most prestigious award ceremony for Rajasthani cinema — celebrating the finest work in films, television, music videos, and short dramas.',
      eligibilityCriteria: 'Nominations through TRCA selection committee. Invitation only for presenters.',
      applicationFee: 0,
      deadline: '2027-02-01',
      eventDate: '2027-03-15',
      location: 'Jaipur, Rajasthan',
      imageUrl: 'https://images.unsplash.com/photo-1511765224389-37f0e75cf1eb?auto=format&fit=crop&q=80&w=1200',
      status: 'active',
      visible: true,
      order: 2,
    },
    {
      title: 'Desert Film Workshop',
      eventType: 'Workshop',
      projectType: 'ShortDrama',
      productionHouse: 'Thar Cinema & TRCA',
      roles: ['Participant', 'Crew Member'],
      rolesDescription: 'Hands-on filmmaking workshop in the Thar Desert. Learn desert cinematography, location scouting, and outdoor production techniques.',
      description: 'A unique 3-day filmmaking workshop held in the Thar Desert, co-organized by TRCA and Thar Cinema.',
      eligibilityCriteria: 'Open to aspiring filmmakers. Basic camera knowledge helpful but not required.',
      applicationFee: 500,
      deadline: '2026-11-15',
      eventDate: '2026-12-20',
      location: 'Jaisalmer, Rajasthan',
      imageUrl: 'https://images.unsplash.com/photo-1562157874507-a5f3b3a9de7c?auto=format&fit=crop&q=80&w=1200',
      status: 'active',
      visible: true,
      order: 3,
    },
  ];

  const created = [];
  for (const evt of events) {
    created.push(await Event.create(evt));
  }
  console.log(`✅ Created ${created.length} events`);
  return created;
}

async function seedPlans() {
  console.log('🌱 Seeding subscription plans...');
  await SubscriptionPlan.deleteMany({});

  const plans = await SubscriptionPlan.create([
    { name: 'Free', priceMonthly: 0, maxEntries: 1, features: ['1 Portfolio Item', 'Apply to 3 Casting Calls / mo', 'Basic Profile'] },
    { name: 'Pro', priceMonthly: 3499, maxEntries: 10, features: ['10 Portfolio Items', 'Unlimited Casting Calls', 'Priority Support', 'Verified Badge'] },
    { name: 'Elite', priceMonthly: 7999, maxEntries: 200, features: ['Unlimited entries', 'Priority featuring', 'Dedicated support', 'Featured on homepage'] }
  ]);
  console.log(`✅ Created ${plans.length} subscription plans`);
  return plans;
}

async function seedGallery() {
  console.log('🌱 Seeding gallery...');
  await Gallery.deleteMany({});

  const gallery = await Gallery.create([
    {
      title: 'TRCA Inauguration Ceremony',
      event: 'Foundation Day',
      description: 'The grand inauguration of The Rajasthan Cine Association — bringing together cinema professionals from across Rajasthan.',
      imageUrl: IMAGES.eventPhoto,
      year: '2025',
      order: 0
    },
    {
      title: 'TRCA Official Logo Reveal',
      event: 'Brand Launch',
      description: 'The official logo of The Rajasthan Cine Association — representing Rajasthani heritage and the spirit of cinema.',
      imageUrl: IMAGES.trcaLogo,
      year: '2025',
      order: 1
    }
  ]);
  console.log(`✅ Created ${gallery.length} gallery items`);
  return gallery;
}

async function seedTestimonials() {
  console.log('🌱 Seeding testimonials...');
  await Testimonial.deleteMany({});

  const testimonials = await Testimonial.create([
    {
      quote: 'The Rajasthan Cine Association has given Rajasthani artists a platform they truly deserve. It\'s transforming how our regional cinema connects with audiences.',
      authorName: 'Mahendra Singh Rathore',
      authorRole: 'Film Director, Jaipur',
      visible: true,
      order: 0
    },
    {
      quote: 'TRCA is bridging the gap between talent and opportunity in Rajasthan. Their casting platform is professional and easy to use.',
      authorName: 'Kavita Sharma',
      authorRole: 'Actress & Producer, Udaipur',
      visible: true,
      order: 1
    },
    {
      quote: 'As a cinematographer, finding the right projects was always difficult. TRCA made it simple — I\'ve connected with three productions in just two months.',
      authorName: 'Ravi Meena',
      authorRole: 'Cinematographer, Jodhpur',
      visible: true,
      order: 2
    }
  ]);
  console.log(`✅ Created ${testimonials.length} testimonials`);
  return testimonials;
}

async function seedSettings() {
  console.log('🌱 Seeding settings with TRCA branding...');
  await Settings.deleteMany({});

  const settings = await Settings.create({
    type: 'global',
    branding: {
      platformName: 'The Rajasthan Cine Association',
      tagline: 'आपणी बोली, आपणां लोग',
      logoUrl: IMAGES.trcaLogoPng,
      faviconUrl: IMAGES.trcaLogoPng,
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
      fromEmail: 'info@therajasthancineassociation.org',
      fromName: 'The Rajasthan Cine Association'
    },
    banners: {
      homepageHero: {
        title: 'Rajasthani Cinema Ka Naya Manch',
        subtitle: 'The Rajasthan Cine Association — Rajasthan\'s premier platform for cinema professionals. Build your talent portfolio, get discovered, and apply to casting calls.',
        imageUrl: IMAGES.eventPhoto,
        ctaText: 'Join TRCA',
        ctaLink: '/register'
      },
      castingBanners: [
        {
          id: 'casting_banner_1',
          title: 'Now Casting: Padharo Mhare Desh',
          subtitle: 'Feature film celebrating Rajasthani culture — Lead roles open',
          imageUrl: IMAGES.eventPhoto,
          ctaText: 'Apply Now',
          castingCallId: null,
          order: 0,
          visible: true
        },
        {
          id: 'casting_banner_2',
          title: 'TRCA Talent Showcase 2027',
          subtitle: 'Show your talent — Winners get featured on the TRCA platform',
          imageUrl: 'https://images.unsplash.com/photo-1519452635957-f6f5b9c6f9d4?auto=format&fit=crop&q=80&w=1200',
          ctaText: 'Register Now',
          castingCallId: null,
          order: 1,
          visible: true
        }
      ]
    },
    pages: {
      home: {
        hero: {
          visible: true,
          eyebrow: 'The Rajasthan Cine Association',
          title: 'Rajasthani Cinema Ka Naya Manch',
          subtitle: 'The premier casting and talent network for film, television, music videos and short drama productions across Rajasthan.',
          imageUrl: IMAGES.eventPhoto,
          ctaText: 'Browse Talent',
          ctaLink: '/talent',
          secondaryCtaText: 'View Events'
        },
        stats: {
          visible: true,
          stat1Value: '500+', stat1Label: 'Verified Artists',
          stat2Value: '50+', stat2Label: 'Active Castings',
          stat3Value: '100+', stat3Label: 'Productions',
          stat4Value: '100%', stat4Label: 'Curated'
        },
        featured: {
          visible: true,
          eyebrow: 'TRCA Verified',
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
          eyebrow: 'Upcoming',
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
          title: 'Ready to join The Rajasthan Cine Association?',
          subtitle: 'Join hundreds of verified Rajasthani entertainment professionals on TRCA. Build your portfolio, showcase your credits, and get discovered.',
          ctaText: 'Join as Talent',
          ctaLink: '/register',
          secondaryCtaText: 'Browse Talent'
        },
        howItWorks: {
          visible: true,
          eyebrow: 'Simple Process',
          title: 'How TRCA Works',
          step1Title: 'Register & Build Your ID',
          step1Desc: 'Sign up as a talent professional, fill out your profile, and build your structured portfolio of credits.',
          step2Title: 'Subscribe to Go Live',
          step2Desc: "Choose a plan that fits your career stage. Once active, TRCA's team reviews and can feature your profile.",
          step3Title: 'Get Discovered',
          step3Desc: 'Industry professionals browse featured talent and submit inquiries through TRCA — who mediates every introduction.',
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
          eyebrow: 'About TRCA',
          title: 'The Professional Home for Rajasthani Cinema.',
          subtitle: 'The Rajasthan Cine Association is the premier community and professional network for Rajasthani film, TV, and entertainment talent.',
          primaryCtaText: 'Browse Talent',
          secondaryCtaText: 'Join as Talent'
        },
        mission: {
          visible: true,
          title: 'Our Mission',
          body: 'The Rajasthan Cine Association (TRCA) was founded to give Rajasthani entertainment professionals a credible, structured home. We believe every actor, director, and creative deserves a professional identity — one that speaks to the industry before they even walk into an audition room. आपणी बोली, आपणां लोग — Our language, Our people.'
        },
        workTypes: {
          visible: true,
          eyebrow: 'Formats we cover',
          title: 'Explore by Format'
        },
        values: {
          visible: true,
          eyebrow: 'What we offer',
          title: 'The TRCA Advantage',
          val1Title: 'Structured Portfolios',
          val1Desc: 'List your credits — movies, TV, music videos, short dramas — as structured details, not video uploads. No hosting required.',
          val2Title: 'Admin-Mediated Introductions',
          val2Desc: "TRCA's team personally reviews every inquiry from industry. Your contact details are never publicly exposed — shared only at your discretion.",
          val3Title: 'Real Casting Opportunities',
          val3Desc: 'Browse open roles for productions posted directly through TRCA. Apply with your portfolio auto-attached.',
          val4Title: 'Curated Visibility',
          val4Desc: "TRCA's editorial team hand-picks which profiles appear publicly. Quality over quantity — industry knows every featured profile is vetted."
        }
      },
      contact: {
        hero: {
          visible: true,
          eyebrow: "We'd love to hear from you.",
          title: 'Contact TRCA',
          subtitle: "Whether you're an industry professional, journalist covering Rajasthani cinema, or a production house wanting to post casting calls — The Rajasthan Cine Association is here to help."
        },
        info: {
          visible: true,
          emailLabel: 'Email',
          email: 'info@therajasthancineassociation.org',
          locationLabel: 'Location',
          address: 'Jaipur, Rajasthan · India',
          phoneLabel: 'Phone',
          phone: '+91 98765 43210',
          noteText: 'Looking to reach a specific talent? Visit their profile page and click the "Contact / Inquire" button. TRCA mediates all introductions.'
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
          joinLabel: 'Join TRCA'
        }
      },
      footer: {
        ticker: {
          visible: true,
          text: 'Movies, TV Series, Music Videos, Short Dramas, Actors, Directors, Cinematographers, Editors, Writers, Producers, Rajasthani Talent, Casting Calls, TRCA Platform'
        },
        brand: {
          visible: true,
          subtitle: 'Professional home for Rajasthani entertainment talent — movies, TV, music videos, and short dramas. आपणी बोली, आपणां लोग'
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
  console.log('✅ Created settings with TRCA branding, banners & logo');
  return settings;
}

// ═══════════════════════════════════════════════
//  MAIN
// ═══════════════════════════════════════════════
async function seedAll() {
  try {
    console.log('🔗 Connecting to live MongoDB...');
    await mongoose.connect(MONGO_URI);
    console.log('📦 Connected to MongoDB Atlas!\n');

    const users = await seedUsers();
    const profiles = await seedProfiles(users);
    await seedCastingCalls();
    await seedPortfolio(profiles);
    await seedEvents();
    await seedPlans();
    await seedGallery();
    await seedTestimonials();
    await seedSettings();

    console.log('\n🎉 Live database seeded successfully!');
    console.log('\n📊 Summary:');
    console.log('  - 11 users (1 admin + 10 talent)');
    console.log('  - 10 talent profiles');
    console.log('  - 5 casting calls');
    console.log('  - 10 portfolio entries');
    console.log('  - 4 events');
    console.log('  - 3 subscription plans');
    console.log('  - 2 gallery items');
    console.log('  - 3 testimonials');
    console.log('  - 1 settings doc with TRCA branding, logo & banners');
    console.log('\n🔐 Admin credentials:');
    console.log('  Email: admin@rajasthaniacinema.org');
    console.log('  Password: password123');
    console.log('\n🖼️  Logo: TRCA logo set from local uploads');
    console.log('  Banners: Using TRCA event photo and local images');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding data:', error);
    process.exit(1);
  }
}

seedAll();
