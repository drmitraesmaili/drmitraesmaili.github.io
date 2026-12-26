{
const root = document.documentElement;
const say = (en, fa) => root.lang == 'fa' ? fa : en;

// Language
const relabel = () => document.querySelectorAll('option[data-en]').forEach(o => o.textContent = o.dataset[root.lang]);
relabel();
document.getElementById('lang').addEventListener('click', () => {
  const l = root.lang == 'fa' ? 'en' : 'fa';
  root.lang = l; root.dir = l == 'fa' ? 'rtl' : 'ltr';
  try { localStorage.setItem('lang', l) } catch (e) {}
  relabel(); showAll();
});

// Comments: a Google Form receives them, and a published sheet tab lists the approved ones.
const COMMENTS = { form: '', csv: '', fields: { topic: '', name: '', view: '', text: '', link: '' } };
const views = { agree: ['Agrees', 'موافق'], disagree: ['Disagrees', 'مخالف'], question: ['Question', 'سؤال'] };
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
      li.append(name, el('small', [v && say(...v), c.date].filter(Boolean).join(say(', ', '، '))), p);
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
  box.querySelector('.none .en').textContent = 'Comments open here soon.';
  box.querySelector('.none .fa').textContent = 'بخش نظرات به‌زودی باز می‌شود.';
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
    note.textContent = say('Thank you. Your comment was sent and will appear after review.', 'ممنون. نظر شما ارسال شد و پس از بررسی نمایش داده می‌شود.');
  } catch (e) {
    note.textContent = say('Your comment was not sent. Check your connection and try again.', 'نظر شما ارسال نشد. اینترنت خود را بررسی کنید و دوباره بفرستید.');
  }
  button.disabled = false;
}));
}
