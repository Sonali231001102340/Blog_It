import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api, wordCount } from '../api.js';

const MAX = 1000;
const empty = { title: '', author: '', category: '', image: '', video: '', content: '' };

export default function BlogForm() {
  const { id } = useParams();
  const nav = useNavigate();
  const [form, setForm] = useState(empty);
  const [loading, setLoading] = useState(!!id);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) { setForm(empty); return; }
    api.get(id).then((b) => setForm({ ...empty, ...b }))
      .catch(() => setError('Could not load this blog.')).finally(() => setLoading(false));
  }, [id]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const words = wordCount(form.content);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.author.trim() || !form.content.trim()) return setError('Title, author and content are required.');
    if (words > MAX) return setError(`Content is limited to ${MAX} words (currently ${words}).`);
    setSaving(true); setError('');
    try {
      const saved = id ? await api.update(id, form) : await api.create(form);
      nav(`/blog/${saved.id}`);
    } catch { setError('Failed to save the blog. Please try again.'); setSaving(false); }
  };

  if (loading) return <div className="center"><div className="spinner" /><p>Loading…</p></div>;

  return (
    <form className="form" onSubmit={submit}>
      <h1>{id ? 'Edit Blog' : 'New Blog'}</h1>
      {error && <div className="msg error">⚠️ {error}</div>}
      <label>Title *<input value={form.title} onChange={set('title')} placeholder="Catchy title" /></label>
      <div className="row">
        <label>Author *<input value={form.author} onChange={set('author')} placeholder="Your name" /></label>
        <label>Category<input value={form.category} onChange={set('category')} placeholder="Tech, Travel…" /></label>
      </div>
      <label>Image URL<input value={form.image} onChange={set('image')} placeholder="https://…jpg" /></label>
      <label>Video URL (YouTube or .mp4)<input value={form.video} onChange={set('video')} placeholder="https://youtube.com/watch?v=…" /></label>
      {form.image && <img className="preview" src={form.image} alt="preview" onError={(e) => (e.target.style.display = 'none')} onLoad={(e) => (e.target.style.display = 'block')} />}
      <label>Content * <span className={words > MAX ? 'count over' : 'count'}>{words}/{MAX} words</span>
        <textarea rows="10" value={form.content} onChange={set('content')} placeholder="Write your story…" />
      </label>
      <div className="actions">
        <button className="btn" disabled={saving}>{saving ? 'Saving…' : id ? 'Update Blog' : 'Publish Blog'}</button>
        <button type="button" className="btn ghost" onClick={() => nav(-1)}>Cancel</button>
      </div>
    </form>
  );
}
