import {profile} from '../data/profile';

const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const site = new URL(process.env.SITE_URL || (vercel ? 'https://' + vercel : 'http://localhost:3000'));
export const title = `${profile.nickname} (${profile.name}) — ${profile.role}`;
export const description = `${profile.role} in ${profile.basedIn}. Explore Wilson’s web and mobile work, personal finance tools, and journey from professional esports to software.`;

export const person = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: profile.name,
  alternateName: profile.nickname,
  jobTitle: profile.role,
  url: site.href,
  image: new URL('/assets/portrait-day.webp', site).href,
  sameAs: [profile.github, profile.linkedin],
  worksFor: {'@type': 'Organization', name: profile.company},
  alumniOf: {'@type': 'CollegeOrUniversity', name: profile.school},
  knowsLanguage: profile.languages,
};
