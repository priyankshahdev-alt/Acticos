import { CmsModel } from '../models/cms.model.js';

const DEFAULT_TEAM = [
  {
    name: 'Priyank Shah',
    role: 'Co-Founder',
    department: 'Management',
    bio: 'Sets the firm’s direction, partnerships, and long-term vision across every practice.',
    photo: '/src/assets/Team Images/Priyank shah.jpeg',
    sortOrder: 1,
  },
  {
    name: 'Shon Fernandes',
    role: 'Developer',
    department: 'Development',
    bio: 'Builds fast, resilient product experiences across the modern web stack.',
    photo: '/src/assets/Team Images/Shon Fernandes.jpeg',
    sortOrder: 2,
  },
  {
    name: 'Aarti Desvariya',
    role: 'Creative Director',
    department: 'Creative',
    bio: 'Owns brand identity, art direction, and the editorial quality of every launch.',
    photo: '/src/assets/Team Images/Aarti Desvariya.jpeg',
    sortOrder: 3,
  },
  {
    name: 'Ankita Chauhan',
    role: 'Performance Marketing Lead',
    department: 'Marketing',
    bio: 'Runs paid acquisition, lifecycle funnels, and performance reporting that compounds.',
    photo: '/src/assets/Team Images/ankita chauhan.jpeg',
    sortOrder: 4,
  },
  {
    name: 'Ganesh Salkar',
    role: 'Managing Partner',
    department: 'Management',
    bio: 'Leads client governance and translates business goals into accountable delivery.',
    photo: '/src/assets/Team Images/Ganesh Salkar.jpeg',
    sortOrder: 5,
  },
  {
    name: 'Dhanashree Godke',
    role: 'Product Designer',
    department: 'Creative',
    bio: 'Shapes design systems into clear, accessible, high-conversion interfaces.',
    photo: '/src/assets/Team Images/Dhanashree Godke.jpeg',
    sortOrder: 6,
  },
  {
    name: 'Joseph Shetty',
    role: 'Full-Stack Developer',
    department: 'Development',
    bio: 'Connects front-end craft with dependable backend architecture and integrations.',
    photo: '/src/assets/Team Images/Joseph shetty.jpeg',
    sortOrder: 7,
  },
  {
    name: 'Hema Tiwari',
    role: 'People & Culture Lead',
    department: 'Management',
    bio: 'Builds the people systems, culture, and hiring engine behind the delivery pods.',
    photo: '/src/assets/Team Images/hema tiwari.jpeg',
    sortOrder: 8,
  },
  {
    name: 'Mahima Redkar',
    role: 'Brand Strategist',
    department: 'Marketing',
    bio: 'Turns positioning into campaigns, stories, and content that earn attention.',
    photo: '/src/assets/Team Images/mahima redkar.jpeg',
    sortOrder: 9,
  },
  {
    name: 'Pooja Pal',
    role: 'Client Success Manager',
    department: 'Management',
    bio: 'Keeps every engagement on track with clear communication and measurable outcomes.',
    photo: '/src/assets/Team Images/pooja pal.jpeg',
    sortOrder: 10,
  },
  {
    name: 'Priya Tiwari',
    role: 'Digital Growth Strategist',
    department: 'Digital',
    bio: 'Connects search, content, and digital touchpoints into one growth engine.',
    photo: '/src/assets/Team Images/priya tiwari.jpeg',
    sortOrder: 11,
  },
  {
    name: 'Vinay Pawar',
    role: 'Cloud & DevOps Engineer',
    department: 'Development',
    bio: 'Keeps production fast, observable, and secure across cloud infrastructure.',
    photo: '/src/assets/Team Images/Vinay Pawar.jpeg',
    sortOrder: 12,
  },
];

export async function seedDefaultsIfEmpty() {
  const existingTeam = await CmsModel.listTeam();
  if (existingTeam.length === 0) {
    for (const member of DEFAULT_TEAM) {
      await CmsModel.createTeamMember(member);
    }
    console.log(`[Seed] Seeded ${DEFAULT_TEAM.length} default team members.`);
  }
}
