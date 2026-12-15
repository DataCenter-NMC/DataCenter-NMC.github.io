import { draw } from './atlas.mjs';
import { viewer } from './demo.mjs';
import { lenses, panel, signature } from './evidence.mjs';

const app = JSON.parse(document.querySelector('#institute-data').textContent);
const home = document.querySelector('main.d');
const titles = ['Population health', 'Immunogenomics', 'Neuroimaging'];
const projects = ['/research/diagnostic-odyssey/', '/research/comparative-immunogenomics/', '/research/pet-enigma-workflow/'];
const link = (url, label, className = '') => `<a class="${className}" href="${url}">${label} →</a>`;

if (home) {
  const plate = home.querySelector('.signature');
  const choices = home.querySelector('.choices');
  const question = home.querySelector('#question');
  const figure = home.querySelector('.observatory figure');
  const illustrations = new Map();
  const buttons = [...choices.querySelectorAll('button')];
  function select(index) {
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', i === index));
    question.innerHTML = panel(index, projects[index], link);
    if (!illustrations.has(index)) {
      const canvas = document.createElement('canvas');
      canvas.setAttribute('aria-hidden', 'true');
      illustrations.set(index, canvas);
      draw(canvas, index, app);
    }
    figure.querySelector('canvas').replaceWith(illustrations.get(index));
    figure.querySelector('figcaption').textContent = 'Conceptual illustration · ' + lenses[index].caption;
  }
  draw(plate.querySelector('canvas'), 'signature');
  plate.querySelectorAll('button').forEach(button => { button.hidden = false; });
  signature(plate, titles);
  buttons.forEach((button, i) => { button.onclick = () => select(i); });
  select(0);
  choices.hidden = false;
}
document.querySelectorAll('.portfolio-row canvas').forEach((canvas, i) => draw(canvas, i, app));

for (const element of document.querySelectorAll('[data-walkthrough]')) {
  viewer(element, element.dataset.walkthrough === 'true');
}
if (location.hash) {
  document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
}

const filters = document.querySelector('.filters');
if (filters) {
  const groups = [...document.querySelectorAll('[data-output]')];
  const sections = [...new Set(groups.map(group => group.closest('.section')))];
  const buttons = [...filters.querySelectorAll('button')];
  filters.hidden = false;
  function filter(value) {
    for (const group of groups) group.hidden = value !== 'all' && value !== group.dataset.output;
    for (const section of sections) section.hidden = !section.querySelector('[data-output]:not([hidden])');
    buttons.forEach(button => button.setAttribute('aria-pressed', button.value === value));
    filters.querySelector('[role="status"]').textContent = groups.filter(group => !group.hidden).length + ' outputs';
  }
  buttons.forEach(button => { button.onclick = () => filter(button.value); });
  filter('all');
}
