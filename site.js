{
// Comments: a Google Form receives them, and a published sheet tab lists the approved ones.
const COMMENTS = {
  form: 'https://docs.google.com/forms/d/e/1FAIpQLSebuzFCEjU_4iat90BvLzqaUaiMgPeVpe6pvRjRTTV_-0uT8Q/formResponse',
  csv: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vREIG5wtvB0AK7PrYoWZ-BoHscjfNAHkDeDGYJQ0VKARmPzgYsCsHWtSgqe8GuWRXMNCJXoPHVLiuBv/pub?gid=1324373755&single=true&output=csv',
  fields: { topic: 'entry.703391033', name: 'entry.774059827', view: 'entry.1942173045', text: 'entry.1784335424', link: 'entry.1348229213' }
};
const views = { agree: 'Agrees', disagree: 'Disagrees', question: 'Question' };
let approved = [];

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
function showAll() {
  document.querySelectorAll('.talk').forEach(box => {
    const mine = approved.filter(c => c.topic == box.dataset.topic);
    box.querySelector('.none').hidden = mine.length > 0;
    box.querySelector('.said').replaceChildren(...mine.map(c => {
      const li = document.createElement('li'), name = el('b', c.name), p = el('p', c.text);
      name.dir = p.dir = 'auto';
      const v = views[c.view];
      li.append(name, el('small', [v, c.date].filter(Boolean).join(', ')), p);
      if (/^https?:\/\//i.test(c.link)) { const a = el('a', c.link); a.href = c.link; a.rel = 'nofollow ugc noopener'; a.dir = 'ltr'; li.append(a) }
      return li;
    }));
  });
}
if (COMMENTS.csv && document.querySelector('.talk')) fetch(COMMENTS.csv).then(r => r.ok ? r.text() : '').then(t => {
  approved = parseCsv(t).slice(1).filter(r => r.length > 5).map(([date, topic, name, view, text, link]) => ({ date, topic, name, view, text, link }));
  showAll();
}).catch(() => {});

// Until the form is connected, say so instead of offering one that cannot send.
if (!COMMENTS.form) document.querySelectorAll('.talk').forEach(box => {
  box.querySelector('details').hidden = true;
  box.querySelector('.none').textContent = 'Comments open here soon.';
});
document.querySelectorAll('.talk form').forEach(form => form.addEventListener('submit', async ev => {
  ev.preventDefault();
  const note = form.querySelector('.note'), button = form.querySelector('button'), f = new FormData(form);
  if (f.get('website')) return;
  const data = new URLSearchParams({ [COMMENTS.fields.topic]: form.closest('.talk').dataset.topic });
  for (const k of ['name', 'view', 'text', 'link']) data.set(COMMENTS.fields[k], f.get(k));
  button.disabled = true;
  try {
    await fetch(COMMENTS.form, { method: 'POST', mode: 'no-cors', body: data });
    form.reset();
    note.textContent = 'Thank you. Your comment was sent and will appear after review.';
  } catch (e) {
    note.textContent = 'Your comment was not sent. Check your connection and try again.';
  }
  button.disabled = false;
}));
}

// Photo albums: swipe, or use the arrows.
document.querySelectorAll('.album').forEach(album => {
  const strip = album.querySelector('.slides'), slides = [...strip.children];
  const [prev, next] = album.querySelectorAll('button'), count = album.querySelector('.turn span');
  const left = i => slides[i].offsetLeft - slides[0].offsetLeft;
  let at = 0;
  const show = i => { at = i; prev.disabled = i == 0; next.disabled = i == slides.length - 1; count.textContent = `${i + 1} of ${slides.length}` };
  const nearest = () => slides.reduce((best, s, i) => Math.abs(left(i) - strip.scrollLeft) < Math.abs(left(best) - strip.scrollLeft) ? i : best, 0);
  const go = i => strip.scrollTo({ left: left(i), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  prev.addEventListener('click', () => go(Math.max(0, at - 1)));
  next.addEventListener('click', () => go(Math.min(slides.length - 1, at + 1)));
  strip.addEventListener('scroll', () => { const i = nearest(); if (i != at) show(i) }, { passive: true });
});
