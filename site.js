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

// 名前に触れると4文字、周期表の該当元素に触れるとその1文字を強調する。
const nameButton = document.getElementById('sohei');
const nameElements = document.getElementById('name-elements');
if (nameButton && nameElements) {
  let pinned = false;
  let over = null;
  let focused = null;
  function renderName() {
    const active = over || focused;
    nameElements.hidden = !pinned && !active;
    nameButton.setAttribute('aria-expanded', String(!nameElements.hidden));
    for (const cell of nameElements.children) {
      cell.classList.toggle('highlight', cell.textContent === active?.textContent);
    }
  }
  for (const target of [nameButton, ...document.querySelectorAll('.table .element.primary')]) {
    target.addEventListener('pointerenter', event => {
      if (event.pointerType === 'touch') return;
      over = target;
      renderName();
    });
    target.addEventListener('pointerleave', () => {
      if (over === target) over = null;
      renderName();
    });
    if (target !== nameButton) {
      target.addEventListener('focus', () => {
        if (target.matches(':focus-visible')) focused = target;
        renderName();
      });
      target.addEventListener('blur', () => {
        focused = null;
        renderName();
      });
    }
  }
  nameButton.addEventListener('click', () => {
    pinned = !pinned;
    if (!pinned) over = null;
    renderName();
  });
  function dismissName() {
    pinned = false;
    over = null;
    focused = null;
    renderName();
  }
  document.addEventListener('pointerdown', event => {
    if (!nameButton.contains(event.target) && !nameElements.contains(event.target)) dismissName();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') dismissName();
  });
  window.addEventListener('blur', dismissName);
}

// Ti だけに予告を表示。S・I・Xe にはクリック時の処理を設定しない。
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
