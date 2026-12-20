import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <section className="section">
      <div className="wrap stack" style={{ minHeight: '50vh' }}>
        <p className="label">404</p>
        <h1 className="h1">This page doesn’t exist<span className="dot">.</span></h1>
        <p className="lede">The link may be old or mistyped.</p>
        <div className="row">
          <Link to="/" className="btn btn-primary">Home</Link>
          <Link to="/work" className="btn btn-secondary">Work</Link>
        </div>
      </div>
    </section>
  );
}
