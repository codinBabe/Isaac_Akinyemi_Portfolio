export const SITE = {
  name: 'Isaac AKINYEMI',
  role: 'Digital Product (UX) Designer',
  title: 'Isaac AKINYEMI | Digital Product (UX) Designer',
  description:
    'Isaac AKINYEMI is a Digital Product (UX) Designer based in Lagos, Nigeria. He is passionate about creating digital products that are user-friendly and accessible.',
  url: 'https://isaac-akinyemi-portfolio.vercel.app',
  ogImage: '/og/default.png',
};

export interface SEO {
  title: string;
  description: string;
  ogType?: 'website' | 'article' | 'profile';
  ogImage?: string;
  noindex?: boolean;
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
}
