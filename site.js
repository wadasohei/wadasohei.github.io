// テーマ切替。言語リンクはHTMLのままにし、現在のページ内位置を引き継がない。
const root = document.documentElement;
const ja = root.lang === 'ja';
const toggle = document.getElementById('theme-toggle');
function setTheme(theme) {
  const dark = theme !== 'light';
  root.dataset.theme = dark ? 'dark' : 'light';
  toggle.textContent = dark ? 'Light' : 'Dark';
  toggle.setAttribute('aria-label', ja ? (dark ? 'ライトモードに切り替える' : 'ダークモードに切り替える')
                                       : (dark ? 'Switch to light mode' : 'Switch to dark mode'));
}
setTheme(root.dataset.theme);
toggle.addEventListener('click', () => {
  setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
  try { localStorage.setItem('wada-theme', root.dataset.theme); } catch {}
});

// スクロール時に固定ヘッダーの高さを考慮する（スマートフォンで折り返す場合も対応）。
const stickyHeader = document.querySelector('header.top');
if (stickyHeader) {
  function updateHeaderOffset() {
    root.style.setProperty('--sticky-header-height', Math.ceil(stickyHeader.getBoundingClientRect().height) + 'px');
  }
  updateHeaderOffset();
  if (typeof ResizeObserver === 'function') {
    const headerObserver = new ResizeObserver(updateHeaderOffset);
    headerObserver.observe(stickyHeader);
  } else {
    window.addEventListener('resize', updateHeaderOffset);
    document.fonts?.ready.then(updateHeaderOffset);
  }
}

// 周期表の相互ハイライト。元素ペアはこの配列で管理する。
// 研究が進んだら、該当する行のコメントを外すだけで連動を追加できる。
const isotopePairs = [
  ['Al', 'Mg'], // 26Al–26Mg
  // ['Mn', 'Cr'], // 53Mn–53Cr（記事掲載時に有効化）
  // ['I', 'Xe'],  // 129I–129Xe
];
const periodicTable = document.querySelector('#elements .table');
const elementCells = new Map(
  [...periodicTable.querySelectorAll('.element')].map(cell => [cell.textContent.trim(), cell])
);

// ペアの片方を強調し、もう片方を少し明るい青にする。リンク先は変更しない。
const pairedSymbols = new Set(isotopePairs.flat());
let pairHover = null;
let pairFocus = null;
let pairTouch = null;
function renderPair() {
  const active = pairTouch || pairHover || pairFocus;
  const partners = new Set(isotopePairs.filter(pair => pair.includes(active)).flat());
  partners.delete(active);
  for (const symbol of pairedSymbols) {
    const cell = elementCells.get(symbol);
    cell?.classList.toggle('pair-active', symbol === active);
    cell?.classList.toggle('pair-partner', partners.has(symbol));
  }
}
for (const symbol of pairedSymbols) {
  const cell = elementCells.get(symbol);
  if (!cell) continue;
  // 将来追加したリンク未設定の元素も、キーボードで強調できる。
  if (!cell.matches('a[href], button')) cell.tabIndex = 0;
  cell.addEventListener('pointerenter', event => {
    if (event.pointerType === 'touch') return;
    pairHover = symbol;
    renderPair();
  });
  cell.addEventListener('pointerleave', () => {
    if (pairHover === symbol) pairHover = null;
    renderPair();
  });
  cell.addEventListener('focus', () => {
    if (cell.matches(':focus-visible')) pairFocus = symbol;
    renderPair();
  });
  cell.addEventListener('blur', () => {
    if (pairFocus === symbol) pairFocus = null;
    renderPair();
  });
}
window.addEventListener('blur', () => {
  pairHover = pairFocus = null;
  renderPair();
});

// 名前の4文字と周期表を双方向に連動させる。
const nameButton = document.getElementById('sohei');
const nameElements = document.getElementById('name-elements');
if (nameButton && nameElements) {
  const sequence = ['S', 'O', 'He', 'I'];
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let pinned = false;
  let revealed = false;
  let nameHover = false;
  let tableHover = false;
  let cellHover = null;
  let cellFocus = null;
  let logoHover = false;
  let logoSymbol = null;
  let scanning = false;
  let scanSymbol = null;
  let scanTimer = null;
  let hideTimer = null;
  // 研究解説への遷移前に、名前や年代測定ペアを認識できる時間を設ける。
  const touchPreviewDelay = 750;
  const clickPreviewDelay = 500;
  let touchSymbol = null;
  let touchPreviewTimer = null;

  function renderName() {
    const nameTouch = sequence.includes(touchSymbol) ? touchSymbol : null;
    const visible = pinned || revealed || nameHover || !!cellFocus || logoHover || scanning || !!nameTouch;
    const active = nameTouch || (scanning ? scanSymbol : logoSymbol || cellHover || cellFocus);
    nameElements.hidden = !visible;
    nameButton.setAttribute('aria-expanded', String(visible));
    periodicTable.classList.toggle('is-scanning', scanning);
    periodicTable.classList.toggle('is-touch-preview', !!nameTouch);
    for (const symbol of sequence) {
      elementCells.get(symbol)?.classList.toggle('name-highlight', active === symbol);
    }
    for (const tile of nameElements.children) {
      tile.classList.toggle('highlight', tile.textContent === active);
    }
  }
  function reveal() {
    clearTimeout(hideTimer);
    revealed = true;
    renderName();
  }
  function scheduleHide() {
    clearTimeout(hideTimer);
    if (pinned || nameHover || tableHover || logoHover || cellFocus || touchSymbol) return;
    // 名前から周期表へ移動する間、ロゴが消えないよう短い猶予を設ける。
    hideTimer = setTimeout(() => {
      revealed = false;
      renderName();
    }, 700);
  }
  function clearTouchPreview() {
    clearTimeout(touchPreviewTimer);
    touchPreviewTimer = null;
    touchSymbol = null;
    pairTouch = null;
    renderPair();
  }

  function previewSelection(symbol, href, delay) {
    clearTouchPreview();
    clearTimeout(hideTimer);
    stopScan();
    touchSymbol = symbol;
    pairTouch = pairedSymbols.has(symbol) ? symbol : null;
    renderPair();
    renderName();
    touchPreviewTimer = setTimeout(() => {
      clearTouchPreview();
      renderName();
      scheduleHide();
      // 既存のページ内リンクで遷移。CSSのsmooth scrollと固定ヘッダーの
      // scroll-paddingが適用され、履歴やURLのハッシュも通常通り保持される。
      if (href) {
        if (window.location.hash === href) {
          document.getElementById(href.slice(1))?.scrollIntoView({block:'start'});
        } else {
          window.location.hash = href;
        }
      }
    }, delay);
  }

  function stopScan() {
    clearTimeout(scanTimer);
    scanning = false;
    scanSymbol = null;
    renderName();
  }
  function startScan() {
    stopScan();
    if (motion.matches) return;
    let index = 0;
    scanning = true;
    function step() {
      if (index === sequence.length) {
        stopScan();
        return;
      }
      scanSymbol = sequence[index++];
      renderName();
      scanTimer = setTimeout(step, 180);
    }
    step();
  }

  nameButton.addEventListener('pointerenter', event => {
    if (event.pointerType === 'touch') return;
    nameHover = true;
    reveal();
  });
  nameButton.addEventListener('pointerleave', () => {
    nameHover = false;
    scheduleHide();
  });
  nameButton.addEventListener('click', () => {
    pinned = !pinned;
    if (pinned) reveal();
    else {
      nameHover = false;
      revealed = false;
      stopScan();
    }
    renderName();
  });
  periodicTable.addEventListener('pointerenter', event => {
    if (event.pointerType === 'touch') return;
    tableHover = true;
    clearTimeout(hideTimer);
  });
  periodicTable.addEventListener('pointerleave', () => {
    tableHover = false;
    scheduleHide();
  });

  for (const symbol of sequence) {
    const cell = elementCells.get(symbol);
    if (!cell) continue;
    cell.addEventListener('pointerenter', event => {
      if (event.pointerType === 'touch') return;
      cellHover = symbol;
      stopScan();
      reveal();
    });
    cell.addEventListener('pointerleave', () => {
      if (cellHover === symbol) cellHover = null;
      renderName();
      scheduleHide();
    });
    cell.addEventListener('focus', () => {
      if (cell.matches(':focus-visible')) {
        cellFocus = symbol;
        reveal();
      }
    });
    cell.addEventListener('blur', () => {
      if (cellFocus === symbol) cellFocus = null;
      renderName();
      scheduleHide();
    });
  }

  // SOHeI と年代測定ペアのタップ、および研究リンクの通常クリック。
  for (const symbol of new Set([...sequence, ...pairedSymbols])) {
    const cell = elementCells.get(symbol);
    if (!cell) continue;
    // click が MouseEvent として届く環境でも、直前の実際の入力を参照する。
    let lastPointerType = '';
    cell.addEventListener('pointerdown', event => {
      lastPointerType = event.pointerType;
    });
    cell.addEventListener('pointercancel', () => { lastPointerType = ''; });
    cell.addEventListener('click', event => {
      const isTouch = event.pointerType === 'touch' ||
        (lastPointerType === 'touch' && event.detail > 0);
      lastPointerType = '';
      if (event.defaultPrevented || event.metaKey || event.ctrlKey ||
          event.shiftKey || event.altKey || (event.button != null && event.button !== 0)) return;
      const href = cell.getAttribute('href');
      // リンク未設定の元素は従来通りタップ時の強調のみ。
      // 研究リンクはマウスとタッチの両方で、強調表示の後に遷移する。
      if (href ? !href.startsWith('#') : !isTouch) return;
      event.preventDefault();
      previewSelection(symbol, href, isTouch ? touchPreviewDelay : clickPreviewDelay);
    });
  }

  // ロゴ全体に触れると一度だけスキャン。終了後は触れている文字を強調。
  nameElements.addEventListener('pointerenter', event => {
    if (event.pointerType === 'touch') return;
    logoHover = true;
    reveal();
    startScan();
  });
  nameElements.addEventListener('pointerleave', () => {
    logoHover = false;
    logoSymbol = null;
    stopScan();
    scheduleHide();
  });
  for (const tile of nameElements.children) {
    tile.addEventListener('pointerenter', event => {
      if (event.pointerType === 'touch') return;
      logoSymbol = tile.textContent;
      renderName();
    });
    tile.addEventListener('pointerleave', () => {
      if (logoSymbol === tile.textContent) logoSymbol = null;
      renderName();
    });
  }
  // タップまたはキーボードでロゴを操作しても一度だけ再生する。
  nameElements.addEventListener('click', () => {
    reveal();
    startScan();
  });
  nameElements.addEventListener('focus', () => {
    if (nameElements.matches(':focus-visible')) reveal();
  });
  nameElements.addEventListener('blur', scheduleHide);

  function dismissName() {
    clearTouchPreview();
    clearTimeout(hideTimer);
    pinned = revealed = nameHover = tableHover = logoHover = false;
    cellHover = cellFocus = logoSymbol = null;
    stopScan();
  }
  document.addEventListener('pointerdown', event => {
    if (!nameButton.contains(event.target) && !periodicTable.contains(event.target)) {
      dismissName();
    } else if (touchSymbol && !elementCells.get(touchSymbol)?.contains(event.target)) {
      // 待ち時間中に別の操作を始めた場合は、意図しない遷移を防ぐ。
      clearTouchPreview();
      renderName();
      scheduleHide();
    }
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      if (document.activeElement === nameElements) nameButton.focus();
      dismissName();
    }
  });
  window.addEventListener('blur', dismissName);
  motion.addEventListener('change', () => { if (motion.matches) stopScan(); });
}

// Ti だけに予告を表示。S・I・Xe から研究解説へは遷移しない。
const dialog = document.getElementById('ti-preview');
const titanium = document.querySelector('button[aria-controls="ti-preview"]');
titanium?.addEventListener('click', () => dialog.showModal());
dialog?.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });

// publications.js の業績を表示
function el(tag, text, cls) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (cls) node.className = cls;
  return node;
}
if (typeof papers !== 'undefined') {
  for (const [category, entries] of Object.entries(papers)) {
    const group = document.getElementById(category);
    group.querySelector('summary small').textContent = '(' + entries.length + ')';
    const list = group.querySelector('ol');
    const more = group.querySelector('#earlier-papers');
    if (more) {
      more.hidden = entries.length < 2;
      more.querySelector('small').textContent = '(' + (entries.length - 1) + ')';
    }
    for (const [year, authors, title, journal, vol, pages, doi] of entries) {
      const li = el('li');
      const link = el('a','','title');
      // Render Unicode superscript digits with ordinary font glyphs.
      const superscriptDigits = '⁰¹²³⁴⁵⁶⁷⁸⁹';
      for (const part of title.split(/([⁰¹²³⁴⁵⁶⁷⁸⁹]+)/u)) {
        if (/^[⁰¹²³⁴⁵⁶⁷⁸⁹]+$/u.test(part)) {
          link.append(el('sup', Array.from(part, digit => superscriptDigits.indexOf(digit)).join('')));
        } else {
          link.append(part);
        }
      }
      link.href = 'https://doi.org/' + doi;
      const byline = el('div','','byline');
      for (const part of authors.split(/(Sohei Wada)/)) {
        byline.append(part === 'Sohei Wada' ? el('strong',part) : part);
      }
      const meta = el('div','','meta');
      const doiLink = el('a','DOI');
      doiLink.href = link.href;
      doiLink.setAttribute('aria-label','DOI ' + doi);
      meta.append(el('em',journal),' ' + vol + ', ' + pages + ' (' + year + ').', doiLink);
      li.append(link,byline,meta);
      const target = more && list.children.length ? more.querySelector('ol') : list;
      target.append(li);
    }
  }
}

// 発表題目は researchmap の各レコードにリンク
if (typeof presentations !== 'undefined') {
  const group = document.getElementById('presentations');
  group.querySelector('small').textContent = '(' + presentations.length + ')';
  const dateFormat = new Intl.DateTimeFormat(ja ? 'ja-JP' : 'en-US',
    {year:'numeric', month:'long', day:'numeric', timeZone:'UTC'});
  for (const [id, date, title, authors, venue, titleEn] of presentations) {
    const item = el('li');
    const label = !ja && titleEn ? titleEn : title;
    const link = el('a', label, 'title');
    link.lang = /[一-龯ぁ-んァ-ン]/.test(label) ? 'ja' : 'en';
    link.href = 'https://researchmap.jp/soheiwada/presentations/' + id;
    const time = el('time',dateFormat.format(new Date(date)));
    time.dateTime = date;
    const meta = el('div',venue + ' · ','meta');
    meta.append(time);
    item.append(link,el('div',authors,'byline'),meta);
    group.querySelector('ol').append(item);
  }
}
