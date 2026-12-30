{
const PREVIEW = document.currentScript.hasAttribute('data-preview'), FA = document.documentElement.lang == 'fa', SITE = 'https://drmitraesmaili.com/';
const say = (en, fa) => FA ? fa : en;
// Comments: a Google Form receives them, and a published sheet tab lists the approved ones.
const COMMENTS = {
  form: 'https://docs.google.com/forms/d/e/1FAIpQLSebuzFCEjU_4iat90BvLzqaUaiMgPeVpe6pvRjRTTV_-0uT8Q/formResponse',
  csv: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vREIG5wtvB0AK7PrYoWZ-BoHscjfNAHkDeDGYJQ0VKARmPzgYsCsHWtSgqe8GuWRXMNCJXoPHVLiuBv/pub?gid=1324373755&single=true&output=csv',
  fields: { topic: 'entry.703391033', name: 'entry.774059827', view: 'entry.1942173045', text: 'entry.1784335424', link: 'entry.1348229213' }
};
const views = { agree: 'Agrees', disagree: 'Disagrees', question: 'Question' };
let approved = [];
const ASK = /^Dental school (question|answer) ([a-z0-9]{6})\b/;

function parseCsv(t) {
  const rows = [[]]; let cell = '', quoted = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (quoted) { if (c == '"' && t[i + 1] == '"') { cell += c; i++ } else if (c == '"') quoted = false; else cell += c }
    else if (c == '"') quoted = true;
    else if (c == ',') { rows.at(-1).push(cell); cell = '' }
    else if (c == '\n') { rows.at(-1).push(cell.replace(/\r$/, '')); cell = ''; rows.push([]) }
    else cell += c;
  }
  rows.at(-1).push(cell);
  return rows;
}
function el(tag, text) { const n = document.createElement(tag); n.textContent = text; return n }
// Share links, the same two everywhere.
function share(path, text) {
  const p = el('p', say('Share: ', 'فرستادن: ')), u = encodeURIComponent(SITE + path), t = encodeURIComponent(text);
  p.className = 'share';
  p.append(...[[say('WhatsApp', 'واتساپ'), `https://wa.me/?text=${t}%20${u}`], [say('Telegram', 'تلگرام'), `https://t.me/share/url?url=${u}&text=${t}`]].map(([name, href]) => { const a = el('a', name); a.href = href; return a }));
  return p;
}
const schoolPage = FA ? 'dental-school-fa.html' : 'dental-school.html';
document.querySelectorAll('.panel details[id]').forEach(d => d.querySelector('.a').append(share(`${schoolPage}#${d.id}`, d.querySelector('summary').textContent)));

function showAll() {
  document.querySelectorAll('.talk').forEach(box => {
    const mine = approved.filter(c => c.topic == box.dataset.topic);
    box.querySelector('.none').hidden = mine.length > 0;
    box.querySelector('.said').replaceChildren(...mine.map(c => {
      const li = document.createElement('li'), name = el('b', c.name), p = el('p', c.text);
      name.dir = p.dir = 'auto';
      const v = views[c.view];
      li.append(name, p);
      if (/^https?:\/\//i.test(c.link)) { const a = el('a', c.link); a.href = c.link; a.rel = 'nofollow ugc noopener'; a.dir = 'ltr'; li.append(a) }
      li.append(el('small', [v, c.date].filter(Boolean).join(', ')));
      return li;
    }));
  });
}
// Every entry reads: name, text, date (Mitra's order).
// All three follow the direction of the text, so a Persian entry lines up on the English page too.
const flow = text => /[\u0600-\u06ff]/.test(text) ? 'rtl' : 'ltr'; // also when it opens with an English name
function side(tag, text, dir, cls) { const n = el(tag, text); n.dir = dir; if (cls) n.className = cls; return n }
// Reader questions: each has a short code in its topic, and answers carry the same code.
function showAsks() {
  document.querySelectorAll('.asks').forEach(box => {
    const posts = approved.map(c => { const m = c.topic.match(ASK); return m && { ...c, kind: m[1], id: m[2] } }).filter(Boolean);
    const questions = posts.filter(p => p.kind == 'question').reverse();
    box.querySelector('.none').hidden = questions.length > 0;
    box.querySelector('.threads').replaceChildren(...questions.map(q => {
      const li = document.createElement('li'), h = el('h3', q.text), list = document.createElement('ul');
      li.id = `ask-${q.id}`; h.dir = flow(q.text); list.className = 'answers';
      list.append(...posts.filter(p => p.kind == 'answer' && p.id == q.id).map(a => {
        const item = document.createElement('li'), p = el('p', a.text);
        // Mitra's own answers are ticked in the sheet, which a visitor cannot do from the form.
        const mitra = a.view == 'mitra';
        const way = p.dir = flow(a.text);
        if (!mitra) { item.append(side('b', a.name, way, 'by'), p, side('small', a.date, way)); return item }
        const face = new Image(96, 96), said = document.createElement('div');
        face.src = 'img/mitra-face-2.jpg'; face.alt = '';
        item.className = 'mitra';
        said.append(side('b', say('Dr. Mitra Esmaili', 'دکتر میترا اسماعیلی'), way, 'by'), p, side('small', a.date, way));
        item.append(face, said);
        return item;
      }));
      const more = document.createElement('details'), form = box.querySelector('template').content.cloneNode(true);
      form.querySelectorAll('[id],[for]').forEach(n => ['id', 'for'].forEach(k => n.hasAttribute(k) && n.setAttribute(k, n.getAttribute(k).replace('{id}', q.id))));
      const f = form.querySelector('form');
      f.dataset.topic = `Dental school answer ${q.id}: ${q.text.replace(/\s+/g, ' ').slice(0, 80)}`;
      sendsTo(f, say('Thank you. Your answer was sent and will appear after review.', 'ممنون. جواب شما فرستاده شد و بعد از بررسی نمایش داده می‌شود.'));
      more.append(el('summary', say('Write an answer', 'جواب بنویسید')), form);
      li.append(side('b', q.name, h.dir, 'by'), h, side('small', q.date, h.dir));
      if (list.children.length) li.append(list);
      li.append(more, share(`${schoolPage}#ask-${q.id}`, q.text.replace(/\s+/g, ' ').slice(0, 200)));
      return li;
    }));
  });
}
if (COMMENTS.csv && document.querySelector('.talk, .asks')) fetch(COMMENTS.csv).then(r => r.ok ? r.text() : '').then(t => {
  approved = parseCsv(t).slice(1).filter(r => r.length > 5).map(([date, topic, name, view, text, link]) => ({ date, topic, name, view, text, link }));
  showAll(); showAsks();
  document.dispatchEvent(new Event('asks-shown'));
}).catch(() => {});

// Until the form is connected, say so instead of offering one that cannot send.
if (!COMMENTS.form) document.querySelectorAll('.talk').forEach(box => {
  box.querySelector('details').hidden = true;
  box.querySelector('.none').textContent = 'Comments open here soon.';
});
const code = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), n => (n % 36).toString(36)).join('');
function sendsTo(form, thanks) { form.addEventListener('submit', async ev => {
  ev.preventDefault();
  const note = form.querySelector('.note'), button = form.querySelector('button:not([type])'), f = new FormData(form);
  if (f.get('website')) return;
  const data = new URLSearchParams({ [COMMENTS.fields.topic]: form.dataset.topic || form.closest('.talk')?.dataset.topic || `Dental school question ${code()}` });
  for (const k of ['name', 'view', 'text', 'link']) data.set(COMMENTS.fields[k], f.get(k) ?? (k == 'view' ? (form.closest('.talk') ? 'comment' : 'question') : ''));
  button.disabled = true;
  try {
    if (PREVIEW) throw 0;
    await fetch(COMMENTS.form, { method: 'POST', mode: 'no-cors', body: data });
    form.reset();
    note.textContent = thanks;
  } catch (e) {
    note.textContent = PREVIEW ? say('Sending is off in this private version.', 'در این نسخه‌ی خصوصی فرستادن خاموش است.') : say('It was not sent. Check your connection and try again.', 'فرستاده نشد. اینترنتتان را چک کنید و دوباره بزنید.');
  }
  button.disabled = false;
}) }
document.querySelectorAll('.talk form').forEach(f => sendsTo(f, 'Thank you. Your comment was sent and will appear after review.'));
document.querySelectorAll('.asks > .in > details form').forEach(f => sendsTo(f, say('Thank you. Your question was sent and will appear after review.', 'ممنون. سوال شما فرستاده شد و بعد از بررسی نمایش داده می‌شود.')));

document.querySelectorAll('.addlink button').forEach(b => b.addEventListener('click', () => {
  const field = document.getElementById(b.getAttribute('aria-controls'));
  field.hidden = false; b.parentNode.hidden = true; field.querySelector('input').focus();
}));

// One-tap votes. They go to their own form, and a published tab counts them (columns: topic, yes, no).
// Without both links the vote stays hidden on the live site. A preview shows sample numbers and sends nothing.
const VOTES = {
  form: 'https://docs.google.com/forms/d/e/1FAIpQLScQrcx7UXH-s2ebbT0orIKuSAipWtdHb6FZUAkKqQM1IMEG9Q/formResponse',
  csv: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vT6qE5MveG8xJwzo--prZkhl7XLyRPh6jkYU0Tr9ZBedKy26iN2JgHmPNTj5dH1gI4U7fap4j4zBarQ/pub?gid=59423560&single=true&output=csv',
  fields: { topic: 'entry.614600724', vote: 'entry.1753052575' }
};
const store = { get: k => { try { return localStorage.getItem(k) } catch { return null } }, set: (k, v) => { try { localStorage.setItem(k, v) } catch {} } };
function votes(counts) {
  document.querySelectorAll('.vote').forEach(box => {
    const topic = box.dataset.topic, key = (PREVIEW ? 'preview-vote-' : 'vote-') + topic, buttons = [...box.querySelectorAll('button')], [yes, no] = counts[topic] || [0, 0];
    let mine = store.get(key), saved = !!mine; // a saved vote is already in the published count, give or take a few minutes
    const show = () => {
      buttons.forEach(b => b.setAttribute('aria-pressed', b.value == mine));
      if (!mine) return;
      const add = v => mine == v && (PREVIEW || !saved || !(yes + no)) ? 1 : 0, y = yes + add('yes'), n = no + add('no'), all = y + n, share = Math.round(100 * y / all);
      buttons.forEach(b => { const s = b.value == 'yes' ? share : 100 - share; b.style.setProperty('--share', s + '%'); b.textContent = `${b.value == 'yes' ? 'Yes' : 'No'} ${s}%`; b.disabled = !PREVIEW });
      box.querySelector('.tally').textContent = PREVIEW ? 'Sample numbers, only to show how it will look.' : `${all} ${all == 1 ? 'vote' : 'votes'}. Now tell us why, below.`;
    };
    buttons.forEach(b => b.addEventListener('click', async () => {
      if (mine && !PREVIEW) return;
      if (!PREVIEW) try { await fetch(VOTES.form, { method: 'POST', mode: 'no-cors', body: new URLSearchParams({ [VOTES.fields.topic]: topic, [VOTES.fields.vote]: b.value }) }) } catch { box.querySelector('.tally').textContent = 'Your vote was not sent. Try again.'; return }
      mine = b.value; store.set(key, mine); show();
    }));
    box.hidden = false; show();
  });
}
if (document.querySelector('.vote')) {
  if (PREVIEW) votes({ ai: [58, 41], ozempic: [37, 52], regrow: [64, 23], heart: [45, 30], fluoride: [33, 61], hydroxyapatite: [49, 44] });
  else if (VOTES.form && VOTES.csv) fetch(VOTES.csv).then(r => r.ok ? r.text() : '').then(t => votes(Object.fromEntries(parseCsv(t).slice(1).map(([topic, y, n]) => [topic, [+y || 0, +n || 0]])))).catch(() => {});
}
}

// The menu comes back as a bar at the top once the first one has scrolled away.
{
const first = document.querySelector('nav'), bar = document.createElement('div'), inner = first.cloneNode(true);
bar.className = 'bar'; bar.inert = true; bar.append(inner); document.body.prepend(bar);
new IntersectionObserver(([x]) => { const on = !x.isIntersecting && x.boundingClientRect.top < 0; bar.classList.toggle('on', on); bar.inert = !on }).observe(first);
inner.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
}

// Photo albums: swipe, use the arrows, or click the right or left half of a photo. Used on about.html.
document.querySelectorAll('.album').forEach(album => {
  const strip = album.querySelector('.slides'), slides = [...strip.children];
  const [prev, next] = album.querySelectorAll('.turn button'), count = album.querySelector('.turn span');
  const left = i => slides[i].offsetLeft - slides[0].offsetLeft;
  let at = 0, settled, check;
  const show = i => { at = i; prev.disabled = i == 0; next.disabled = i == slides.length - 1; count.textContent = `${i + 1} of ${slides.length}` };
  const nearest = () => slides.reduce((best, s, i) => Math.abs(left(i) - strip.scrollLeft) < Math.abs(left(best) - strip.scrollLeft) ? i : best, 0);
  const go = i => {
    if (i < 0 || i >= slides.length) return;
    show(i); // at once, so quick clicks each count
    strip.scrollTo({ left: left(i), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    // Some phones ignore a smooth scroll; then jump there instead.
    clearTimeout(check);
    check = setTimeout(() => { if (nearest() != i) strip.scrollLeft = left(i) }, 700);
  };
  strip.addEventListener('touchstart', () => clearTimeout(check), { passive: true });
  addEventListener('pageshow', () => show(nearest())); // a page the phone kept may come back already scrolled
  prev.addEventListener('click', () => go(at - 1));
  next.addEventListener('click', () => go(at + 1));
  strip.addEventListener('click', ev => {
    if (ev.target.tagName != 'IMG') return;
    const box = strip.getBoundingClientRect();
    go(at + (ev.clientX > box.left + box.width / 2 ? 1 : -1));
  });
  strip.addEventListener('scroll', () => { clearTimeout(settled); settled = setTimeout(() => { const i = nearest(); if (i != at) show(i) }, 120) }, { passive: true });
});

// The home page used to hold everything; old links to its parts still arrive at the right page.
const moved = { about: 'about.html', 'my-research': 'about.html#my-research', videos: 'contact.html#videos', work: 'before-after.html', research: 'research.html', contact: 'contact.html' }[location.hash.slice(1)];
if (moved && document.querySelector('.doors')) location.replace(moved);
// The videos used to be on the about page.
if (location.hash == '#videos' && !document.getElementById('videos')) location.replace('contact.html#videos');
