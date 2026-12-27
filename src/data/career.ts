import {profile} from './profile';

type Role = {
  field: 'Software' | 'Esports';
  company: string;
  role: string;
  period: string;
  contract: 'Full-time' | 'Contract';
  highlight: string;
  details: string;
};

export const career: Role[] = [
  {
    company: profile.company,
    role: profile.role,
    field: 'Software',
    period: '2024 – Present',
    contract: 'Full-time',
    highlight: 'Fixed responsive layouts across platforms and integrated CAPTCHA to prevent spam.',
    details:
      'My work spans web and mobile applications. I check how layouts behave on different screens and help protect forms from automated submissions.',
  },
  {
    company: 'O Best Solutions Management Sdn Bhd',
    role: 'Senior Software Developer',
    field: 'Software',
    period: '2019 – 2024',
    contract: 'Full-time',
    highlight: 'Took over a production system when the company was founded.',
    details:
      'I took responsibility for the handover from the previous team at this e-commerce and management software company. I handled on-call incidents, resolved production issues and patched security vulnerabilities.',
  },
  {
    company: 'Financial Link Sdn Bhd',
    role: 'Application Developer',
    field: 'Software',
    period: '2018 – 2019',
    contract: 'Full-time',
    highlight: 'Maintained and extended agency systems for insurance companies.',
    details:
      'I worked with clients to understand their business requirements, translated those needs into changes to the applications and troubleshot issues with their teams.',
  },
  {
    company: 'Tamago',
    role: 'Professional Esports Player',
    field: 'Esports',
    period: '2018',
    contract: 'Contract',
    highlight: 'Represented Southeast Asia in Arena of Valor, including in Los Angeles.',
    details:
      'I was the only Malaysian on a Singapore-based team. We coordinated strategy and made decisions together under tournament pressure.',
  },
  {
    company: 'Garena',
    role: 'Professional Esports Player',
    field: 'Esports',
    period: '2013 – 2014',
    contract: 'Full-time',
    highlight: 'Represented Malaysia in League of Legends.',
    details:
      'I competed in local and international tournaments. Preparing for matches meant analysing performance and managing my practice time.',
  },
];

export const education = [
  {
    period: '2016 – 2018',
    degree: 'Bachelor of Science, Campbell University, USA',
    major: 'Software Systems Development',
    cgpa: '3.5937',
  },
  {
    period: '2016 – 2018',
    degree: 'Bachelor of Information Technology (Honours)',
    major: 'Software Systems Development',
    cgpa: '3.6678',
  },
  {period: '2014 – 2016', degree: 'Diploma in Science', major: 'Information Systems Engineering', cgpa: '3.5869'},
] as const;

export const skills = [
  {
    group: 'Frontend',
    items: [
      'HTML5',
      'CSS3',
      'JavaScript (ES6+)',
      'TypeScript',
      'Vue.js',
      'React',
      'Next.js',
      'Tailwind CSS',
      'Three.js',
      'GSAP',
      'AngularJS',
    ],
    context: 'Vue.js in the Finance Calculator',
    link: 'calculator',
  },
  {
    group: 'Backend',
    items: ['C#', 'ASP.NET', 'Java', 'Node.js'],
    context: 'Application development at Financial Link',
    link: 'role-2',
  },
  {
    group: 'Data',
    items: ['SQL', 'Microsoft SQL Server', 'MongoDB', 'Redis', 'XML', 'SheetJS', 'IndexedDB'],
    context: 'Spreadsheet data in the transfer tool',
    link: 'transfers',
  },
  {
    group: 'Platforms',
    items: ['TRON', 'TronWeb', 'Samsung Tizen', 'Vercel'],
    context: 'The Samsung TV app in GouziTV',
    link: 'gouzi-tv',
  },
] as const;
