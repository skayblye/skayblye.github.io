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

export function formatDate(date: Date) {
  return date.toLocaleDateString('es-MX', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

interface BoxBounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  padX: number;
  padY: number;
}

// Separa los nodos para que sus etiquetas nunca se encimen y aprovechen todo el lienzo
function relaxLayout(
  initial: Array<{ x: number; y: number }>,
  bounds: BoxBounds,
  iterations = 90
) {
  const pts = initial.map((p) => ({ ...p }));

  for (let step = 0; step < iterations; step++) {
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const dx = pts[j].x - pts[i].x;
        const dy = pts[j].y - pts[i].y;

        const overlapX = bounds.padX - Math.abs(dx);
        const overlapY = bounds.padY - Math.abs(dy);

        // Si las cajas de ambos nodos se traslapan en X e Y, los empujamos en direcciones opuestas
        if (overlapX > 0 && overlapY > 0) {
          const pushX = (dx >= 0 ? 1 : -1) * overlapX * 0.28;
          const pushY = (dy >= 0 ? 1 : -1) * overlapY * 0.28;

          pts[i].x -= pushX;
          pts[j].x += pushX;
          pts[i].y -= pushY;
          pts[j].y += pushY;
        }
      }

      // Mantener siempre dentro de los márgenes seguros de la pantalla
      pts[i].x = Math.max(bounds.minX, Math.min(bounds.maxX, pts[i].x));
      pts[i].y = Math.max(bounds.minY, Math.min(bounds.maxY, pts[i].y));
    }
  }

  return pts.map((p) => ({ x: +p.x.toFixed(2), y: +p.y.toFixed(2) }));
}

export function buildConstellation(posts: CollectionEntry<'blog'>[]) {
  const total = Math.max(posts.length, 1);

  // Semillas iniciales repartidas en cuadrícula orgánica (en vez de amontonar en el centro)
  const desktopSeeds = posts.map((_, i) => {
    const cols = Math.ceil(Math.sqrt(total * 1.6));
    const rows = Math.ceil(total / cols);
    const col = i % cols;
    const row = Math.floor(i / cols);
    const jitterX = Math.sin(i * 3.1) * 4.5;
    const jitterY = Math.cos(i * 2.3) * 4.5;

    return {
      x: 10 + ((col + 0.5) / cols) * 80 + jitterX,
      y: 16 + ((row + 0.5) / rows) * 66 + jitterY,
    };
  });

  const mobileSeeds = posts.map((_, i) => {
    const cols = 2;
    const rows = Math.ceil(total / cols);
    const col = i % cols;
    const row = Math.floor(i / cols);
    const jitterX = Math.sin(i * 2.7) * 7;
    const jitterY = Math.cos(i * 1.9) * 2.5;

    return {
      x: 24 + col * 52 + jitterX,
      y: 18 + ((row + 0.5) / rows) * 63 + jitterY,
    };
  });

  // 1. Relajación panorámica para escritorio (cajas de 16% ancho x 12% alto)
  const desktopPts = relaxLayout(desktopSeeds, {
    minX: 8,
    maxX: 92,
    minY: 15,
    maxY: 81,
    padX: 16,
    padY: 12,
  });

  // 2. Relajación vertical para móviles (cajas de 38% ancho x 10.5% alto)
  const mobilePts = relaxLayout(mobileSeeds, {
    minX: 19,
    maxX: 81,
    minY: 17,
    maxY: 81,
    padX: 38,
    padY: 10.5,
  });

  const nodes = posts.map((post, i) => {
    const stage = getStarStage(post.data.pubDate);
    const tags = (post.data.tags ?? []).map((t) => t.toLowerCase().trim());

    const baseZ = {
      gold: 110,
      blue: 10,
      red: -130,
      dwarf: -260,
    }[stage.id];

    const jitterZ = Math.round(Math.sin(i * 2.9) * 65);
    const z = Math.max(-340, Math.min(160, baseZ + jitterZ));
    // Factor normalizado (0.35 al fondo -> 1.55 al frente) para paralaje y escala
    const depth = +((z + 420) / 380).toFixed(2);

    return {
      id: post.id,
      href: `/blog/${post.id}/`,
      title: post.data.title,
      description: post.data.description,
      tags,
      dateFormatted: formatDate(post.data.pubDate),
      stage,
      z,
      depth,
      dx: desktopPts[i].x,
      dy: desktopPts[i].y,
      mx: mobilePts[i].x,
      my: mobilePts[i].y,
      delay: `${(i % 5) * -1.2}s`,
    };
  });

  const edges: Array<{
    from: string;
    to: string;
    dx1: number;
    dy1: number;
    dx2: number;
    dy2: number;
    mx1: number;
    my1: number;
    mx2: number;
    my2: number;
  }> = [];
  const connectedIds = new Set<string>();

  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      if (nodes[i].tags.some((t) => nodes[j].tags.includes(t))) {
        edges.push({
          from: nodes[i].id,
          to: nodes[j].id,
          dx1: nodes[i].dx,
          dy1: nodes[i].dy,
          dx2: nodes[j].dx,
          dy2: nodes[j].dy,
          mx1: nodes[i].mx,
          my1: nodes[i].my,
          mx2: nodes[j].mx,
          my2: nodes[j].my,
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
        dx1: nodes[i].dx,
        dy1: nodes[i].dy,
        dx2: nodes[i + 1].dx,
        dy2: nodes[i + 1].dy,
        mx1: nodes[i].mx,
        my1: nodes[i].my,
        mx2: nodes[i + 1].mx,
        my2: nodes[i + 1].my,
      });
    }
  }

  return { nodes, edges };

  
}