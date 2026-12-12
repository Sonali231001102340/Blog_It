import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, getMode } from '../api.js';
import ConfirmDialog from '../components/ConfirmDialog.jsx';

export default function Home() {
  const [blogs, setBlogs] = useState([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [target, setTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = () => {
    setLoading(true); setError('');
    api.list().then(setBlogs)
      .catch((e) => setError(e.message || 'Failed to load blogs'))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await api.remove(target.id);
      setBlogs((b) => b.filter((x) => x.id !== target.id));
      setNotice(`“${target.title}” was deleted.`);
      setTimeout(() => setNotice(''), 3500);
    } catch {
      setError('Could not delete the blog. Please try again.');
    }
    setDeleting(false);
    setTarget(null);
  };

  const term = q.toLowerCase();
  const shown = blogs.filter((b) =>
    [b.title, b.content, b.author, b.category].join(' ').toLowerCase().includes(term));

  return (
    <section>
      <div className="hero">
        <h1>Stories worth sharing</h1>
        <p>Create, read, update and delete blogs with text, images and video.</p>
        <input className="search" placeholder="🔍 Search by keyword…" value={q}
          onChange={(e) => setQ(e.target.value)} />
        {!loading && !error && (
          <small className="badge">
            Storage: {getMode() === 'api' ? 'JSON Server API' : 'Browser localStorage'} • {shown.length} blog(s)
          </small>
        )}
      </div>

      {notice && <div className="msg success">✅ {notice}</div>}
      {loading && <div className="center"><div className="spinner" /><p>Loading blogs…</p></div>}
      {error && <div className="msg error">⚠️ {error} <button className="btn small" onClick={load}>Retry</button></div>}
      {!loading && !error && shown.length === 0 && (
        <div className="msg">{blogs.length === 0 ? 'No blogs available yet.' : `No blogs match “${q}”.`}{' '}
          <Link to="/new">Write the first one →</Link></div>
      )}

      <div className="grid">
        {shown.map((b, i) => (
          <article className="card" key={b.id} style={{ animationDelay: `${i * 80}ms` }}>
            {b.image ? <img src={b.image} alt={b.title} loading="lazy" onError={(e) => (e.target.style.display = 'none')} />
              : <div className="ph">✒️</div>}
            <div className="card-body">
              <span className="tag">{b.category || 'General'}</span>
              <h3>{b.title}</h3>
              <p>{b.content.slice(0, 110)}{b.content.length > 110 ? '…' : ''}</p>
              <small>{b.author} • {new Date(b.date).toLocaleDateString()}</small>
              <div className="actions">
                <Link className="btn small" to={`/blog/${b.id}`}>View</Link>
                <Link className="btn small ghost" to={`/edit/${b.id}`}>Edit</Link>
                <button className="btn small danger" onClick={() => setTarget(b)}>Delete</button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {target && (
        <ConfirmDialog
          title="Delete this blog?"
          text={`“${target.title}” will be permanently removed.`}
          busy={deleting}
          onConfirm={confirmDelete}
          onCancel={() => setTarget(null)}
        />
      )}
    </section>
  );
}