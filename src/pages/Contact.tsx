import { PROFILE } from '../content/profile';
import { CopyEmail, ExternalLink, Icon, resumeHref } from '../components/ui';

export default function Contact() {
  return (
    <section className="section">
      <div className="wrap split" style={{ gridTemplateColumns: undefined }}>
        <div className="stack">
          <p className="label">Contact</p>
          <h1 className="h1">Let’s talk about the work</h1>
          <p className="lede">For roles, internships, freelance projects or questions about a case file. Email is the fastest route.</p>
        </div>
        <div className="stack" style={{ gap: 'var(--s7)' }}>
          <div className="panel stack">
            <p className="label">Email</p>
            <p className="mono" style={{ fontSize: 'clamp(16px, 2vw, 22px)', overflowWrap: 'anywhere' }}>{PROFILE.email}</p>
            <div className="row">
              <a className="btn btn-primary" href={`mailto:${PROFILE.email}?subject=${encodeURIComponent('Hello from your portfolio')}`}><Icon name="mail" /> Write an email</a>
              <CopyEmail email={PROFILE.email} />
            </div>
            <p className="meta">The button opens your own email app. If it doesn’t, copy the address above.</p>
          </div>
          <dl className="facts">
            <div><dt>GitHub</dt><dd><ExternalLink href={PROFILE.github}>github.com/awaisiqbal-dev</ExternalLink> · <ExternalLink href={PROFILE.githubSecondary}>Awaisiqbal-Code</ExternalLink></dd></div>
            <div><dt>LinkedIn</dt><dd><ExternalLink href={PROFILE.linkedin}>Awais Iqbal</ExternalLink></dd></div>
            <div><dt>Résumé</dt><dd><a href={resumeHref(PROFILE.resume)} target="_blank" rel="noopener">PDF, one page <span className="sr-only">(opens in a new tab)</span></a> · <a href={resumeHref(PROFILE.resumeDocx)} download>Word (.docx)</a></dd></div>
            <div><dt>Location</dt><dd>{PROFILE.location}</dd></div>
          </dl>
          <p className="meta">There is no contact form: messages go straight to Awais’s inbox, so nothing is stored by this site.</p>
        </div>
      </div>
    </section>
  );
}
