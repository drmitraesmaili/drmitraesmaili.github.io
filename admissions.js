// Three tabs. A link to a route opens the tab that holds it.
{
const panels = [...document.querySelectorAll('.panel')], tabs = [...document.querySelectorAll('.tabs a')];
const show = jump => {
  const id = location.hash.slice(1), hit = id ? document.getElementById(id) : null, p = hit?.closest('.panel') || panels[0];
  panels.forEach(x => x.classList.toggle('on', x === p));
  tabs.forEach(t => t.hash === '#' + p.id ? t.setAttribute('aria-current', 'page') : t.removeAttribute('aria-current'));
  if (jump && hit) hit === p ? document.querySelector('.tabs').scrollIntoView() : hit.scrollIntoView();
};
document.documentElement.classList.add('js');
show(true);
addEventListener('load', () => show(true)); // again once everything has its final height
addEventListener('hashchange', () => show(true));
}
