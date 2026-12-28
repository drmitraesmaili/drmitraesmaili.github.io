// Four tabs, a search box, and links that open the right tab and answer.
{
const fa = document.documentElement.lang == 'fa';
const panels = [...document.querySelectorAll('.panel')], tabs = [...document.querySelectorAll('.tabs a')];
const topics = [...document.querySelectorAll('.topic')], picks = [...document.querySelectorAll('.topics button')];
const topic = id => { topics.forEach(t => t.classList.toggle('on', t.id == 'topic-' + id)); picks.forEach(b => b.setAttribute('aria-pressed', b.dataset.topic == id)) };
picks.forEach(b => b.addEventListener('click', () => topic(b.dataset.topic)));
topic('study');
const show = jump => {
  const id = decodeURIComponent(location.hash.slice(1)), hit = id ? document.getElementById(id) : null, p = hit?.closest('.panel') || (/^ask-/.test(id) ? document.getElementById('questions') : panels[0]);
  panels.forEach(x => x.classList.toggle('on', x === p));
  tabs.forEach(t => t.hash === '#' + p.id ? t.setAttribute('aria-current', 'page') : t.removeAttribute('aria-current'));
  const inside = hit?.closest('.topic');
  if (inside) topic(inside.id.slice(6));
  if (hit?.matches('details')) hit.open = true;
  if (jump && hit) hit === p ? document.querySelector('.tabs').scrollIntoView() : hit.scrollIntoView();
};
document.documentElement.classList.add('js');
show(true);
addEventListener('load', () => show(true)); // again once everything has its final height
addEventListener('hashchange', () => show(true));
document.addEventListener('asks-shown', () => /^#ask-/.test(location.hash) && show(true)); // a shared reader question

// Search: people type a question in their own words, and the closest questions and routes come up.
// Words with the same meaning count as one, in English, Persian and Persian written in Latin letters.
const SAME = {
  cost: 'cost price expensive cheap tuition fee pay paid money afford هزینه خرج شهریه پول قیمت گران ارزان hazine hazineh kharj shahrie shahriye pool gheymat',
  scholarship: 'scholarship grant aid bursary بورسیه بورس کمک‌هزینه boorsie boorsiye bursie boorsieh',
  loan: 'loan borrow debt finance fund funding وام بدهی قرض vam',
  long: 'long year duration time سال زمان مدت طول sal zaman modat tool',
  exam: 'exam test امتحان آزمون emtehan azmoon',
  visa: 'visa passport immigration ویزا پاسپورت مهاجرت viza pasport mohajerat',
  greencard: 'greencard resident citizen اقامت مقیم گرین‌کارت شهروند eghamat',
  transfer: 'transfer switch انتقالی انتقال entegh enteghali enteghal',
  deadline: 'deadline date مهلت ددلاین تاریخ mohlat tarikh',
  iran: 'iran iranian foreign abroad international ایران ایرانی خارج خارجی khareji',
  bachelor: 'bachelor undergraduate لیسانس کارشناسی lisans',
  specialty: 'specialty specialist residency resident_doctor specialize ortho orthodontic endo perio prosthodontic تخصص متخصص رزیدنسی رزیدنت ارتودنسی takhasos takhasosi rezidensi',
  grade: 'grade gpa score average معدل نمره moadel nomre',
  public: 'public state دولتی dolati',
  private: 'private خصوصی khosoosi khososi',
  canada: 'canada canadian کانادا کانادایی kanada',
  usa: 'usa america american us آمریکا امریکا آمریکایی amrica amrika',
  toefl: 'toefl ielts english تافل آیلتس زبان انگلیسی zaban tafel',
  highschool: 'highschool دبیرستان کنکور konkoor konkur dabirestan',
  chance: 'chance competitive accept acceptance شانس قبولی قبول shans ghabooli ghabuli',
  license: 'license licence لایسنس مجوز layesens',
  course: 'course class prerequisite credit درس واحد پیش‌نیاز dars vahed',
  biology: 'biology major زیست‌شناسی رشته reshte',
  apply: 'apply application applying اپلای اقدام درخواست aplay apply',
  experience: 'experience تجربه سابقه tajrobe sabeghe',
  shadowing: 'shadow shadowing observe observing شدوئینگ شدو مشاهده shadoing',
  research: 'research پژوهش تحقیق tahghigh',
  volunteer: 'volunteer volunteering community داوطلبانه داوطلب davtalab davtalabane',
  start: 'start begin beginning شروع shoroo shoro',
};
const letters = t => t.toLowerCase().replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/[\u064b-\u0655]/g, '').replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[’']/g, '')
  .replace(/\u200c(ها|های|هایی|هایم|اش|ام|ای|ی|اند|است)(?![\u0600-\u06ff])/g, '').replace(/گرین[ \u200c]?کارت|green card/g, 'greencard').replace(/line of credit|credit line|خط اعتباری/g, 'loan').replace(/اوسپ/g, 'osap').replace(/high school/g, 'highschool').replace(/united states|\bu\.s\.?/g, 'usa');
const stem = w => /^[a-z]+$/.test(w) ? (w.length > 4 ? w.replace(/(ies)$/, 'y').replace(/(ing|ed|s)$/, '') : w.length > 3 ? w.replace(/s$/, '') : w) : w.length > 4 ? w.replace(/(هایی|های|ها|ی|م|ش)$/, '') : w;
const meaning = {};
for (const [k, list] of Object.entries(SAME)) for (const w of letters(list).split(' ')) meaning[stem(w.replace(/\u200c/g, ''))] = k;
const SKIP = new Set(letters('a an the is are am be do does did i my me you your we it in on at of to for from with and or if can could should would will have has need want get how what which when where who why much many there that this as into about become dentist dental dentistry school go take any all im ive از به در با را که و یا من ما شما تو این آن اون چی چه چقدر چند چطور چطوری چگونه کی کجا آیا است هست هستم باید می میشه میشود دارد دارم داره برای تا هم اگر اگه رو یک یه بشم شوم شدن دندانپزشک دندانپزشکی دندانپزشکی‌ دانشگاه کنم کنند باشم باشه خواهم میخوام میخواهم میتونم میتوانم az be dar ba ro ke va ya man ma shoma to in oon chi che cheghad cheghadr chand chetor chetori koja aya ast hast bayad mishe dare daram baraye ta ham age ye yek beshe besham mikhad mikham mitoonam konam dandanpezeshk dandanpezeshki daneshgah tool mikeshe mishe').split(' ').map(w => stem(w)));
const wordsOf = t => letters(t).replace(/\u200c/g, '').split(/[^\p{L}\p{N}]+/u).filter(w => w.length > 1).map(stem);
const read = t => wordsOf(t).map(w => meaning[w] || w);
const items = [];
const add = (id, where, q, body) => items.push({ id, where, q, title: new Set(read(q)), body: read(body).reduce((m, w) => m.set(w, (m.get(w) || 0) + 1), new Map()) });
panels.forEach(p => {
  const where = p.getAttribute('aria-label');
  p.querySelectorAll('.route').forEach(r => { const c = r.cloneNode(true); c.querySelectorAll('details').forEach(d => d.remove()); add(r.id, where, r.querySelector('h3').textContent, where + ' ' + c.textContent) });
  p.querySelectorAll('details[id]').forEach(d => { const route = d.closest('.route')?.querySelector('h3').textContent, place = route ? where + (fa ? '، ' : ', ') + route : where; add(d.id, place, d.querySelector('summary').textContent, place + ' ' + [...d.querySelectorAll('.a p')].map(x => x.textContent).join(' ')) });
});
const box = document.getElementById('find'), found = document.getElementById('found');
const has = (words, w) => { if (words.has(w)) return true; if (w.length < 4) return false; for (const x of words.keys()) if (x.startsWith(w)) return true; return false };
function closest(text) {
  const words = [...new Set(wordsOf(text).filter(w => meaning[w] || !SKIP.has(w)).map(w => meaning[w] || w))];
  const seen = words.map(w => [w, items.filter(x => has(x.title, w) || has(x.body, w)).length]).filter(([, n]) => n);
  if (!seen.length) return [];
  const all = items.map(x => ({ x, s: seen.reduce((s, [w, n]) => s + Math.log(1 + items.length / n) * (has(x.title, w) ? 4 : has(x.body, w) ? 1 + Math.min(.6, (x.body.get(w) || 0) / 10) : 0), 0) + (x.id.startsWith('q-') ? .3 : 0) }));
  all.sort((a, b) => b.s - a.s);
  return all.filter(h => h.s > .45 * all[0].s).slice(0, 6).map(h => h.x);
}
const askOthers = () => { // carry the question over to the form, so nobody types it twice
  found.hidden = true;
  const form = document.querySelector('.asks > .in > details');
  form.open = true; form.querySelector('textarea').value = box.value.trim();
};
const search = () => {
  const text = box.value.trim();
  found.hidden = text.length < 2;
  if (found.hidden) return;
  const hits = closest(text), last = document.createElement('a');
  last.href = '#ask'; last.className = 'other';
  last.textContent = hits.length ? (fa ? 'سوالم اینجا نیست، می‌خواهم از بقیه بپرسم' : 'My question is not here, let me ask others') : (fa ? 'جوابی پیدا نشد. سوالتان را از بقیه بپرسید' : 'No answer found yet. Ask the other readers');
  last.addEventListener('click', () => { askOthers(); if (location.hash == '#ask') show(true) });
  found.replaceChildren(...hits.map(x => {
    const a = document.createElement('a'), s = document.createElement('small');
    a.href = '#' + x.id; s.textContent = x.where; a.append(x.q, s);
    a.addEventListener('click', () => { found.hidden = true; if (location.hash == a.hash) show(true) });
    return a;
  }), last);
};
document.getElementById('go').addEventListener('click', () => { if (box.value.trim().length < 2) return box.focus(); search(); found.querySelector('a').click() });
box.addEventListener('input', search);
box.addEventListener('focus', search);
box.addEventListener('keydown', ev => { if (ev.key == 'Escape') found.hidden = true; if (ev.key == 'Enter') found.querySelector('a')?.click() });
document.addEventListener('click', ev => { if (!ev.target.closest('.find')) found.hidden = true });
}
