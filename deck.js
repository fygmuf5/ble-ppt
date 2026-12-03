/* =========================================================
   deck.js — 簡報引擎（所有人共用，一般不需要修改）
   - 16:9 舞台自動縮放、翻頁、進度條、講稿、全螢幕
   - 頁尾（章節名稱）與頁碼自動產生
   - 右上角小房子：回到「章節」頁
   - 章節程式可用 Deck.onEnter('slide-id', fn) 在進入某頁時執行動畫
   index.html 會先設定 window.DECK_MANUAL = true，載入所有章節後再呼叫 Deck.init()；
   單獨打開章節檔（例如 intro.html）時則自動初始化，方便各自預覽。
   ========================================================= */
(function () {
  const ICON = {
    home: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>',
    prev: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M15.41 7.41 14 6l-6 6 6 6 1.41-1.41L10.83 12z"/></svg>',
    next: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M10 6 8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/></svg>',
    notes: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 18h12v-2H3v2zM3 6v2h18V6H3zm0 7h18v-2H3v2z"/></svg>',
    full: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z"/></svg>'
  };
  const enterHooks = {};
  let slides = [], cur = -1, stage, lastChapter = null;

  const Deck = {
    onEnter(id, fn) { (enterHooks[id] = enterHooks[id] || []).push(fn); },
    go, goTo(id) { const i = slides.findIndex(s => s.dataset.slide === id); if (i >= 0) go(i); },
    goChapter(ch) { const i = slides.findIndex(s => chapterOf(s) === ch); if (i >= 0) go(i); },
    get lastChapter() { return lastChapter; },
    init
  };
  window.Deck = Deck;

  function chapterOf(s) { const m = s.closest('[data-chapter]'); return m ? m.dataset.chapter : null; }

  function fit() {
    const k = Math.min(innerWidth / 1280, innerHeight / 720);
    stage.style.transform = `scale(${k})`;
  }

  function el(html) { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; }

  function go(n) {
    n = Math.max(0, Math.min(slides.length - 1, n));
    if (cur >= 0) {
      const from = chapterOf(slides[cur]);
      if (from) lastChapter = from;
      slides[cur].classList.remove('active');
    }
    cur = n;
    const s = slides[cur];
    s.classList.add('active');
    document.getElementById('deck-bar').style.width = ((cur + 1) / slides.length * 100) + '%';
    document.getElementById('deck-ntext').textContent = s.dataset.notes || '（這頁沒有講稿）';
    const home = document.getElementById('deck-home');
    const agendaIdx = slides.findIndex(x => x.dataset.slide === 'agenda');
    home.classList.toggle('hide', agendaIdx < 0 || cur <= agendaIdx);
    try { history.replaceState(null, '', '#' + (cur + 1)); } catch (e) {}
    (enterHooks[s.dataset.slide] || []).forEach(fn => { try { fn(s); } catch (e) { console.error(e); } });
  }

  function init() {
    stage = document.getElementById('stage');
    slides = [...stage.querySelectorAll('.slide')];

    // 頁尾與頁碼
    slides.forEach((s, i) => {
      const main = s.closest('[data-label]');
      if (main && !s.classList.contains('dark') && !s.querySelector('.foot')) s.appendChild(el(`<div class="foot">${main.dataset.label}</div>`));
      if (!s.classList.contains('nopg')) s.appendChild(el(`<div class="pg">${i + 1}</div>`));
    });

    // 介面元件
    document.body.appendChild(el('<div id="deck-bar"></div>'));
    stage.appendChild(el(`<button id="deck-home" class="hide" title="回章節">${ICON.home}</button>`));
    document.body.appendChild(el(`<div id="deck-nav"><button id="deck-prev" title="上一頁">${ICON.prev}</button><button id="deck-nbtn" title="講稿 (N)">${ICON.notes}</button><button id="deck-fs" title="全螢幕 (F)">${ICON.full}</button><button id="deck-next" title="下一頁">${ICON.next}</button></div>`));
    document.body.appendChild(el('<div id="deck-notes"><b>講稿</b><span id="deck-ntext"></span></div>'));
    document.body.appendChild(el('<div id="deck-help">← → 翻頁　N 講稿　F 全螢幕</div>'));

    const notes = document.getElementById('deck-notes');
    const fs = () => { if (!document.fullscreenElement) document.documentElement.requestFullscreen?.(); else document.exitFullscreen?.(); };
    document.getElementById('deck-prev').onclick = () => go(cur - 1);
    document.getElementById('deck-next').onclick = () => go(cur + 1);
    document.getElementById('deck-nbtn').onclick = () => notes.classList.toggle('show');
    document.getElementById('deck-fs').onclick = fs;
    document.getElementById('deck-home').onclick = () => Deck.goTo('agenda');
    addEventListener('keydown', e => {
      if (e.target.closest && e.target.closest('input,textarea')) return;
      if (['ArrowRight', 'PageDown', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); go(cur + 1); }
      else if (['ArrowLeft', 'PageUp', 'Backspace'].includes(e.key)) { e.preventDefault(); go(cur - 1); }
      else if (e.key === 'Home') go(0);
      else if (e.key === 'End') go(slides.length - 1);
      else if (e.key === 'n' || e.key === 'N') notes.classList.toggle('show');
      else if (e.key === 'f' || e.key === 'F') fs();
    });

    // 共用互動：data-toggle 點擊切換 .open
    stage.querySelectorAll('[data-toggle]').forEach(x => x.addEventListener('click', () => x.classList.toggle('open')));

    addEventListener('resize', fit); fit();
    const start = parseInt((location.hash || '').slice(1));
    go(isNaN(start) ? 0 : start - 1);
  }

  if (!window.DECK_MANUAL) {
    if (document.readyState === 'loading') addEventListener('DOMContentLoaded', init);
    else init();
  }
})();
