'use strict';

const DATA_URL = 'projects.json';
const SAVED_KEY = 'projects-json';
const TYPES = ['Android', 'iOS', 'Web', 'Tool'];
const STATUSES = ['Active', 'Paused', 'Idea'];

const state = { projects: [], query: '', type: 'All', status: 'All' };
const $ = (id) => document.getElementById(id);

// ---------- data ----------
function parse(text) {
  const data = JSON.parse(text);
  const list = Array.isArray(data) ? data : data.projects;
  return (list || []).filter((p) => p && p.name);
}

async function load() {
  // 1. Show the saved list first (fast, works offline).
  const saved = localStorage.getItem(SAVED_KEY);
  if (saved) {
    try { setProjects(parse(saved)); } catch { localStorage.removeItem(SAVED_KEY); }
  }
  // 2. Get the new list in the background.
  try {
    const res = await fetch(DATA_URL, { cache: 'no-cache' });
    if (!res.ok) throw new Error(res.status);
    const text = await res.text();
    const projects = parse(text);
    if (text !== saved) {
      localStorage.setItem(SAVED_KEY, text);
      setProjects(projects);
      if (saved) showNote('Updated');
    }
  } catch (err) {
    if (!saved) {
      $('count').textContent = 'Could not load projects.json. Check your connection or the JSON format.';
    }
  }
}

function setProjects(projects) {
  state.projects = projects;
  render();
}

// ---------- filters ----------
function buildChips(el, values, key) {
  el.innerHTML = '';
  ['All', ...values].forEach((v) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = v;
    b.setAttribute('aria-pressed', String(state[key] === v));
    b.addEventListener('click', () => {
      state[key] = v;
      el.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      render();
    });
    el.appendChild(b);
  });
}

function matches(p) {
  if (state.type !== 'All' && p.type !== state.type) return false;
  if (state.status !== 'All' && p.status !== state.status) return false;
  const q = state.query.trim().toLowerCase();
  if (!q) return true;
  const hay = [p.name, p.description, p.type, p.status, ...(p.tags || [])].join(' ').toLowerCase();
  return q.split(/\s+/).every((w) => hay.includes(w));
}

// ---------- render ----------
function colorFor(name) {
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) % 360;
  return `hsl(${h} 55% 45%)`;
}

function letterIcon(name) {
  const d = document.createElement('div');
  d.className = 'icon';
  d.style.background = colorFor(name);
  d.textContent = name.trim().charAt(0).toUpperCase();
  d.setAttribute('aria-hidden', 'true');
  return d;
}

function iconFor(p) {
  if (!p.icon) return letterIcon(p.name);
  const img = document.createElement('img');
  img.className = 'icon';
  img.src = p.icon;
  img.alt = '';
  img.loading = 'lazy';
  img.addEventListener('error', () => img.replaceWith(letterIcon(p.name)));
  return img;
}

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}

function card(p) {
  const li = el('li', 'card');

  const head = el('div', 'card-head');
  head.appendChild(iconFor(p));
  const title = el('div');
  const h2 = el('h2');
  if (p.url && /^https?:\/\//i.test(p.url)) {
    const a = el('a', 'title-link', p.name);
    a.href = p.url;
    h2.appendChild(a);
  } else {
    h2.textContent = p.name;
  }
  title.appendChild(h2);
  const meta = el('div', 'meta');
  if (p.type) meta.appendChild(el('span', 'badge', p.type));
  if (p.status) meta.appendChild(el('span', `badge status-${p.status.toLowerCase()}`, p.status));
  title.appendChild(meta);
  head.appendChild(title);
  li.appendChild(head);

  if (p.description) li.appendChild(el('p', 'desc', p.description));

  if (p.tags && p.tags.length) {
    const tags = el('div', 'tags');
    p.tags.forEach((t) => tags.appendChild(el('span', null, '#' + t)));
    li.appendChild(tags);
  }

  if (p.links && p.links.length) {
    const links = el('div', 'links');
    p.links.forEach((l) => {
      if (!l || !/^https?:\/\//i.test(l.url || '')) return;
      const a = el('a', null, l.label || 'Link');
      a.href = l.url;
      a.target = '_blank';
      a.rel = 'noopener';
      links.appendChild(a);
    });
    li.appendChild(links);
  }
  return li;
}

function render() {
  const shown = state.projects.filter(matches);
  const list = $('list');
  list.replaceChildren(...shown.map(card));
  $('empty').hidden = shown.length > 0 || state.projects.length === 0;
  $('count').textContent = `${shown.length} of ${state.projects.length} projects`;
}

// ---------- note ----------
let noteTimer;
function showNote(text, action) {
  const n = $('note');
  n.replaceChildren(document.createTextNode(text));
  if (action) {
    const b = el('button', null, action.label);
    b.type = 'button';
    b.addEventListener('click', action.run);
    n.appendChild(b);
  }
  n.hidden = false;
  clearTimeout(noteTimer);
  if (!action) noteTimer = setTimeout(() => { n.hidden = true; }, 3000);
}

// ---------- service worker ----------
function registerSW() {
  if (!('serviceWorker' in navigator)) return;
  navigator.serviceWorker.register('sw.js').then((reg) => {
    reg.addEventListener('updatefound', () => {
      const sw = reg.installing;
      sw.addEventListener('statechange', () => {
        if (sw.state === 'installed' && navigator.serviceWorker.controller) {
          showNote('New version ready.', { label: 'Reload', run: () => location.reload() });
        }
      });
    });
  }).catch(() => {});
}

// ---------- start ----------
buildChips($('type-filter'), TYPES, 'type');
buildChips($('status-filter'), STATUSES, 'status');
$('search').addEventListener('input', (e) => { state.query = e.target.value; render(); });
document.addEventListener('keydown', (e) => {
  if (e.key === '/' && document.activeElement !== $('search')) { e.preventDefault(); $('search').focus(); }
});
load();
registerSW();
