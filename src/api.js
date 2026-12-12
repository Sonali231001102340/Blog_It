import axios from 'axios';
import seed from '../db.json';

// Dev: JSON Server on :3001. Production: set VITE_API_URL to use a hosted JSON Server,
// otherwise the app automatically uses browser localStorage (works on Netlify, no backend).
const BASE = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:3001' : '');
const http = axios.create({ baseURL: BASE, timeout: 6000 });
const KEY = 'inkwell_blogs';
let mode = BASE ? 'api' : 'local';
export const getMode = () => mode;

const read = () => {
  try { const d = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(d)) return d; } catch { /* ignore */ }
  localStorage.setItem(KEY, JSON.stringify(seed.blogs));
  return [...seed.blogs];
};
const write = (d) => localStorage.setItem(KEY, JSON.stringify(d));
const wait = (ms = 450) => new Promise((r) => setTimeout(r, ms));

async function run(remote, local) {
  if (mode === 'api') {
    try { return (await remote()).data; }
    catch (e) { if (e.response) throw e; mode = 'local'; } // network down -> fall back
  }
  await wait();
  return local();
}
const sameId = (a, b) => String(a) === String(b);

export const api = {
  list: () => run(() => http.get('/blogs'), () => read().sort((a, b) => new Date(b.date) - new Date(a.date))),
  get: (id) => run(() => http.get(`/blogs/${id}`), () => {
    const b = read().find((x) => sameId(x.id, id));
    if (!b) throw new Error('Blog not found');
    return b;
  }),
  create: (blog) => {
    const data = { ...blog, date: new Date().toISOString() };
    return run(() => http.post('/blogs', data), () => {
      const b = { ...data, id: Date.now() };
      write([b, ...read()]);
      return b;
    });
  },
  update: (id, blog) => run(() => http.put(`/blogs/${id}`, { ...blog, id }), () => {
    const all = read().map((x) => (sameId(x.id, id) ? { ...blog, id: x.id } : x));
    write(all);
    return all.find((x) => sameId(x.id, id));
  }),
  remove: (id) => run(() => http.delete(`/blogs/${id}`), () => {
    write(read().filter((x) => !sameId(x.id, id)));
    return {};
  }),
};

export const wordCount = (t) => (t.trim() ? t.trim().split(/\s+/).length : 0);
export const youtubeEmbed = (u) => {
  const m = (u || '').match(/(?:youtu\.be\/|v=|embed\/)([\w-]{11})/);
  return m ? `https://www.youtube.com/embed/${m[1]}` : null;
};
