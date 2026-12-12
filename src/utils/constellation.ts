import type { CollectionEntry } from 'astro:content';

const DAY_MS = 1000 * 60 * 60 * 24;

export type StarStageId = 'gold' | 'blue' | 'red' | 'dwarf';

export function getStarStage(pubDate: Date) {
  const ageDays = Math.max(0, Math.floor((Date.now() - pubDate.valueOf()) / DAY_MS));

  if (ageDays <= 30) return { id: 'gold' as const, label: 'Núcleo dorado · Reciente', ageDays };
  if (ageDays <= 120) return { id: 'blue' as const, label: 'Estrella azul · Media', ageDays };
  if (ageDays <= 365) return { id: 'red' as const, label: 'Gigante roja · Veterana', ageDays };
  return { id: 'dwarf' as const, label: 'Enana blanca · Archivo', ageDays };
}

export function buildConstellation(posts: CollectionEntry<'blog'>[]) {
  const nodes = posts.map((post, i) => {
    const angle = i * 2.39996;
    const radius = Math.min(35, 13 + i * 7);
    const stage = getStarStage(post.data.pubDate);
    const tags = (post.data.tags ?? []).map((t) => t.toLowerCase().trim());

    return {
      id: post.id,
      href: `/blog/${post.id}/`,
      title: post.data.title,
      description: post.data.description,
      tags,
      dateFormatted: post.data.pubDate.toLocaleDateString('es-MX', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }),
      stage,
      x: +(50 + Math.cos(angle) * radius).toFixed(2),
      y: +(45 + Math.sin(angle) * (radius * 0.76)).toFixed(2),
      delay: `${(i % 5) * -1.2}s`,
    };
  });

  const edges: Array<{ from: string; to: string; x1: number; y1: number; x2: number; y2: number }> = [];
  const connectedIds = new Set<string>();

  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      if (nodes[i].tags.some((t) => nodes[j].tags.includes(t))) {
        edges.push({
          from: nodes[i].id,
          to: nodes[j].id,
          x1: nodes[i].x,
          y1: nodes[i].y,
          x2: nodes[j].x,
          y2: nodes[j].y,
        });
        connectedIds.add(nodes[i].id);
        connectedIds.add(nodes[j].id);
      }
    }
  }

  for (let i = 0; i < nodes.length - 1; i++) {
    if (!connectedIds.has(nodes[i].id)) {
      edges.push({
        from: nodes[i].id,
        to: nodes[i + 1].id,
        x1: nodes[i].x,
        y1: nodes[i].y,
        x2: nodes[i + 1].x,
        y2: nodes[i + 1].y,
      });
    }
  }

  return { nodes, edges };
}
export function formatDate(date: Date) {
  return date.toLocaleDateString('es-MX', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}