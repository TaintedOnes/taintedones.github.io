export const profile = {
  name: 'Chin Wei Song',
  nickname: 'Wilson',
  role: 'Senior Software Developer',
  company: 'Softcode Solutions Sdn Bhd',
  basedIn: 'Kuala Lumpur, Malaysia',
  home: 'Selangor, Malaysia',
  timezone: 'Asia/Kuala_Lumpur',
  school: 'Tunku Abdul Rahman University College',
  languages: ['Mandarin', 'English', 'Malay', 'Cantonese'],
  email: 'wilson1994120@hotmail.com',
  phone: '+60 17-987 5635',
  github: 'https://github.com/TaintedOnes',
  linkedin: 'https://www.linkedin.com/in/weisongchin/',
  resume: '/assets/Resume.pdf',
  intro: 'I build web and mobile apps at Softcode Solutions. On the side, I make tools for personal finance.',
  about: [
    'Before I wrote software professionally, I represented Malaysia in League of Legends. In 2018 I went to Los Angeles with a Singapore-based Arena of Valor team. That same year, I started building software for the insurance industry.',
    'These days I work in Kuala Lumpur and call Selangor home. I like turning questions about money into small tools. How much interest would an extra mortgage payment save? What would it cost to extend a lease? Outside work, I love travelling and talking about cryptocurrency, property and long-term investing.',
  ],
} as const;

export const phoneNumber = profile.phone.replace(/[^+0-9]/g, '');
export const whatsapp = 'https://wa.me/' + phoneNumber.slice(1);

// Retain bookmarks from the original site.
export const navigation = [
  {id: 'hero', label: 'Home'},
  {id: 'about', label: 'About'},
  {id: 'resume', label: 'Experience'},
  {id: 'portfolio', label: 'Projects'},
  {id: 'skills', label: 'Skills'},
  {id: 'contact', label: 'Contact'},
] as const;
