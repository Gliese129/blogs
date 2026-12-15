import { getCollection, type CollectionEntry } from 'astro:content';
import { langs, type Lang } from '../i18n';

export interface Post {
  category: string;
  slug: string;
  /** Path below the language prefix: web/some-post */
  path: string;
  /** The languages this post has been written in. */
  versions: Partial<Record<Lang, CollectionEntry<'posts'>>>;
}

/** The post in `lang`, or in the first language it exists in. */
export function inLang(post: Post, lang: Lang) {
  const found = [lang, ...langs].find((l) => post.versions[l])!;
  return { lang: found, entry: post.versions[found]! };
}

/** Every post once, newest first, with its language versions. */
export async function allPosts(): Promise<Post[]> {
  const posts = new Map<string, Post>();
  for (const entry of await getCollection('posts')) {
    const [category, slug, lang] = entry.id.split('/');
    const path = `${category}/${slug}`;
    const post = posts.get(path) ?? { category, slug, path, versions: {} };
    post.versions[lang as Lang] = entry;
    posts.set(path, post);
  }
  const date = (post: Post) => inLang(post, 'zh').entry.data.date.getTime();
  return [...posts.values()].sort((a, b) => date(b) - date(a));
}
