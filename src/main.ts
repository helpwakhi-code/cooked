import './styles.css';
import { SiteInterface } from './ui/interface';
import { initEnquiryForms } from './ui/enquiry';
import { renderReadingSite } from './reading';
import type { Experience } from './experience';
import { stations } from './content';
import { renderNotFoundPage } from './not-found';

const currentPath = window.location.pathname.replace(/\/+$/, '') || '/';

if (currentPath !== '/' && currentPath !== '/index.html') {
  const app = document.querySelector<HTMLElement>('#app');
  if (!app) throw new Error('Application container missing.');
  app.innerHTML = renderNotFoundPage();
  document.body.classList.add('is-not-found');
  document.title = 'Page not found | Aris Attorneys at Law';
  const description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
  if (description) {
    description.content = 'This Aris page could not be found. Return to reception or read the full firm site.';
  }
  const skipLink = document.querySelector<HTMLAnchorElement>('.skip-link');
  if (skipLink) {
    skipLink.href = '#not-found-title';
    skipLink.textContent = 'Skip to page content';
  }
} else {

const readingSite = document.querySelector<HTMLElement>('#reading-site');
if (!readingSite) throw new Error('Reading site container missing.');
readingSite.innerHTML = renderReadingSite();

const reduceMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const startInReadingView = new URLSearchParams(window.location.search).get('view') === 'reading';
let readingMode = startInReadingView;
let experience: Experience | null = null;
let experienceReady = false;
let startingExperience = false;
let savedScroll = 0;
let cinemaRevealed = false;
let currentStation = 'home';
let hashTimer = 0;
const hashStation = () => stations.find((s) => s.id === window.location.hash.slice(1))?.id;

const ui = new SiteInterface({
  onNavigate: (id) => {
    if (!experience || readingMode) return;
    experience.goToStation(id);
  },
  onToggleReading: () => {
    void toggleReading();
  },
  onOpenCinema: () => {
    void openCinema();
  },
  onMenuPause: (paused) => {
    if (readingMode) return;
    experience?.setPaused(paused);
  },
});
ui.init();
initEnquiryForms();
if (startInReadingView) {
  ui.activateReading();
  ui.hideLoader();
} else {
  document.body.classList.add('is-locked');
}

function webglAvailable() {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(window.WebGL2RenderingContext && canvas.getContext('webgl2'));
  } catch {
    return false;
  }
}

const hasWebGL = webglAvailable();

function hideOpenCinemaButtons() {
  document.querySelectorAll<HTMLElement>('[data-open-cinema]').forEach((button) => {
    button.hidden = true;
  });
}

function enterReading(focus = true) {
  if (readingMode) return;
  readingMode = true;
  savedScroll = window.scrollY;
  experience?.setPaused(true);
  experience?.releaseScroll();
  ui.activateReading();
  window.scrollTo({ top: 0, behavior: 'auto' });
  if (focus) {
    window.requestAnimationFrame(() => {
      readingSite?.querySelector<HTMLElement>('#reading-top')?.focus({ preventScroll: true });
    });
  }
}

function leaveReading() {
  readingMode = false;
  ui.deactivateReading();
}

async function openCinema() {
  if (!hasWebGL) {
    ui.toastMessage('The 3D tour is unavailable in this browser. You are viewing the reading version.');
    return;
  }

  if (!experience) {
    if (startingExperience) return;
    ui.hideWebglUnavailable();
    const wasReading = readingMode;
    if (wasReading) {
      readingMode = false;
      ui.deactivateReading();
    }
    ui.loader.hidden = false;
    ui.loader.style.display = '';
    ui.loader.style.opacity = '1';
    ui.loader.style.visibility = 'visible';
    ui.loader.classList.remove('is-failed');
    document.body.classList.add('is-locked');
    ui.setLoading('Preparing the chambers', 0.02);
    await initExperience();
    if (readingMode) return;
    if (experienceReady) {
      ui.hideLoader();
      ui.revealCinema();
      cinemaRevealed = true;
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
    return;
  }

  leaveReading();
  experience.restoreScroll();
  experience.setPaused(false);
  ui.hideWebglUnavailable();
  if (!cinemaRevealed) {
    ui.revealCinema();
    cinemaRevealed = true;
  }
  window.requestAnimationFrame(() => {
    window.scrollTo({ top: savedScroll, behavior: 'auto' });
  });
}

async function toggleReading() {
  if (readingMode) {
    await openCinema();
  } else {
    enterReading();
    ui.toastMessage('Reading view. All company information and the enquiry form are available here.');
  }
}

async function initExperience() {
  if (experience || startingExperience) return;
  startingExperience = true;
  try {
    const { startExperience } = await import('./experience');
    experience = await startExperience({
      canvas: document.querySelector<HTMLCanvasElement>('#scene-canvas')!,
      onProgress: (label, fraction) => ui.setLoading(label, fraction),
      onReady: () => {
        experienceReady = true;
        if (!readingMode) {
          ui.hideLoader();
          ui.revealCinema();
          cinemaRevealed = true;
        }
      },
      onStationChange: (id) => {
        currentStation = id;
        ui.setStation(id);
        window.clearTimeout(hashTimer);
        hashTimer = window.setTimeout(() => {
          const url = id === 'home' ? window.location.pathname + window.location.search : `#${id}`;
          window.history.replaceState(null, '', url);
        }, 700);
      },
      onProgressChange: (progress) => ui.setProgress(progress),
      onPerformanceFallback: () => {
        console.info('[ARIS] switching to reading view after sustained low frame rate');
        experienceReady = false;
        experience?.destroy();
        experience = null;
        ui.showWebglUnavailable(
          'The 3D tour is running slowly on this device. Switch to reading view for the complete site and enquiry form.',
          'A lighter view will work better.',
        );
        hideOpenCinemaButtons();
      },
      onFatal: (error) => {
        console.error('[ARIS]', error);
        experienceReady = false;
        experience?.destroy();
        experience = null;
        ui.setLoadingFailed('The 3D chambers could not be opened.');
        ui.hideLoader();
        ui.showWebglUnavailable(
          'This device could not start the 3D tour. The complete Aris site and enquiry form remain available in reading view.',
        );
        hideOpenCinemaButtons();
      },
    });
    const linked = hashStation();
    if (linked && linked !== 'home') experience.goToStation(linked);
  } catch (error) {
    console.error('[ARIS]', error);
    ui.setLoadingFailed('The 3D chambers could not be opened.');
    ui.hideLoader();
    ui.showWebglUnavailable(
      'This device could not start the 3D tour. The complete Aris site and enquiry form remain available in reading view.',
    );
    hideOpenCinemaButtons();
  } finally {
    startingExperience = false;
  }
}

function startReducedMotionView() {
  readingMode = true;
  ui.setLoading('Reduced motion preference detected', 0.7);
  window.setTimeout(() => {
    ui.setLoading('Preparing the reading view', 1);
    ui.hideLoader();
    hideOpenCinemaButtons();
    document.body.classList.remove('is-locked');
    ui.activateReading();
    window.scrollTo({ top: 0, behavior: 'auto' });
    window.setTimeout(() => {
      readingSite?.querySelector<HTMLElement>('#reading-top')?.focus({ preventScroll: true });
    }, 300);
  }, 180);
}

document.addEventListener('keydown', (event) => {
  if (readingMode || !experience) return;
  const target = event.target as HTMLElement | null;
  if (target?.closest('input, select, textarea, button, a')) return;
  if (event.key === 'Home') {
    event.preventDefault();
    experience.goHome();
  }
});

window.addEventListener('hashchange', () => {
  const id = hashStation();
  if (id && id !== currentStation && experience && !readingMode) experience.goToStation(id);
});

reduceMotionQuery.addEventListener?.('change', (event) => {
  if (event.matches && !readingMode) {
    enterReading();
    ui.toastMessage('Reduced motion is enabled. The reading view is now open.');
  }
});

if (startInReadingView) {
  // The 404 page offers this explicit, text-first destination.
} else if (reduceMotionQuery.matches) {
  startReducedMotionView();
} else if (!hasWebGL) {
  ui.setLoading('Checking graphics support', 0.4);
  window.setTimeout(() => {
    ui.setLoading('Opening the reading view', 0.9);
    ui.hideLoader();
    hideOpenCinemaButtons();
    document.body.classList.remove('is-locked');
    ui.showWebglUnavailable(
      'This device or browser could not start the 3D tour. The full Aris site and enquiry form remain available in reading view.',
    );
  }, 220);
} else {
  void initExperience().then(() => {
    if (!experienceReady && !readingMode) {
      hideOpenCinemaButtons();
    }
  });
}

window.addEventListener('pagehide', () => {
  experience?.destroy();
  experience = null;
});
}
