interface HighlightItem {
  id: string;
  text: string;
  segments: string[];
}

function initReaderWorkbench() {
  const article =
    document.querySelector<HTMLElement>('.prose') ||
    document.querySelector<HTMLElement>('article') ||
    document.querySelector<HTMLElement>('main');

  const floatBtn = document.getElementById('hl-floating-btn');
  const toggleBtn = document.getElementById('workbench-toggle');
  const closeBtn = document.getElementById('workbench-close');
  const drawer = document.getElementById('workbench-drawer');
  const listEl = document.getElementById('workbench-list');
  const countEl = document.getElementById('workbench-count');
  const clearAllBtn = document.getElementById('workbench-clear-all');

  if (!article || !floatBtn || !toggleBtn || !drawer || !listEl || !countEl) return;
  if (drawer.dataset.bound === 'true') return;
  drawer.dataset.bound = 'true';

  const postId = drawer.dataset.postId || window.location.pathname;
  const STORAGE_KEY = `starlog_highlights_${postId}`;
  let pendingRange: Range | null = null;

  function loadItems(): HighlightItem[] {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    } catch {
      return [];
    }
  }

  function saveItems(items: HighlightItem[]) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }

  function wrapRangeSafely(range: Range, id: string) {
    const root =
      range.commonAncestorContainer.nodeType === Node.TEXT_NODE
        ? range.commonAncestorContainer.parentNode
        : range.commonAncestorContainer;

    if (!root) return;

    const textNodes: Text[] = [];
    if (range.commonAncestorContainer.nodeType === Node.TEXT_NODE) {
      textNodes.push(range.commonAncestorContainer as Text);
    } else {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      let current = walker.nextNode();
      while (current) {
        if (
          range.intersectsNode(current) &&
          current.nodeValue &&
          current.nodeValue.trim().length > 0 &&
          !current.parentElement?.closest('mark.user-highlight')
        ) {
          textNodes.push(current as Text);
        }
        current = walker.nextNode();
      }
    }

    for (const node of textNodes) {
      const start = node === range.startContainer ? range.startOffset : 0;
      const end = node === range.endContainer ? range.endOffset : (node.nodeValue?.length ?? 0);
      if (start >= end) continue;

      const subRange = document.createRange();
      subRange.setStart(node, start);
      subRange.setEnd(node, end);

      const mark = document.createElement('mark');
      mark.className = 'user-highlight';
      mark.dataset.hlId = id;
      subRange.surroundContents(mark);
    }
  }

  function unwrapHighlight(id: string) {
    if (!article) return;
    const marks = article.querySelectorAll(`mark.user-highlight[data-hl-id="${id}"]`);
    marks.forEach((mark) => {
      const parent = mark.parentNode;
      if (!parent) return;
      while (mark.firstChild) {
        parent.insertBefore(mark.firstChild, mark);
      }
      parent.removeChild(mark);
      parent.normalize();
    });
  }

  function restoreSingleHighlight(item: HighlightItem) {
    if (!article || !item.segments || !Array.isArray(item.segments)) return;

    for (const seg of item.segments) {
      if (!seg || !seg.trim()) continue;
      const walker = document.createTreeWalker(article, NodeFilter.SHOW_TEXT);
      let node = walker.nextNode();
      while (node) {
        if (!node.parentElement?.closest('mark.user-highlight') && node.nodeValue) {
          const idx = node.nodeValue.indexOf(seg);
          if (idx !== -1) {
            const r = document.createRange();
            r.setStart(node, idx);
            r.setEnd(node, idx + seg.length);
            const mark = document.createElement('mark');
            mark.className = 'user-highlight';
            mark.dataset.hlId = item.id;
            r.surroundContents(mark);
            break;
          }
        }
        node = walker.nextNode();
      }
    }
  }

  function renderDrawer() {
    if (!article || !listEl || !countEl) return;
    const items = loadItems();
    countEl.textContent = String(items.length);
    if (clearAllBtn) clearAllBtn.hidden = items.length === 0;

    listEl.replaceChildren();

    if (items.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'drawer-empty';
      empty.textContent = 'Selecciona cualquier pasaje del texto para guardarlo aquí.';
      listEl.appendChild(empty);
      return;
    }

    for (const item of items) {
      const card = document.createElement('div');
      card.className = 'fragment-card';

      const quote = document.createElement('blockquote');
      quote.textContent = item.text;
      quote.title = 'Ir al fragmento en el texto';
      quote.addEventListener('click', () => {
        const target = article.querySelector(`mark.user-highlight[data-hl-id="${item.id}"]`);
        target?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'fragment-del';
      delBtn.textContent = 'Quitar';
      delBtn.addEventListener('click', () => {
        unwrapHighlight(item.id);
        const next = loadItems().filter((x) => x.id !== item.id);
        saveItems(next);
        renderDrawer();
      });

      card.appendChild(quote);
      card.appendChild(delBtn);
      listEl.appendChild(card);
    }
  }

  const initialItems = loadItems();
  for (const item of initialItems) {
    restoreSingleHighlight(item);
  }
  renderDrawer();

  const handleSelectionChange = () => {
    if (!document.body.contains(article)) {
      document.removeEventListener('selectionchange', handleSelectionChange);
      return;
    }

    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || sel.rangeCount === 0) {
      floatBtn.hidden = true;
      pendingRange = null;
      return;
    }

    const range = sel.getRangeAt(0);
    const text = sel.toString().trim();

    if (!text || !article.contains(range.commonAncestorContainer)) {
      floatBtn.hidden = true;
      pendingRange = null;
      return;
    }

    pendingRange = range.cloneRange();
    const rect = range.getBoundingClientRect();
    floatBtn.style.top = `${Math.max(12, rect.top + window.scrollY - 42)}px`;
    floatBtn.style.left = `${Math.max(16, Math.min(window.innerWidth - 130, rect.left + rect.width / 2 - 52))}px`;
    floatBtn.hidden = false;
  };

  document.addEventListener('selectionchange', handleSelectionChange);

  floatBtn.addEventListener('mousedown', (e) => {
    e.preventDefault();
    if (!pendingRange) return;

    const text = pendingRange.toString().replace(/\s+/g, ' ').trim();
    if (!text) return;

    const id = `hl_${Date.now().toString(36)}`;
    wrapRangeSafely(pendingRange, id);

    const segments = Array.from(
      article.querySelectorAll(`mark.user-highlight[data-hl-id="${id}"]`)
    ).map((m) => m.textContent || '');

    const items = loadItems();
    items.unshift({ id, text, segments });
    saveItems(items);

    window.getSelection()?.removeAllRanges();
    floatBtn.hidden = true;
    pendingRange = null;
    renderDrawer();
  });

  toggleBtn.addEventListener('click', () => {
    const open = drawer.hidden;
    drawer.hidden = !open;
    toggleBtn.setAttribute('aria-expanded', String(open));
  });

  closeBtn?.addEventListener('click', () => {
    drawer.hidden = true;
    toggleBtn.setAttribute('aria-expanded', 'false');
  });

  clearAllBtn?.addEventListener('click', () => {
    for (const item of loadItems()) {
      unwrapHighlight(item.id);
    }
    saveItems([]);
    renderDrawer();
  });
}

document.addEventListener('astro:page-load', initReaderWorkbench);
if (document.readyState !== 'loading') {
  initReaderWorkbench();
}