 document.addEventListener('astro:page-load', () => {
    const stage = document.querySelector<HTMLElement>('.sky-stage');
    const nebula = document.querySelector<HTMLElement>('.nebula-universe');
    const linesToggle = document.getElementById('toggle-lines-btn');
    const nodeEls = Array.from(document.querySelectorAll<HTMLAnchorElement>('.star-node'));
    const desktopLines = Array.from(document.querySelectorAll<SVGLineElement>('.lines-desktop line'));
    const mobileLines = Array.from(document.querySelectorAll<SVGLineElement>('.lines-mobile line'));

      // inicio de previsualización de estrellas
      // ---------------
    const previewBox = document.getElementById('star-preview');
    const previewStage = document.getElementById('preview-stage');
    const previewDate = document.getElementById('preview-date');
    const previewTitle = document.getElementById('preview-title');
    const previewDesc = document.getElementById('preview-desc');
    const previewTags = document.getElementById('preview-tags');

    let hoverTimer: number | undefined;

    function showPreview(node: HTMLAnchorElement) {
      if (!previewBox || window.innerWidth <= 960) return;

      previewBox.dataset.stage = node.dataset.stage || 'blue';
      if (previewStage) previewStage.textContent = node.dataset.stageLabel || '';
      if (previewDate) previewDate.textContent = node.dataset.date || '';
      if (previewTitle) previewTitle.textContent = node.dataset.title || '';
      if (previewDesc) previewDesc.textContent = node.dataset.desc || '';

      if (previewTags) {
        previewTags.replaceChildren();
        const rawTags = (node.dataset.tags || '').split(',').filter(Boolean);
        for (const tag of rawTags) {
          const pill = document.createElement('span');
          pill.textContent = `#${tag}`;
          previewTags.appendChild(pill);
        }
      }

      previewBox.hidden = false;
      requestAnimationFrame(() => previewBox.classList.add('is-visible'));
    }

    function hidePreview() {
      window.clearTimeout(hoverTimer);
      if (!previewBox) return;
      previewBox.classList.remove('is-visible');
    }

    nodeEls.forEach((node) => {
      node.addEventListener('mouseenter', () => {
        window.clearTimeout(hoverTimer);
        hoverTimer = window.setTimeout(() => showPreview(node), 550);
      });

      node.addEventListener('mouseleave', hidePreview);
      node.addEventListener('blur', hidePreview);
    });
// fin de previsualización de estrellas
// ---------------
    if (!stage || !nodeEls.length) return;
    const stageEl = stage;

    // Interruptor opcional para mostrar/ocultar líneas de constelación
    linesToggle?.addEventListener('click', () => {
      const active = stage.classList.toggle('show-lines');
      linesToggle.classList.toggle('is-active', active);
      linesToggle.setAttribute('aria-pressed', String(active));
    });

    const allLines = [...desktopLines, ...mobileLines];
    nodeEls.forEach((node) => {
      node.addEventListener('mouseenter', () => {
        const id = node.dataset.id;
        allLines.forEach((line) => {
          line.classList.toggle('is-highlighted', line.dataset.from === id || line.dataset.to === id);
        });
      });
      node.addEventListener('mouseleave', () => {
        allLines.forEach((line) => line.classList.remove('is-highlighted'));
      });
    });

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const stars = nodeEls.map((el, idx) => ({
      el,
      id: el.dataset.id || '',
      z: parseFloat(el.dataset.z || '0'),
      depth: parseFloat(el.dataset.depth || '1'),
      dx: parseFloat(el.dataset.dx || '50'),
      dy: parseFloat(el.dataset.dy || '50'),
      mx: parseFloat(el.dataset.mx || '50'),
      my: parseFloat(el.dataset.my || '50'),
      // Velocidad y fase únicas para que cada mota flote libremente
      speedX: 0.35 + (idx % 4) * 0.12,
      speedY: 0.28 + (idx % 3) * 0.14,
      phase: idx * 1.73,
    }));

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let pointerActive = false;

    window.addEventListener('pointermove', (e) => {
      pointerActive = true;
      targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetY = (e.clientY / window.innerHeight - 0.5) * 2;
    });

    window.addEventListener('pointerleave', () => {
      pointerActive = false;
    });

    let rafId = 0;
    const startTime = performance.now();

    function animate(now: number) {
      if (!document.body.contains(stageEl)) {
        cancelAnimationFrame(rafId);
        return;
      }

      const t = (now - startTime) * 0.001;

      if (!pointerActive) {
        targetX = Math.sin(t * 0.25) * 0.4;
        targetY = Math.cos(t * 0.2) * 0.4;
      }

      currentX += (targetX - currentX) * 0.05;
      currentY += (targetY - currentY) * 0.05;

      const w = window.innerWidth;
      const h = window.innerHeight;
      const isMobile = w <= 720;
      const maxShift = isMobile ? 18 : 44;

      if (nebula) {
        nebula.style.setProperty('--px', `${(currentX * maxShift * 0.6).toFixed(2)}px`);
        nebula.style.setProperty('--py', `${(currentY * maxShift * 0.6).toFixed(2)}px`);
      }

      const liveCoords = new Map<string, { x: number; y: number }>();

      for (const s of stars) {
        // Deriva libre en 3 ejes (como motas suspendidas en el aire)
        const driftX = Math.sin(t * s.speedX + s.phase) * 9 * s.depth;
        const driftY = Math.cos(t * s.speedY + s.phase) * 11 * s.depth;
        const driftZ = Math.sin(t * 0.4 + s.phase) * 18;

        const tx = -currentX * maxShift * s.depth + driftX;
        const ty = -currentY * maxShift * s.depth + driftY;
        const tz = s.z + driftZ;

        s.el.style.setProperty('--tx', `${tx.toFixed(2)}px`);
        s.el.style.setProperty('--ty', `${ty.toFixed(2)}px`);
        s.el.style.setProperty('--tz', `${tz.toFixed(1)}px`);

        if (stageEl.classList.contains('show-lines')) {
          const baseX = isMobile ? s.mx : s.dx;
          const baseY = isMobile ? s.my : s.dy;
          liveCoords.set(s.id, {
            x: baseX + (tx / w) * 100,
            y: baseY + (ty / h) * 100,
          });
        }
      }

      if (stageEl.classList.contains('show-lines')) {
        const activeLines = isMobile ? mobileLines : desktopLines;
        for (const line of activeLines) {
          const p1 = liveCoords.get(line.dataset.from || '');
          const p2 = liveCoords.get(line.dataset.to || '');
          if (p1 && p2) {
            line.setAttribute('x1', p1.x.toFixed(3));
            line.setAttribute('y1', p1.y.toFixed(3));
            line.setAttribute('x2', p2.x.toFixed(3));
            line.setAttribute('y2', p2.y.toFixed(3));
          }
        }
      }

      rafId = requestAnimationFrame(animate);
    }

    rafId = requestAnimationFrame(animate);
  }

  

);