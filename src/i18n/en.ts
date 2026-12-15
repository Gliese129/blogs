import type { Dict } from './index';

const en: Dict = {
  htmlLang: 'en',
  langName: 'English',
  siteName: 'Gliese129’s Blog',
  tagline: 'Problems I ran into while building things, and how I worked them out.',
  allPosts: 'All posts',
  categories: { web: 'Web' },
  minutes: (n) => `${n} min read`,
  toc: 'Contents',
  language: 'Language',
  skit: 'Skit',
  aside: 'Side story',
  expand: 'Show the conversation',
  collapse: 'Hide',
  copy: 'Copy',
  copied: 'Copied',
  copyFailed: 'Copy failed',
  chartData: 'Show the data',
  chartSampled: (n: number) => `One row in ${n}`,
  notFound: 'Page not found',
  backHome: 'Back to home',
  characters: { sig: 'Sigrika', dan: 'Denia' },
};
export default en;
