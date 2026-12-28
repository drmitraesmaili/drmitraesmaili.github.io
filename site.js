{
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
// Reader questions: each has a short code in its topic, and answers carry the same code.
function showAsks() {
  document.querySelectorAll('.asks').forEach(box => {
    const posts = approved.map(c => { const m = c.topic.match(ASK); return m && { ...c, kind: m[1], id: m[2] } }).filter(Boolean);
    const questions = posts.filter(p => p.kind == 'question').reverse();
    box.querySelector('.none').hidden = questions.length > 0;
    box.querySelector('.threads').replaceChildren(...questions.map(q => {
      const li = document.createElement('li'), h = el('h3', q.text), list = document.createElement('ul');
      h.dir = 'auto'; list.className = 'answers';
      list.append(...posts.filter(p => p.kind == 'answer' && p.id == q.id).map(a => {
        const item = document.createElement('li'), p = el('p', a.text);
        p.dir = 'auto'; item.append(p, el('small', [a.name, a.date].filter(Boolean).join(', ')));
        return item;
      }));
      const more = document.createElement('details'), form = box.querySelector('template').content.cloneNode(true);
      form.querySelectorAll('[id],[for]').forEach(n => ['id', 'for'].forEach(k => n.hasAttribute(k) && n.setAttribute(k, n.getAttribute(k).replace('{id}', q.id))));
      const f = form.querySelector('form');
      f.dataset.topic = `Dental school answer ${q.id}: ${q.text.replace(/\s+/g, ' ').slice(0, 80)}`;
      sendsTo(f, 'Thank you. Your answer was sent and will appear after review.');
      more.append(el('summary', 'Write an answer'), form);
      li.append(h, el('small', [q.name, q.date].filter(Boolean).join(', ')));
      if (list.children.length) li.append(list);
      li.append(more);
      return li;
    }));
  });
}
if (COMMENTS.csv && document.querySelector('.talk, .asks')) fetch(COMMENTS.csv).then(r => r.ok ? r.text() : '').then(t => {
  approved = parseCsv(t).slice(1).filter(r => r.length > 5).map(([date, topic, name, view, text, link]) => ({ date, topic, name, view, text, link }));
  showAll(); showAsks();
}).catch(() => {});

// Until the form is connected, say so instead of offering one that cannot send.
if (!COMMENTS.form) document.querySelectorAll('.talk').forEach(box => {
  box.querySelector('details').hidden = true;
  box.querySelector('.none').textContent = 'Comments open here soon.';
});
const code = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), n => (n % 36).toString(36)).join('');
function sendsTo(form, thanks) { form.addEventListener('submit', async ev => {
  ev.preventDefault();
  const note = form.querySelector('.note'), button = form.querySelector('button'), f = new FormData(form);
  if (f.get('website')) return;
  const data = new URLSearchParams({ [COMMENTS.fields.topic]: form.dataset.topic || form.closest('.talk')?.dataset.topic || `Dental school question ${code()}` });
  for (const k of ['name', 'view', 'text', 'link']) data.set(COMMENTS.fields[k], f.get(k) ?? (k == 'view' ? 'question' : ''));
  button.disabled = true;
  try {
    await fetch(COMMENTS.form, { method: 'POST', mode: 'no-cors', body: data });
    form.reset();
    note.textContent = thanks;
  } catch (e) {
    note.textContent = 'It was not sent. Check your connection and try again.';
  }
  button.disabled = false;
}) }
document.querySelectorAll('.talk form').forEach(f => sendsTo(f, 'Thank you. Your comment was sent and will appear after review.'));
document.querySelectorAll('.asks > .in > details form').forEach(f => sendsTo(f, 'Thank you. Your question was sent and will appear after review.'));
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
