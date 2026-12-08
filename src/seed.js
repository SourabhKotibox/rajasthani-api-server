import mongoose from 'mongoose';
import { User, Profile, Portfolio, CastingCall, SubscriptionPlan, Settings } from './models/index.js';
import bcrypt from 'bcryptjs';

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/rajasthani_cinema_association';

const sampleNames = [
  'Amara Okello', 'James Mwangi', 'Zuri Achieng', 'David Kamau', 'Fatima Ali',
  'Kofi Mensah', 'Nia Johnson', 'Tariq Hassan', 'Layla Ahmed', 'Marcus Ochieng'
];

const sampleEmails = [
  'amara@example.com', 'james@example.com', 'zuri@example.com', 'david@example.com', 'fatima@example.com',
  'kofi@example.com', 'nia@example.com', 'tariq@example.com', 'layla@example.com', 'marcus@example.com'
];

const projectTypes = ['Movie', 'TVSeries', 'MusicVideo', 'ShortDrama'];
const categories = ['Actor', 'Director', 'Cinematographer', 'Editor', 'Music Video Artist', 'Writer', 'Producer'];

const productionHouses = [
  'Blue Horizon Studios', 'Savannah Films', 'EastStream Originals', 'Horizon Pictures',
  'Pulse Label', 'Wave Records', 'Indie Collective', 'Coastal Media', 'Jaipur Films', 'Udaipur Productions'
];

const projectTitles = [
  'Lake Victoria', 'Rhythm City Remix', 'Series Pilot: Kinship', 'Whispers at Dawn', 'Savannah Echoes',
  'Pulse Drop', 'Golden Horizon', 'Urban Dreams', 'Desert Rose', 'City Lights'
];

const roles = [
  ['Lead Actor', 'Supporting Actor'], ['Dancer', 'Featured Extra'], ['Series Regular', 'Guest Star'],
  ['Lead', 'Supporting'], ['Supporting Actress', 'Child Actor'], ['Lead Performer'],
  ['Protagonist', 'Antagonist'], ['Director', 'Producer'], ['Main Character', 'Supporting'],
  ['Voice Actor', 'Background Actor']
];

async function seedUsers() {
  console.log('🌱 Seeding users...');
  await User.deleteMany({});
  
  const users = [];
  for (let i = 0; i < 10; i++) {
    const user = await User.create({
      email: sampleEmails[i],
      fullName: sampleNames[i],
      role: i === 0 ? 'admin' : 'talent',
      accountStatus: i < 5 ? 'active' : 'pending',
      password: bcrypt.hashSync('password123', 10),
    });
    users.push(user);
  }
  console.log(`✅ Created ${users.length} users`);
  return users;
}

async function seedProfiles(users) {
  console.log('🌱 Seeding profiles...');
  await Profile.deleteMany({});
  
  const profiles = [];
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
    const profile = await Profile.create({
      userId: users[i]._id,
      displayName: sampleNames[i],
      stageName: sampleNames[i].split(' ')[0] + ' O.',
      photoUrl: imageUrls[i],
      categories: [categories[i % categories.length], categories[(i + 1) % categories.length]],
      yearsOfExperience: Math.floor(Math.random() * 15) + 1,
      location: ['Jaipur, Rajasthan', 'Udaipur, Rajasthan', 'Jodhpur, Rajasthan', 'Jaisalmer, Rajasthan', 'Mount Abu, Rajasthan'][i % 5],
      bio: `Professional ${categories[i % categories.length]} with ${Math.floor(Math.random() * 15) + 1} years of experience in the Rajasthani entertainment industry.`,
      skills: ['Drama', 'Comedy', 'Improvisation', 'Directing', 'Editing', 'Cinematography'].slice(0, Math.floor(Math.random() * 4) + 2),
      languages: ['English', 'Swahili', 'Luganda', 'Amharic'].slice(0, Math.floor(Math.random() * 3) + 1),
      status: i < 5 ? 'approved' : 'pending',
      isFeatured: i < 4,
    });
    profiles.push(profile);
  }
  console.log(`✅ Created ${profiles.length} profiles`);
  return profiles;
}

async function seedCastingCalls() {
  console.log('🌱 Seeding casting calls...');
  await CastingCall.deleteMany({});
  
  const castingCalls = [];
  const imageUrls = [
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
    
    const casting = await CastingCall.create({
      projectTitle: projectTitles[i],
      projectType: projectTypes[i % projectTypes.length],
      roles: roles[i % roles.length],
      rolesDescription: `Seeking talented performers for ${projectTitles[i]}. This is an exciting opportunity for experienced professionals.`,
      eligibilityCriteria: `Age 18-45, Rajasthan based, previous experience preferred.`,
      deadline: deadline.toISOString().slice(0, 10),
      productionHouse: productionHouses[i % productionHouses.length],
      applicationFee: [0, 200, 300, 500, 750][i % 5],
      status: 'open',
      imageUrl: imageUrls[i],
    });
    castingCalls.push(casting);
  }
  console.log(`✅ Created ${castingCalls.length} casting calls`);
  return castingCalls;
}

async function seedPortfolio(profiles) {
  console.log('🌱 Seeding portfolio entries...');
  await Portfolio.deleteMany({});
  
  const portfolio = [];
  const imageUrls = [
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
    const entry = await Portfolio.create({
      profileId: profiles[i]._id,
      projectTitle: projectTitles[i],
      projectType: projectTypes[i % projectTypes.length],
      role: categories[i % categories.length],
      productionHouse: productionHouses[i % productionHouses.length],
      releaseYear: 2020 + (i % 5),
      platform: ['Theatrical', 'OTT', 'TV', 'YouTube', 'Festival'][i % 5],
      description: `Worked on ${projectTitles[i]} as ${categories[i % categories.length]} for ${productionHouses[i % productionHouses.length]}.`,
      imageUrl: imageUrls[i],
    });
    portfolio.push(entry);
  }
  console.log(`✅ Created ${portfolio.length} portfolio entries`);
  return portfolio;
}

async function seedPlans() {
  console.log('🌱 Seeding subscription plans...');
  await SubscriptionPlan.deleteMany({});
  
  const plans = await SubscriptionPlan.create([
    {
      name: 'Starter',
      priceMonthly: 1500,
      maxEntries: 10,
      features: ['Up to 10 portfolio entries', 'Public profile', 'Casting applications']
    },
    {
      name: 'Pro',
      priceMonthly: 3500,
      maxEntries: 50,
      features: ['Up to 50 entries', 'Featured eligibility', 'Priority casting']
    },
    {
      name: 'Elite',
      priceMonthly: 7000,
      maxEntries: 200,
      features: ['Unlimited entries', 'Priority featuring', 'Dedicated support']
    }
  ]);
  console.log(`✅ Created ${plans.length} subscription plans`);
  return plans;
}

async function seedSettings() {
  console.log('🌱 Seeding settings...');
  await Settings.deleteMany({});
  
  const settings = await Settings.create({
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
    razorpay: {
      enabled: false,
      keyId: '',
      keySecret: ''
    },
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
    banners: {
      homepageHero: {
        title: 'Elevate Your Creative Career.',
        subtitle: 'Join Africa\'s most exclusive network of actors, models, and industry professionals.',
        imageUrl: 'https://images.unsplash.com/photo-1600880292203-757bb62b4baf?auto=format&fit=crop&q=80&w=2000',
        ctaText: 'Join the Network',
        ctaLink: '/register'
      },
      castingBanners: [
        {
          id: 'casting_banner_1',
          title: 'Featured: Lake Victoria',
          subtitle: 'Major motion picture seeking lead actors',
          imageUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200&auto=format&fit=crop',
          ctaText: 'Apply from here',
          castingCallId: null,
          order: 0,
          visible: true
        },
        {
          id: 'casting_banner_2',
          title: 'Featured: Rhythm City',
          subtitle: 'High-energy music video casting',
          imageUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=1200&auto=format&fit=crop',
          ctaText: 'Apply from here',
          castingCallId: null,
          order: 1,
          visible: true
        }
      ]
    }
  });
  console.log('✅ Created settings with branding and banners');
  return settings;
}

async function seedAll() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('📦 Connected to MongoDB');
    
    const users = await seedUsers();
    const profiles = await seedProfiles(users);
    await seedCastingCalls();
    await seedPortfolio(profiles);
    await seedPlans();
    await seedSettings();
    
    console.log('\n🎉 Seed data created successfully!');
    console.log('\n📊 Summary:');
    console.log('  - 10 users (1 admin, 9 talent)');
    console.log('  - 10 talent profiles');
    console.log('  - 10 casting calls');
    console.log('  - 10 portfolio entries');
    console.log('  - 3 subscription plans');
    console.log('  - 1 settings document with branding and banners');
    console.log('\n🔐 Admin credentials:');
    console.log('  Email: amara@example.com');
    console.log('  Password: password123');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding data:', error);
    process.exit(1);
  }
}

seedAll();
