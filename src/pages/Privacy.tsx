import { Link } from 'react-router-dom';

export default function Privacy() {
  return (
    <section className="section">
      <div className="wrap split">
        <div className="stack">
          <p className="label">Privacy</p>
          <h1 className="h1">What this site does with data</h1>
          <p className="meta">Last updated 19 December 2026</p>
        </div>
        <div className="stack prose">
          <h2 className="h3">Nothing is collected by default</h2>
          <p>The site sets no cookies, runs no analytics and has no accounts. Pages are static files.</p>
          <h2 className="h3" style={{ marginTop: 24 }}>Demos run in your browser</h2>
          <p>The <Link to="/lab">Proof Lab</Link> demos calculate everything locally on synthetic data. What you type is not sent anywhere and disappears when you leave the page. Demo scores are illustrative and say nothing about real admissions.</p>
          <h2 className="h3" style={{ marginTop: 24 }}>Ask</h2>
          <p>The <Link to="/ask">Ask</Link> page searches a fixed set of public case-file text in your browser. No AI service is connected, and questions are not stored or logged. If an AI service is connected in future, this page will say which provider is used and whether anything is retained before it is switched on.</p>
          <h2 className="h3" style={{ marginTop: 24 }}>What is never shown</h2>
          <p>No student, employee, customer or client records appear anywhere. Screenshots come from the projects’ own demo instances seeded with fictional people, and are labelled with their source.</p>
          <h2 className="h3" style={{ marginTop: 24 }}>Contact</h2>
          <p>Emailing Awais uses your own email app; the site never sees the message.</p>
        </div>
      </div>
    </section>
  );
}
