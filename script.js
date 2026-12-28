'use strict';
const select = selector => document.querySelector(selector);
const theme = select('#theme');
function applyTheme(light) {
  document.documentElement.classList.toggle('light', light);
  theme.setAttribute('aria-label', light ? 'Switch to dark mode' : 'Switch to light mode');
  theme.querySelector('use').setAttribute('href', light ? '#moon' : '#sun');
}
try { applyTheme(localStorage.getItem('appearance') === 'light'); } catch {}
theme.onclick = () => {
  const light = !document.documentElement.classList.contains('light');
  applyTheme(light);
  try { localStorage.setItem('appearance', light ? 'light' : 'dark'); } catch {}
};

const menu = select('#menu');
const nav = select('#nav');
function showMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
  menu.textContent = open ? '×' : '☰';
}
menu.onclick = () => {
  showMenu(!nav.classList.contains('open'));
  if (nav.classList.contains('open')) nav.querySelector('a').focus();
};
nav.onclick = () => showMenu(false);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    showMenu(false);
    menu.focus();
  }
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('header')) showMenu(false);
});

const motion = select('#motion');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
function pauseFlow(paused) {
  select('#flow').classList.toggle('paused', paused);
  motion.textContent = paused ? '▶' : 'Ⅱ';
  motion.setAttribute('aria-label', paused ? 'Play animation' : 'Pause animation');
}
pauseFlow(reduced.matches);
reduced.addEventListener('change', () => pauseFlow(reduced.matches));
motion.onclick = () => pauseFlow(!select('#flow').classList.contains('paused'));

document.querySelectorAll('.diagram').forEach(diagram => {
  const steps = diagram.dataset.steps.split('|');
  diagram.setAttribute('role', 'img');
  diagram.setAttribute('aria-label', 'Architecture: ' + steps.join(' to ') +
    (diagram.dataset.side ? '. Backend integration: ' + diagram.dataset.side : ''));
  steps.forEach((step, index) => {
    const node = document.createElement('div');
    node.textContent = step;
    if (index === 1 && diagram.dataset.side) {
      const integration = document.createElement('span');
      integration.textContent = '↔ ' + diagram.dataset.side;
      node.append(integration);
    }
    diagram.append(node);
  });
});

// Set file to the relative path after uploading the PDF. Use the issue date printed on it.
// Example path: 'assets/docs/codec-offer-letter.pdf'. Empty entries stay hidden.
const documents = [
  {group:'Resume', file:''}, // assets/docs/resume.pdf
  {group:'Internships', title:'Java Internship Offer Letter', issuer:'Codec Technologies', date:'', file:''}, // assets/docs/codec-offer-letter.pdf
  {group:'Internships', title:'Java Internship Completion Certificate', issuer:'Codec Technologies', date:'', file:''}, // assets/docs/codec-completion.pdf
  {group:'Internships', title:'Cloud Internship Offer Letter', issuer:'Acmegrade', date:'', file:''}, // assets/docs/acmegrade-offer-letter.pdf
  {group:'Internships', title:'Cloud Internship Completion Certificate', issuer:'Acmegrade', date:'', file:''}, // assets/docs/acmegrade-completion.pdf
  {group:'Certifications', title:'Java Certificate', issuer:'', date:'', file:''}, // assets/docs/java-certificate.pdf
  {group:'Certifications', title:'Flutter Certificate', issuer:'', date:'', file:''} // assets/docs/flutter-certificate.pdf
];

// Check just the header. Some static hosts return an HTML error page with status 200.
async function available(doc) {
  if (!doc.file || (doc.group !== 'Resume' && !(doc.title && doc.issuer && doc.date))) return false;
  try {
    const response = await fetch(doc.file, {headers:{Range:'bytes=0-4'}});
    if (!response.ok || !response.body) return false;
    const reader = response.body.getReader();
    let header = '';
    while (header.length < 5) {
      const {value, done} = await reader.read();
      if (done) break;
      header += new TextDecoder().decode(value.subarray(0, 5 - header.length));
    }
    await reader.cancel();
    return header === '%PDF-';
  } catch { return false; }
}
async function renderDocuments() {
  const checks = await Promise.all(documents.map(available));
  const visible = documents.filter((_, i) => checks[i]);
  const resume = visible.find(doc => doc.group === 'Resume');
  if (resume) {
    select('#resume').href = resume.file;
    select('#resume').hidden = false;
  }
  const section = select('#documents');
  for (const group of ['Internships','Certifications']) {
    const cards = visible.filter(doc => doc.group === group);
    if (!cards.length) continue;
    section.hidden = false;
    const heading = document.createElement('h3');
    heading.textContent = group;
    section.append(heading);
    for (const doc of cards) {
      const card = document.createElement('div');
      card.className = 'doc';
      const info = document.createElement('div');
      const name = document.createElement('h4');
      name.textContent = doc.title;
      const byline = document.createElement('p');
      byline.textContent = doc.issuer + ' · ' + doc.date;
      info.append(name, byline);
      const link = document.createElement('a');
      link.href = doc.file;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = 'View ↗';
      link.setAttribute('aria-label', 'View ' + doc.title + ' (PDF, new tab)');
      card.append(info, link);
      section.append(card);
    }
  }
}
renderDocuments();
