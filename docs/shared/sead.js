/**
 * SEAD NCA — Shared article runtime
 *
 * Provides: header, footer, citations, footnotes,
 * table of contents, and KaTeX auto-render.
 *
 * Usage: <script src="shared/sead.js"></script>
 */
(function () {
  'use strict';

  const KATEX_VERSION = '0.16.21';
  const KATEX_CDN = `https://cdn.jsdelivr.net/npm/katex@${KATEX_VERSION}/dist`;
  const HOVER_DELAY_HIDE = 300;

  // Derive base path from this script's URL so asset refs work on project pages
  const _script = document.currentScript;
  const _base = _script ? _script.src.replace(/[^/]+$/, '') : 'shared/';

  /* == HEADER == */

  function initHeader() {
    const header = document.createElement('div');
    header.className = 'sead-header';
    header.innerHTML = `
      <div class="sead-header-content">
        <a class="sead-header-logo" href="https://sead-nca.github.io">
          <img class="sead-logo-img" src="${_base}logo.svg" alt="SEAD">
          <span>SEAD NCA</span>
        </a>
        <nav class="sead-header-nav">
          <a href="https://sead-nca.github.io">Papers</a>
          <a href="https://github.com/sead-nca">GitHub</a>
        </nav>
      </div>
    `;
    document.body.prepend(header);
  }

  /* == FOOTER == */

  function initFooter() {
    if (document.querySelector('.sead-footer')) return;
    const footer = document.createElement('div');
    footer.className = 'sead-footer';
    footer.innerHTML = `<p>SEAD NCA · <a href="https://github.com/sead-nca">GitHub</a></p>`;
    document.body.appendChild(footer);
  }

  /* == HOVER BOX == */

  const hoverBox = (() => {
    let box = null, hideTimer = null, currentTarget = null;

    function getBox() {
      if (!box) {
        box = document.createElement('div');
        box.className = 'sead-hover-box';
        box.addEventListener('mouseenter', () => clearTimeout(hideTimer));
        box.addEventListener('mouseleave', () => scheduleHide());
        document.body.appendChild(box);
      }
      return box;
    }

    function show(target, html) {
      clearTimeout(hideTimer);
      currentTarget = target;
      const b = getBox();
      b.innerHTML = html;
      b.classList.add('visible');
      const rect = target.getBoundingClientRect();
      const bRect = b.getBoundingClientRect();
      let left = rect.left + rect.width / 2 - bRect.width / 2;
      let top = rect.bottom + 8;
      left = Math.max(8, Math.min(left, window.innerWidth - bRect.width - 8));
      if (top + bRect.height > window.innerHeight - 8) top = rect.top - bRect.height - 8;
      b.style.left = left + window.scrollX + 'px';
      b.style.top = top + window.scrollY + 'px';
    }

    function scheduleHide() {
      clearTimeout(hideTimer);
      hideTimer = setTimeout(() => {
        if (box) box.classList.remove('visible');
        currentTarget = null;
      }, HOVER_DELAY_HIDE);
    }

    return { show, scheduleHide };
  })();

  /* == CITATIONS == */

  function parseBibTeX(bibtex) {
    const entries = new Map();
    const entryRegex = /@(\w+)\s*\{\s*([^,\s]+)\s*,([\s\S]*?)(?=\n@|\s*$)/g;
    let match;
    while ((match = entryRegex.exec(bibtex)) !== null) {
      const key = match[2].trim();
      const body = match[3];
      const fields = {};
      const fieldRegex = /(\w+)\s*=\s*(?:\{([^}]*(?:\{[^}]*\}[^}]*)*)\}|"([^"]*)"|(\d+))/g;
      let fm;
      while ((fm = fieldRegex.exec(body)) !== null) {
        fields[fm[1].toLowerCase()] = (fm[2] || fm[3] || fm[4] || '').trim();
      }
      entries.set(key, { type: match[1].toLowerCase(), key, ...fields });
    }
    return entries;
  }

  function formatCitation(entry) {
    const parts = [];
    if (entry.author) parts.push(`<strong>${entry.author}</strong>`);
    if (entry.title) parts.push(`"${entry.title}"`);
    const venue = entry.journal || entry.booktitle || entry.publisher || '';
    if (venue) parts.push(`<em>${venue}</em>`);
    if (entry.year) parts.push(entry.year);
    if (entry.url || entry.doi) {
      const href = entry.url || `https://doi.org/${entry.doi}`;
      parts.push(`<a href="${href}" target="_blank">Link</a>`);
    }
    return parts.join('. ');
  }

  function initCitations() {
    const bibScript = document.querySelector('script[type="text/bibtex"]');
    if (!bibScript) return;
    const entries = parseBibTeX(bibScript.textContent);
    if (entries.size === 0) return;

    const cites = document.querySelectorAll('cite[data-key]');
    if (cites.length === 0) return;

    const citeOrder = new Map();
    let counter = 0;

    cites.forEach(cite => {
      const keys = cite.dataset.key.split(',').map(k => k.trim());
      const nums = [];
      keys.forEach(key => {
        if (!citeOrder.has(key)) citeOrder.set(key, ++counter);
        nums.push(citeOrder.get(key));
      });
      const inner = nums.map(n =>
        `<a href="#ref-${n}" class="sead-cite-num" data-ref="${n}">${n}</a>`
      ).join(', ');
      cite.innerHTML = `<sup class="sead-cite-group">[${inner}]</sup>`;

      cite.addEventListener('mouseenter', () => {
        const html = keys.map(key => {
          const entry = entries.get(key);
          return entry
            ? `<div class="sead-hover-citation">${formatCitation(entry)}</div>`
            : `<div class="sead-hover-citation">[${key} not found]</div>`;
        }).join('');
        hoverBox.show(cite, html);
      });
      cite.addEventListener('mouseleave', () => hoverBox.scheduleHide());
    });

    const appendix = document.querySelector('.sead-appendix');
    if (!appendix) return;
    const refSection = document.createElement('div');
    refSection.style.gridColumn = 'text';
    refSection.innerHTML = '<h3>References</h3>';
    const ol = document.createElement('ol');
    ol.className = 'sead-reference-list';
    citeOrder.forEach((num, key) => {
      const entry = entries.get(key);
      const li = document.createElement('li');
      li.id = `ref-${num}`;
      li.innerHTML = entry ? formatCitation(entry) : `[${key}]`;
      ol.appendChild(li);
    });
    refSection.appendChild(ol);
    appendix.appendChild(refSection);
  }

  /* == FOOTNOTES == */

  function initFootnotes() {
    const footnotes = document.querySelectorAll('.footnote');
    if (footnotes.length === 0) return;
    const list = [];

    footnotes.forEach((fn, i) => {
      const num = i + 1;
      const content = fn.innerHTML;
      const marker = document.createElement('sup');
      marker.className = 'sead-footnote-marker';
      marker.innerHTML = `<a href="#footnote-${num}" data-fn="${num}">${num}</a>`;
      marker.addEventListener('mouseenter', () => {
        hoverBox.show(marker, `<div class="sead-hover-footnote">${content}</div>`);
      });
      marker.addEventListener('mouseleave', () => hoverBox.scheduleHide());
      fn.replaceWith(marker);
      list.push({ num, content });
    });

    const appendix = document.querySelector('.sead-appendix');
    if (!appendix) return;
    const fnSection = document.createElement('div');
    fnSection.style.gridColumn = 'text';
    fnSection.innerHTML = '<h3>Footnotes</h3>';
    const ol = document.createElement('ol');
    ol.className = 'sead-footnote-list';
    list.forEach(({ num, content }) => {
      const li = document.createElement('li');
      li.id = `footnote-${num}`;
      li.innerHTML = content;
      ol.appendChild(li);
    });
    fnSection.appendChild(ol);
    appendix.prepend(fnSection);
  }

  /* == TABLE OF CONTENTS == */

  function initTOC() {
    const article = document.querySelector('.sead-article');
    if (!article) return;
    const headings = article.querySelectorAll('h2, h3');
    if (headings.length === 0) return;

    const container = document.createElement('nav');
    container.className = 'sead-contents';
    const title = document.createElement('h4');
    title.textContent = 'Contents';
    container.appendChild(title);
    const ul = document.createElement('ul');

    headings.forEach((h, i) => {
      if (!h.id) h.id = 'section-' + i;
      const li = document.createElement('li');
      if (h.tagName === 'H3') li.style.paddingLeft = '1em';
      const a = document.createElement('a');
      a.href = '#' + h.id;
      a.textContent = h.textContent;
      a.dataset.target = h.id;
      li.appendChild(a);
      ul.appendChild(li);
    });

    container.appendChild(ul);
    article.prepend(container);

    let currentActive = null;
    const tocLinks = container.querySelectorAll('a[data-target]');
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          tocLinks.forEach(link => {
            if (link.dataset.target === id) {
              link.classList.add('active');
              if (currentActive && currentActive !== link) currentActive.classList.remove('active');
              currentActive = link;
            }
          });
        }
      });
    }, { rootMargin: '-20% 0px -60% 0px' });
    headings.forEach(h => observer.observe(h));
  }

  /* == KATEX == */

  let initMathReady = null;

  function detectAndLoadMath() {
    const hasMath = /\$\$[\s\S]+?\$\$|\$[^$\n]+?\$|\\\([\s\S]+?\\\)|\\\[[\s\S]+?\\\]/.test(document.body.innerHTML);
    if (!hasMath) return;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = `${KATEX_CDN}/katex.min.css`;
    document.head.appendChild(link);
    initMathReady = new Promise(resolve => {
      const script = document.createElement('script');
      script.src = `${KATEX_CDN}/katex.min.js`;
      script.onload = () => {
        const r = document.createElement('script');
        r.src = `${KATEX_CDN}/contrib/auto-render.min.js`;
        r.onload = resolve;
        document.head.appendChild(r);
      };
      document.head.appendChild(script);
    });
  }

  function renderMath() {
    if (!initMathReady) return;
    initMathReady.then(() => {
      renderMathInElement(document.body, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '\\[', right: '\\]', display: true },
          { left: '\\(', right: '\\)', display: false },
          { left: '$', right: '$', display: false },
        ],
        throwOnError: false,
      });
    });
  }

  /* == STYLES == */

  function injectStyles() {
    const style = document.createElement('style');
    style.textContent = `
      .sead-hover-box {
        position: absolute; z-index: 1000; max-width: 400px;
        padding: 12px 16px; background: #fafafa;
        border: 1px solid rgba(0,0,0,0.12); border-radius: 4px;
        box-shadow: 0 4px 16px rgba(0,0,0,0.1);
        font-size: 13px; line-height: 1.55; color: rgba(0,0,0,0.75);
        opacity: 0; pointer-events: none; transition: opacity 0.15s ease;
      }
      .sead-hover-box.visible { opacity: 1; pointer-events: auto; }
      .sead-hover-citation + .sead-hover-citation {
        margin-top: 8px; padding-top: 8px; border-top: 1px solid rgba(0,0,0,0.06);
      }
      .sead-hover-citation strong { font-weight: 600; color: rgba(0,0,0,0.85); }
      .sead-hover-citation em { color: rgba(0,0,0,0.55); }
      .sead-hover-citation a { color: #2a6e6e; text-decoration: none; border-bottom: 1px solid rgba(42,110,110,0.3); }
      .sead-hover-footnote { font-size: 13px; }
      .sead-cite-group { font-size: 0.8em; line-height: 0; color: #2a6e6e; }
      .sead-cite-num { color: #2a6e6e; text-decoration: none; border-bottom: none !important; cursor: pointer; }
      .sead-cite-num:hover { color: #14444a; }
      .sead-footnote-marker a { color: #2a6e6e; text-decoration: none; border-bottom: none !important; cursor: pointer; }
      .sead-footnote-marker a:hover { color: #14444a; }
      .sead-reference-list { font-size: 0.85em; line-height: 1.6; padding-left: 1.5em; }
      .sead-reference-list li { margin-bottom: 0.6em; }
      .sead-reference-list li:target { background: rgba(42,110,110,0.08); border-radius: 3px; padding: 2px 6px; margin-left: -6px; }
      .sead-reference-list a { color: #2a6e6e; text-decoration: none; border-bottom: 1px solid rgba(42,110,110,0.3); }
      .sead-footnote-list { font-size: 0.85em; line-height: 1.6; padding-left: 1.5em; }
      .sead-footnote-list li { margin-bottom: 0.5em; }
      .sead-footnote-list li:target { background: rgba(42,110,110,0.08); border-radius: 3px; padding: 2px 6px; margin-left: -6px; }
      .sead-contents a.active { color: rgba(0,0,0,0.85); font-weight: 500; }
      @media (hover: none) { .sead-cite-num, .sead-footnote-marker a { padding: 4px; } }
    `;
    document.head.appendChild(style);
  }

  /* == INIT == */

  function init() {
    injectStyles();
    initHeader();
    initFooter();
    detectAndLoadMath();
    initCitations();
    initFootnotes();
    initTOC();
    renderMath();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
