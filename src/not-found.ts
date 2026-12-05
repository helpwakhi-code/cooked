import { brand } from './content';

export function renderNotFoundPage() {
  return `
    <main class="not-found" aria-labelledby="not-found-title">
      <a class="not-found__brand" href="/" aria-label="Aris Attorneys at Law home">
        <img src="/brand/mark.svg" alt="Aris A monogram" width="46" height="46" />
        <span>ARIS <b>ATTORNEYS AT LAW</b></span>
      </a>
      <section class="not-found__content">
        <p class="not-found__eyebrow">Error 404 <span aria-hidden="true">·</span> Page not found</p>
        <h1 id="not-found-title">This chamber <em>isn’t here.</em></h1>
        <p>
          The page may have moved, or the address may be incomplete.
          Return to reception or read the full Aris site without the 3D tour.
        </p>
        <div class="not-found__actions">
          <a class="button-solid" href="/">
            <span>Return to reception</span>
            <span class="button-solid__arrow" aria-hidden="true">→</span>
          </a>
          <a class="button-quiet" href="/?view=reading">Read the full site</a>
        </div>
      </section>
      <footer class="not-found__footer">
        <span>© ${brand.year} ARIS · FICTIONAL PORTFOLIO CONCEPT</span>
        <span>COUNSEL WITH CONVICTION.</span>
      </footer>
    </main>`;
}
