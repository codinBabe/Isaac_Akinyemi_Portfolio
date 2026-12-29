import { SITE } from './seo';

export const personSchema = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: SITE.name,
  jobTitle: SITE.role,
  description: SITE.description,
  url: `${SITE.url}/`,
  sameAs: [
    'https://www.linkedin.com/in/isaac-akinyemi',
    'https://twitter.com/dareytemy',
    'https://dareytemy.medium.com/',
    'https://dareytemy.substack.com/',
  ],
} as const;

export const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: SITE.name,
  url: `${SITE.url}/`,
  description: SITE.description,
} as const;

export function creativeWorkSchema(input: {
  name: string;
  description: string;
  path: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: input.name,
    description: input.description,
    url: `${SITE.url}${input.path}`,
    author: { '@type': 'Person', name: SITE.name },
  };
}
