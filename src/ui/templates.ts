import {
  about,
  contactCopy,
  contactDetails,
  serviceCategories,
  stations,
  type Station,
  type StationId,
} from '../content';

const titleMarkup: Record<StationId, string> = {
  home: 'Counsel <em>with conviction.</em>',
  about: 'A practice built <em>on clarity.</em>',
  corporate: 'Structure <em>that stands.</em>',
  litigation: 'Advocacy <em>with poise.</em>',
  contracts: 'Every clause, <em>considered.</em>',
  'case-management': 'Every matter, <em>in order.</em>',
  consultations: 'A considered <em>first step.</em>',
  contact: 'Begin <em>a conversation.</em>',
};

export function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function formField(
  prefix: string,
  name: string,
  label: string,
  options: {
    type?: string;
    autocomplete?: string;
    placeholder?: string;
    required?: boolean;
    textarea?: boolean;
    span?: string;
  } = {},
) {
  const id = `${prefix}-${name}`;
  const required = options.required ?? true;
  const requiredMark = required ? ' <span aria-hidden="true">*</span>' : '';
  const attributes = options.textarea
    ? `rows="3" placeholder="${options.placeholder ?? ''}"`
    : `type="${options.type ?? 'text'}" autocomplete="${options.autocomplete ?? 'off'}" placeholder="${options.placeholder ?? ''}" /`;
  const tag = options.textarea ? 'textarea' : 'input';
  return `
    <div class="field">
      <label for="${id}">${escapeHtml(label)}${requiredMark}</label>
      <${tag}
        id="${id}"
        name="${name}"
        ${attributes}
        ${required ? 'required aria-required="true"' : ''}
        aria-describedby="${id}-error"
      >${options.textarea ? '</textarea>' : ''}
      <p class="field__error" id="${id}-error" data-error-for="${name}"></p>
    </div>`;
}

export function enquiryFormMarkup(prefix: string, sourcePage: string) {
  return `
  <form class="enquiry-form" data-enquiry-form data-source="${escapeHtml(sourcePage)}" novalidate>
    <div class="form-row">
      ${formField(prefix, 'fullName', 'Full name', {
        autocomplete: 'name',
        placeholder: 'Your full name',
      })}
      ${formField(prefix, 'email', 'Email address', {
        type: 'email',
        autocomplete: 'email',
        placeholder: 'you@company.com',
      })}
    </div>
    <div class="form-row">
      ${formField(prefix, 'phone', 'Phone number', {
        type: 'tel',
        autocomplete: 'tel',
        placeholder: 'Your contact number',
      })}
      <div class="field">
        <label for="${prefix}-service">Service category <span aria-hidden="true">*</span></label>
        <select id="${prefix}-service" name="service" required aria-required="true" aria-describedby="${prefix}-service-error">
          <option value="" selected disabled>Select an area</option>
          ${serviceCategories
            .map((category) => `<option value="${escapeHtml(category)}">${escapeHtml(category)}</option>`)
            .join('')}
        </select>
        <p class="field__error" id="${prefix}-service-error" data-error-for="service"></p>
      </div>
    </div>
    ${formField(prefix, 'message', 'How can we help?', {
      textarea: true,
      placeholder: 'Tell us briefly about the matter.',
    })}
    <div class="honeypot" aria-hidden="true">
      <label for="${prefix}-website">Website</label>
      <input id="${prefix}-website" name="website" type="text" tabindex="-1" autocomplete="off" />
    </div>
    <div class="form-foot">
      <p class="form-privacy">Your details are used only to respond to this enquiry.</p>
      <button class="submit-button" type="submit">
        <span>Submit enquiry</span>
        <span class="submit-button__arrow" aria-hidden="true">→</span>
      </button>
    </div>
    <p class="form-status" data-form-status role="status" aria-live="polite"></p>
  </form>`;
}

function contactDetailsMarkup() {
  return `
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
    </dl>`;
}

function servicePanelMarkup(station: Station, index: number) {
  // The contract studio opens to the left of the camera path, so its panel
  // sits on the right to keep the records wall and mascot in view.
  const panelSides: Record<string, 'left' | 'right'> = { contracts: 'right' };
  const side = panelSides[station.id] ?? (index % 2 === 0 ? 'left' : 'right');
  const next = stations[index + 1];
  const note = station.note ? `<p class="scene-note">${escapeHtml(station.note)}</p>` : '';
  const action = next
    ? `<button class="panel-action" type="button" data-go="${next.id}">
        <span>Continue to ${escapeHtml(next.navLabel)}</span>
        <span class="panel-action__arrow" aria-hidden="true"></span>
      </button>`
    : '';
  return `
  <section
    class="scene-panel scene-panel--${side}"
    data-panel="${station.id}"
    aria-labelledby="panel-title-${station.id}"
    aria-hidden="true"
  >
    <p class="panel-kicker">
      <span class="panel-kicker__index">${escapeHtml(station.sceneNumber)}</span>
      <span class="panel-kicker__stage">${escapeHtml(station.stage)}</span>
    </p>
    <h2 class="scene-title" id="panel-title-${station.id}">${titleMarkup[station.id]}</h2>
    <p class="scene-intro">${escapeHtml(station.intro)}</p>
    <ul class="service-list" aria-label="${escapeHtml(station.eyebrow)} services">
      ${station.items
        .map(
          (item, itemIndex) => `
        <li>
          <span class="service-list__no" aria-hidden="true">${String(itemIndex + 1).padStart(2, '0')}</span>
          <span>${escapeHtml(item)}</span>
        </li>`,
        )
        .join('')}
    </ul>
    ${note}
    ${action}
  </section>`;
}

export function homePanelMarkup() {
  return `
  <section class="scene-panel scene-panel--home" data-panel="home" aria-labelledby="panel-title-home" aria-hidden="true">
    <div class="home-grid">
      <div>
        <p class="panel-kicker">
          <span class="panel-kicker__index">01</span>
          <span class="panel-kicker__stage">Reception · Aris Attorneys at Law</span>
        </p>
        <h1 class="home-lettering" id="panel-title-home">
          <span>Counsel</span>
          <em>with conviction.</em>
        </h1>
      </div>
      <div class="home-copy">
        <p class="panel-kicker"><span class="panel-kicker__stage">A fictional law firm portfolio concept</span></p>
        <p>
          Legal counsel for businesses and individuals — corporate law, disputes, contracts and case management.
        </p>
        <div class="home-services" aria-label="Our service areas">
          <span>Corporate Law</span>
          <span>Litigation</span>
          <span>Contracts</span>
          <span>Consultations</span>
          <span>Case Management</span>
        </div>
        <div class="home-actions">
          <button class="button-solid" type="button" data-go="about">
            <span>Enter the chambers</span>
            <span class="button-solid__arrow" aria-hidden="true">→</span>
          </button>
          <button class="button-quiet" type="button" data-go="contact">Request a consultation</button>
        </div>
      </div>
    </div>
  </section>`;
}

export function aboutPanelMarkup() {
  return `
  <section class="scene-panel scene-panel--about" data-panel="about" aria-labelledby="panel-title-about" aria-hidden="true">
    <div class="info-board">
      <div class="board-head">
        <div class="board-brand">
          <img src="/brand/mark.svg" alt="" width="30" height="30" />
          <span>ARIS ATTORNEYS AT LAW</span>
        </div>
        <span class="board-ref">REF. 02 — FIRM PROFILE</span>
      </div>
      <h2 class="board-title" id="panel-title-about">A practice built <em>on clarity.</em></h2>
      <div class="board-grid">
        <div class="board-cell">
          <h3>Who we are <span>01</span></h3>
          <p>${escapeHtml(about.whoWeAre)}</p>
        </div>
        <div class="board-cell">
          <h3>Our approach <span>02</span></h3>
          <p>${escapeHtml(about.approach)}</p>
        </div>
        <div class="board-cell">
          <h3>Mission <span>03</span></h3>
          <p class="board-mission">“${escapeHtml(about.mission)}”</p>
        </div>
        <div class="board-cell">
          <h3>Vision <span>04</span></h3>
          <p>${escapeHtml(about.vision)}</p>
        </div>
      </div>
      <p class="board-foot"><strong>Values.</strong> ${escapeHtml(about.values)}</p>
      <p class="board-foot"><strong>Publication note.</strong> ${escapeHtml(about.fictionNote)}</p>
    </div>
  </section>`;
}

export function contactPanelMarkup() {
  return `
  <section class="scene-panel scene-panel--contact" data-panel="contact" aria-labelledby="panel-title-contact" aria-hidden="true">
    <div class="contact-folder">
      <div class="folder-label">
        <span>Enquiry file · AR-08</span>
        <span>ARIS ATTORNEYS AT LAW</span>
      </div>
      <h2 id="panel-title-contact">Begin <em>a conversation.</em></h2>
      <p class="contact-intro">${escapeHtml(contactCopy.intro)}</p>
      ${contactDetailsMarkup()}
      ${enquiryFormMarkup('tour', 'cinematic')}
      <p class="contact-owner-note">${escapeHtml(contactCopy.fictionNotice)}</p>
    </div>
  </section>`;
}

export function scenePanelsMarkup() {
  return [
    homePanelMarkup(),
    aboutPanelMarkup(),
    ...stations
      .filter((station) => station.id !== 'home' && station.id !== 'about' && station.id !== 'contact')
      .map((station) => servicePanelMarkup(station, stations.indexOf(station))),
    contactPanelMarkup(),
  ].join('\n');
}

export function railMarkup() {
  return stations
    .map(
      (station) => `
    <li>
      <button type="button" data-go="${station.id}" aria-label="${escapeHtml(station.navLabel)} — ${escapeHtml(station.stage)}">
        <span class="tour-rail__label">${escapeHtml(station.navLabel)}</span>
        <span class="tour-rail__no">${escapeHtml(station.sceneNumber)}</span>
      </button>
    </li>`,
    )
    .join('');
}

export function menuMarkup() {
  return stations
    .map(
      (station) => `
    <li>
      <button class="menu-link" type="button" data-go="${station.id}">
        <span class="menu-link__no">${escapeHtml(station.sceneNumber)}</span>
        <span class="menu-link__label">${escapeHtml(station.navLabel)}</span>
        <span class="menu-link__stage">${escapeHtml(station.stage)}</span>
        <svg class="menu-link__icon" viewBox="0 0 20 20" aria-hidden="true">
          <path d="M3 10h13M10 4l6 6-6 6" />
        </svg>
      </button>
    </li>`,
    )
    .join('');
}
