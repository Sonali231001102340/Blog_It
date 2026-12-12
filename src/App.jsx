import { Routes, Route, NavLink, Link } from 'react-router-dom';
import Home from './pages/Home.jsx';
import BlogView from './pages/BlogView.jsx';
import BlogForm from './pages/BlogForm.jsx';

export default function App() {
  return (
    <>
      <div className="bg" />
      <header className="nav">
        <Link to="/" className="logo">✒️ InkWell</Link>
        <nav>
          <NavLink to="/" end>Blogs</NavLink>
          <NavLink to="/new" className="btn small">+ New Blog</NavLink>
        </nav>
      </header>
      <main className="container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/blog/:id" element={<BlogView />} />
          <Route path="/new" element={<BlogForm />} />
          <Route path="/edit/:id" element={<BlogForm />} />
          <Route path="*" element={<p className="msg">Page not found. <Link to="/">Go home</Link></p>} />
        </Routes>
      </main>
      <footer className="footer">Built with React • Axios • JSON Server</footer>
    </>
  );
}
