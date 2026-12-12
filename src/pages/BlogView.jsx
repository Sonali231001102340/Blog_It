import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, youtubeEmbed } from '../api.js';
import ConfirmDialog from '../components/ConfirmDialog.jsx';

export default function BlogView() {
  const { id } = useParams();
  const nav = useNavigate();
  const [blog, setBlog] = useState(null);
  const [error, setError] = useState('');
  const [asking, setAsking] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setBlog(null); setError('');
    api.get(id).then(setBlog).catch((e) => setError(e.response?.status === 404 ? 'Blog not found.' : e.message || 'Failed to load blog.'));
  }, [id]);

  const confirmDelete = async () => {
    setDeleting(true);
    try { await api.remove(id); nav('/'); }
    catch { setError('Could not delete the blog.'); setDeleting(false); setAsking(false); }
  };

  if (error) return <div className="msg error">⚠️ {error} <Link to="/">Back</Link></div>;
  if (!blog) return <div className="center"><div className="spinner" /><p>Loading blog…</p></div>;
  const embed = youtubeEmbed(blog.video);

  return (
    <article className="post">
      <Link to="/">← All blogs</Link>
      <span className="tag">{blog.category || 'General'}</span>
      <h1>{blog.title}</h1>
      <small>{blog.author} • {new Date(blog.date).toLocaleString()}</small>
      {blog.image && <img src={blog.image} alt={blog.title} />}
      <div className="content">{blog.content}</div>
      {blog.video && (embed
        ? <div className="video"><iframe src={embed} title="video" allowFullScreen /></div>
        : <video className="video" controls src={blog.video} />)}
      <div className="actions">
        <Link className="btn" to={`/edit/${blog.id}`}>Edit</Link>
        <button className="btn danger" onClick={() => setAsking(true)}>Delete</button>
      </div>

      {asking && (
        <ConfirmDialog
          title="Delete this blog?"
          text={`“${blog.title}” will be permanently removed.`}
          busy={deleting}
          onConfirm={confirmDelete}
          onCancel={() => setAsking(false)}
        />
      )}
    </article>
  );
}