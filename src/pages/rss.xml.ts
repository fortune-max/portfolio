import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import type { APIContext } from 'astro';
import { sortByDateDesc, visiblePosts, hideDrafts } from '../lib/posts';

export async function GET(context: APIContext) {
  const posts = sortByDateDesc(visiblePosts(await getCollection('blog'), hideDrafts({ PROD: import.meta.env.PROD, VERCEL_ENV: process.env.VERCEL_ENV })));
  return rss({
    title: 'Fortune Max-Eguakun',
    description: 'Notes on rewrites, LLM tooling, compilers and the occasional hack.',
    site: context.site!,
    items: posts.map((p) => ({ title: p.data.title, description: p.data.description, pubDate: p.data.pubDate, link: `/blog/${p.id}` })),
  });
}
