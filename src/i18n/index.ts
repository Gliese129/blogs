import zh from './zh';
import ja from './ja';
import en from './en';

export type Dict = typeof zh;
export type Lang = 'zh' | 'ja' | 'en';

// Chinese is served at the root; the others under /ja/ and /en/.
export const defaultLang: Lang = 'zh';
export const langs: Lang[] = ['zh', 'ja', 'en'];

const dicts: Record<Lang, Dict> = { zh, ja, en };
const base = import.meta.env.BASE_URL.replace(/\/$/, '');

export const t = (lang: Lang): Dict => dicts[lang];

export const langFromParam = (param: string | undefined): Lang =>
  param === 'ja' || param === 'en' ? param : defaultLang;

export const langParam = (lang: Lang) => (lang === defaultLang ? undefined : lang);

/** Path for `page` ('', 'web' or 'web/some-post') in `lang`, with a trailing slash. */
export const localePath = (lang: Lang, page = '') =>
  `${base}${lang === defaultLang ? '' : `/${lang}`}/${page ? `${page}/` : ''}`;

/** The language of the page being rendered, for components used inside posts. */
export const currentLang = (pathname: string) => langFromParam(pathname.slice(base.length).split('/')[1]);
