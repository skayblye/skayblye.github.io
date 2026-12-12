  document.addEventListener('astro:page-load', () => {
  const wrapper = document.querySelector('.search-wrapper');
  const input = document.getElementById('node-search') as HTMLInputElement | null;
  const panel = document.getElementById('search-panel');
  const toggleBtn = document.getElementById('btn-toggle-tags');
  const clearBtn = document.getElementById('btn-clear-search');
  const counterEl = document.getElementById('match-counter');
  const chips = Array.from(document.querySelectorAll<HTMLButtonElement>('.filter-chip'));
  const resultItems = Array.from(document.querySelectorAll<HTMLLIElement>('#quick-results li'));

  const nodeEls = Array.from(document.querySelectorAll<HTMLAnchorElement>('.star-node'));
  const lineEls = Array.from(document.querySelectorAll<SVGLineElement>('.constellation-lines line'));

  function setPanelOpen(open: boolean) {
    if (!panel || !toggleBtn) return;
    panel.hidden = !open;
    toggleBtn.setAttribute('aria-expanded', String(open));
    toggleBtn.classList.toggle('is-active', open);
  }

  function applyFilter(raw: string) {
    const clean = raw.trim().toLowerCase();
    const q = clean.replace(/^#/, '');
    const visibleIds = new Set<string>();

    if (clearBtn) clearBtn.hidden = clean.length === 0;

    nodeEls.forEach((el) => {
      const match = !q || (el.dataset.search || '').includes(q);
      el.classList.toggle('is-dimmed', !match);
      if (match && el.dataset.id) visibleIds.add(el.dataset.id);
    });

    lineEls.forEach((line) => {
      const from = line.dataset.from || '';
      const to = line.dataset.to || '';
      const active = !q || (visibleIds.has(from) && visibleIds.has(to));
      line.classList.toggle('is-dimmed', !active);
    });

    resultItems.forEach((li) => {
      const id = li.dataset.id || '';
      li.hidden = !visibleIds.has(id);
    });

    chips.forEach((chip) => {
      const chipVal = (chip.dataset.query || '').toLowerCase();
      chip.classList.toggle('is-selected', clean !== '' && chipVal === clean);
    });

    if (counterEl) {
      counterEl.textContent =
        visibleIds.size === 1 ? '1 coincidencia' : `${visibleIds.size} coincidencias`;
    }
  }

  // Abrir panel al enfocar el input o presionar el botón "# Temas"
  input?.addEventListener('focus', () => setPanelOpen(true));

  toggleBtn?.addEventListener('click', () => {
    const isCurrentlyClosed = panel?.hidden ?? true;
    setPanelOpen(isCurrentlyClosed);
    if (isCurrentlyClosed) input?.focus();
  });

  // Filtrar en vivo al escribir
  input?.addEventListener('input', (e) => {
    setPanelOpen(true);
    applyFilter((e.target as HTMLInputElement).value);
  });

  // Clic en una píldora de tag o etapa
  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      if (!input) return;
      const val = chip.dataset.query || '';
      // Si ya estaba seleccionado, lo desactiva
      input.value = input.value.trim().toLowerCase() === val.toLowerCase() ? '' : val;
      applyFilter(input.value);
      input.focus();
    });
  });

  // Botón limpiar
  clearBtn?.addEventListener('click', () => {
    if (!input) return;
    input.value = '';
    applyFilter('');
    input.focus();
  });

  // Cerrar panel al hacer clic fuera o presionar Escape
  document.addEventListener('click', (e) => {
    if (wrapper && !wrapper.contains(e.target as Node)) {
      setPanelOpen(false);
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === '/' && document.activeElement !== input) {
      e.preventDefault();
      input?.focus();
      setPanelOpen(true);
    } else if (e.key === 'Escape') {
      setPanelOpen(false);
      input?.blur();
    }
  });

  document.querySelector('.search-dock')?.addEventListener('submit', (e) => {
    if (input && input.value.trim()) e.preventDefault();
  });
});
  