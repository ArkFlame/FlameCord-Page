import type { APIRoute } from 'astro';
import { FLAT_DOCS } from '@/data/docs-nav';
import { COMMANDS } from '@/data/commands';
import { PERMISSIONS } from '@/data/permissions';
import { FAQS } from '@/data/faq';
import { BLOG_POSTS } from '@/data/blog';
import { getConfigOptions, type ConfigFileKey } from '@/data/config-docs';

export const GET: APIRoute = () => {
  const entries: Array<{
    title: string;
    category: string;
    description: string;
    url: string;
    keywords?: string;
  }> = [];

  for (const doc of FLAT_DOCS) {
    entries.push({
      title: doc.title,
      category: 'Docs',
      description: doc.description,
      url: doc.href,
    });
  }

  const configFiles: Array<{ file: ConfigFileKey; url: string }> = [
    { file: 'config.yml', url: '/docs/configuration/config-yml' },
    { file: 'flamecord.yml', url: '/docs/configuration/flamecord-yml' },
    { file: 'waterfall.yml', url: '/docs/configuration/waterfall-yml' },
    { file: 'modules.yml', url: '/docs/configuration/modules-yml' },
    { file: 'messages.yml', url: '/docs/configuration/messages-yml' },
  ];

  for (const { file, url } of configFiles) {
    for (const opt of getConfigOptions(file)) {
      if (!opt.key) continue;
      entries.push({
        title: `${file}: ${opt.key}`,
        category: 'Config',
        description: opt.description,
        url,
        keywords: `${opt.type} ${String(opt.defaultValue)}`,
      });
    }
  }

  for (const cmd of COMMANDS) {
    entries.push({
      title: `/${cmd.name}`,
      category: 'Command',
      description: cmd.description,
      url: '/docs/commands',
      keywords: `${cmd.aliases.join(' ')} ${cmd.permission || ''}`,
    });
  }

  for (const perm of PERMISSIONS) {
    entries.push({
      title: perm.node,
      category: 'Permission',
      description: perm.description,
      url: '/docs/permissions',
    });
  }

  for (const faq of FAQS) {
    entries.push({
      title: faq.question,
      category: 'FAQ',
      description: faq.answer,
      url: '/faq',
      keywords: faq.category,
    });
  }

  for (const post of BLOG_POSTS) {
    entries.push({
      title: post.title,
      category: 'Blog',
      description: post.description,
      url: `/blog/${post.slug}`,
      keywords: post.category,
    });
  }

  return new Response(JSON.stringify(entries), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
