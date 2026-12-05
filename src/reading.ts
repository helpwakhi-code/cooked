import { about, brand, contactCopy, contactDetails, stations } from './content';
import { enquiryFormMarkup, escapeHtml } from './ui/templates';

const serviceTitles: Record<string, string> = {
  corporate: 'Structure <em>that stands.</em>',
  litigation: 'Advocacy <em>with poise.</em>',
  contracts: 'Every clause, <em>considered.</em>',
  'case-management': 'Every matter, <em>in order.</em>',
  consultations: 'A considered <em>first step.</em>',
};

export function renderReadingSite() {
  const services = stations.filter((station) => Boolean(serviceTitles[station.id]));

  return `
  <header class="reading-header">
    <a class="reading-brand" href="#reading-top" aria-label="Aris Attorneys at Law reading view home">
      <img src="/brand/mark.svg" alt="" width="34" height="34" />
      <span>ARIS <b>ATTORNEYS AT LAW</b></span>
    </a>
    <nav class="reading-nav" aria-label="Reading view sections">
      <a href="#reading-about">About</a>
      <a href="#reading-corporate">Corporate</a>
      <a href="#reading-litigation">Litigation</a>
      <a href="#reading-contracts">Contracts</a>
      <a href="#reading-case-management">Case Management</a>
      <a href="#reading-consultations">Consultations</a>
      <a href="#reading-contact">Contact</a>
    </nav>
    <div class="reading-actions">
      <button class="quiet-button reading-tour-button" type="button" data-open-cinema>
        <svg class="quiet-button__icon" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M2 3.5h12v9H2zM5 6l3 2-3 2zM10 6h2M10 8h2M10 10h2" />
        </svg>
        <span>Open 3D tour</span>
      </button>
    </div>
  </header>

  <div id="reading-top" tabindex="-1"></div>

  <section class="reading-hero" aria-labelledby="reading-title">
    <div>
      <div class="reading-hero__brand">
        <img src="/brand/mark.svg" alt="Aris A monogram" width="70" height="70" />
        <div>
          <p>ARIS ATTORNEYS AT LAW</p>
          <span>${escapeHtml(brand.tagline)}</span>
        </div>
      </div>
      <h1 id="reading-title">Counsel <em>with conviction.</em></h1>
    </div>
    <div class="reading-hero__copy">
      <p>
        A fictional law firm for businesses and individuals — corporate law, disputes, contracts and
        case management, with clarity at its centre.
      </p>
      <div class="reading-hero__links">
        <a class="button-solid" href="#reading-about">
          <span>About the practice</span>
          <span class="button-solid__arrow" aria-hidden="true">→</span>
        </a>
        <a class="button-quiet" href="#reading-contact">Request a consultation</a>
      </div>
    </div>
  </section>

  <div class="reading-notice" role="note">
    <p>
      ${escapeHtml(about.fictionNote)} This text-first view carries the same firm information,
      service notes and enquiry form as the 3D tour.
    </p>
  </div>

  <section class="reading-section" id="reading-about" aria-labelledby="reading-about-title">
    <div class="reading-section__head">
      <p class="reading-section__no">02 — About</p>
      <h2 id="reading-about-title">A practice built <em>on clarity.</em></h2>
      <p>${escapeHtml(about.whoWeAre)}</p>
    </div>
    <div class="reading-about-grid">
      <article class="reading-about-card">
        <h3>Who we are</h3>
        <p>${escapeHtml(about.whoWeAre)}</p>
      </article>
      <article class="reading-about-card">
        <h3>Our approach</h3>
        <p>${escapeHtml(about.approach)}</p>
      </article>
      <article class="reading-about-card">
        <h3>Mission</h3>
        <p class="reading-mission">“${escapeHtml(about.mission)}”</p>
      </article>
      <article class="reading-about-card">
        <h3>Vision</h3>
        <p>${escapeHtml(about.vision)}</p>
      </article>
      <article class="reading-about-card">
        <h3>Values</h3>
        <p>${escapeHtml(about.values)}</p>
      </article>
    </div>
  </section>

  ${services
    .map((station, index) => {
      const dark = index % 2 === 1 ? ' reading-section--dark' : '';
      return `
    <section class="reading-section${dark}" id="reading-${station.id}" aria-labelledby="reading-${station.id}-title">
      <div class="reading-section__head">
        <p class="reading-section__no">${escapeHtml(station.sceneNumber)} — ${escapeHtml(station.eyebrow)}</p>
        <h2 id="reading-${station.id}-title">${serviceTitles[station.id]}</h2>
        <p>${escapeHtml(station.intro)}</p>
      </div>
      <div class="reading-services">
        <ul class="reading-service-list" aria-label="${escapeHtml(station.navLabel)} services">
          ${station.items
            .map(
              (item, itemIndex) =>
                `<li><span aria-hidden="true">${String(itemIndex + 1).padStart(2, '0')}</span>${escapeHtml(item)}</li>`,
            )
            .join('')}
        </ul>
        <div class="reading-service-copy">
          <p>${escapeHtml(station.intro)}</p>
          ${station.note ? `<p class="scene-note">${escapeHtml(station.note)}</p>` : ''}
        </div>
      </div>
    </section>`;
    })
    .join('')}

  <section class="reading-section" id="reading-contact" aria-labelledby="reading-contact-title">
    <div class="reading-contact">
      <div class="reading-contact__copy">
        <p class="reading-section__no">08 — Contact</p>
        <h2 id="reading-contact-title">Begin <em>a conversation.</em></h2>
        <p>${escapeHtml(contactCopy.intro)}</p>
        <dl class="contact-details">
          <div>
            <dt>Telephone</dt>
            <dd><a href="tel:${escapeHtml(contactDetails.phoneHref)}">${escapeHtml(contactDetails.phone)}</a></dd>
          </div>
          <div>
            <dt>Email</dt>
            <dd><a href="mailto:${escapeHtml(contactDetails.email)}">${escapeHtml(contactDetails.email)}</a></dd>
          </div>
          <div>
            <dt>Location</dt>
            <dd>${escapeHtml(contactDetails.location)}</dd>
          </div>
          <div>
            <dt>Hours</dt>
            <dd>${escapeHtml(contactDetails.hours)}</dd>
          </div>
        </dl>
        <p class="scene-note">${escapeHtml(contactCopy.fictionNotice)}</p>
      </div>
      <div class="reading-form-card">
        <p class="folder-label">
          <span>Enquiry file · AR-08</span>
          <span>ARIS ATTORNEYS AT LAW</span>
        </p>
        <h3>Tell us about the matter.</h3>
        ${enquiryFormMarkup('read', 'reading-view')}
        <p class="contact-owner-note">${escapeHtml(contactCopy.fictionNotice)}</p>
      </div>
    </div>
  </section>

  <footer class="reading-footer">
    <div class="reading-footer__brand">
      <img src="/brand/mark.svg" alt="" width="28" height="28" />
      <span>ARIS <b>ATTORNEYS AT LAW</b></span>
    </div>
    <p>© ${brand.year} ARIS · FICTIONAL PORTFOLIO CONCEPT</p>
    <button class="quiet-button reading-tour-button" type="button" data-open-cinema>
      <svg class="quiet-button__icon" viewBox="0 0 16 16" aria-hidden="true">
        <path d="M2 3.5h12v9H2zM5 6l3 2-3 2zM10 6h2M10 8h2M10 10h2" />
      </svg>
      <span>Open 3D tour</span>
    </button>
  </footer>`;
}
