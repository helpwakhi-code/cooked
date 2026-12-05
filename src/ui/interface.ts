import { gsap } from 'gsap';
import { brand, stations } from '../content';
import { menuMarkup, railMarkup, scenePanelsMarkup } from './templates';

interface InterfaceOptions {
  onNavigate: (id: string) => void;
  onToggleReading: () => void;
  onOpenCinema: () => void;
  onMenuPause: (paused: boolean) => void;
}

export class SiteInterface {
  private options: InterfaceOptions;
  private currentStation = 'home';
  private menuOpen = false;
  private lastFocus: HTMLElement | null = null;
  private progress = 0;
  private cueDismissed = false;

  readonly loader: HTMLElement;
  readonly loaderFill: HTMLElement;
  readonly loaderStatus: HTMLElement;
  readonly loaderPercent: HTMLElement;
  readonly loaderBar: HTMLElement;
  readonly cinema: HTMLElement;
  readonly readingSite: HTMLElement;
  readonly panels: HTMLElement;
  readonly rail: HTMLElement;
  readonly menu: HTMLElement;
  readonly menuToggle: HTMLButtonElement;
  readonly menuClose: HTMLButtonElement;
  readonly sceneNumber: HTMLElement;
  readonly sceneStage: HTMLElement;
  readonly toast: HTMLElement;
  readonly notice: HTMLElement;
  readonly scrollCue: HTMLElement;
  readonly scrollCueLabel: HTMLElement;

  constructor(options: InterfaceOptions) {
    this.options = options;
    const get = <T extends Element>(selector: string) => {
      const element = document.querySelector<T>(selector);
      if (!element) throw new Error(`Missing required element: ${selector}`);
      return element;
    };
    this.loader = get<HTMLElement>('#loading-screen');
    this.loaderFill = get<HTMLElement>('#loader-fill');
    this.loaderStatus = get<HTMLElement>('#loader-status');
    this.loaderPercent = get<HTMLElement>('#loader-percent');
    this.loaderBar = get<HTMLElement>('#loader-bar');
    this.cinema = get<HTMLElement>('#cinema');
    this.readingSite = get<HTMLElement>('#reading-site');
    this.panels = get<HTMLElement>('#scene-panels');
    this.rail = get<HTMLElement>('#rail-list');
    this.menu = get<HTMLElement>('#scene-menu');
    this.menuToggle = get<HTMLButtonElement>('#menu-toggle');
    this.menuClose = get<HTMLButtonElement>('#menu-close');
    this.sceneNumber = get<HTMLElement>('#scene-number');
    this.sceneStage = get<HTMLElement>('#scene-stage');
    this.toast = get<HTMLElement>('#toast');
    this.notice = get<HTMLElement>('#webgl-notice');
    this.scrollCue = get<HTMLElement>('#scroll-cue');
    this.scrollCueLabel = get<HTMLElement>('#scroll-cue-label');
  }

  init() {
    this.panels.innerHTML = scenePanelsMarkup();
    this.rail.innerHTML = railMarkup();
    this.menu.querySelector('.scene-menu__list')!.innerHTML = menuMarkup();
    const year = document.querySelector('#year');
    if (year) year.textContent = String(brand.year);

    document.addEventListener('click', (event) => {
      const target = event.target as HTMLElement | null;
      if (!target) return;
      const nav = target.closest<HTMLElement>('[data-go]');
      if (nav) {
        const id = nav.dataset.go;
        if (id) {
          this.closeMenu();
          this.options.onNavigate(id);
        }
        return;
      }
      if (target.closest('[data-open-cinema]')) {
        this.options.onOpenCinema();
        return;
      }
      if (target.closest('[data-close-menu]')) {
        this.closeMenu();
        return;
      }
      if (target.closest('#reading-toggle') || target.closest('#reading-toggle-footer')) {
        this.options.onToggleReading();
        return;
      }
      if (target.closest('#continue-reading')) {
        this.options.onToggleReading();
      }
    });

    document.querySelector('.skip-link')?.addEventListener('click', (event) => {
      event.preventDefault();
      this.options.onToggleReading();
    });

    this.menuToggle.addEventListener('click', () => {
      if (this.menuOpen) this.closeMenu();
      else this.openMenu();
    });
    this.menuClose.addEventListener('click', () => this.closeMenu());

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && this.menuOpen) {
        this.closeMenu();
        return;
      }
      if (!this.menuOpen || event.key !== 'Tab') return;
      const focusables = this.menu.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      );
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });

    this.setStation('home', false);
  }

  setLoading(label: string, fraction: number) {
    const percent = Math.round(Math.min(1, Math.max(0, fraction)) * 100);
    this.loaderStatus.textContent = label;
    this.loaderPercent.textContent = String(percent).padStart(2, '0');
    this.loaderFill.style.width = `${percent}%`;
    this.loaderBar.setAttribute('aria-valuenow', String(percent));
    this.loaderBar.setAttribute('aria-valuetext', label);
  }

  setLoadingFailed(message: string) {
    this.loader.classList.add('is-failed');
    this.loaderStatus.textContent = message;
    this.loaderPercent.textContent = '—';
    const foot = this.loader.querySelector<HTMLElement>('.loader__foot');
    if (foot) foot.textContent = 'The reading view remains available.';
  }

  hideLoader() {
    this.loader.setAttribute('aria-busy', 'false');
    // A compositor transition is more resilient than a JS tween: the loader
    // still clears even if the first compiled frame takes the main thread.
    this.loader.classList.add('is-leaving');
    window.setTimeout(() => {
      if (!this.loader.classList.contains('is-leaving')) return;
      this.loader.hidden = true;
      this.loader.style.display = 'none';
    }, 950);
  }

  revealCinema() {
    this.cinema.hidden = false;
    document.body.classList.remove('is-locked');
    this.cinema.classList.add('is-revealed');
  }

  showWebglUnavailable(message?: string, heading?: string) {
    this.cinema.hidden = false;
    this.cinema.classList.add('is-revealed');
    document.body.classList.add('has-webgl-notice');
    document.body.classList.remove('is-locked');
    this.notice.hidden = false;
    if (heading) {
      const title = this.notice.querySelector<HTMLElement>('.webgl-notice__card h2');
      if (title) title.textContent = heading;
    }
    if (message) {
      const copy = this.notice.querySelector<HTMLElement>('.webgl-notice__card p:not(.eyebrow)');
      if (copy) copy.textContent = message;
    }
  }

  hideWebglUnavailable() {
    document.body.classList.remove('has-webgl-notice');
    this.notice.hidden = true;
  }

  activateReading() {
    document.body.classList.add('is-reading');
    document.body.classList.remove('is-locked');
    this.cinema.hidden = true;
    this.readingSite.hidden = false;
    this.closeMenu();
  }

  deactivateReading() {
    document.body.classList.remove('is-reading');
    this.readingSite.hidden = true;
    this.cinema.hidden = false;
  }

  setStation(id: string, animate = true) {
    const station = stations.find((entry) => entry.id === id) ?? stations[0];
    const changed = this.currentStation !== station.id;
    this.currentStation = station.id;
    this.sceneNumber.textContent = station.sceneNumber;
    this.sceneStage.textContent = station.stage;

    this.panels.querySelectorAll<HTMLElement>('[data-panel]').forEach((panel) => {
      const active = panel.dataset.panel === station.id;
      panel.classList.toggle('is-active', active);
      panel.setAttribute('aria-hidden', String(!active));
      panel.inert = !active;
    });

    this.rail.querySelectorAll<HTMLButtonElement>('button[data-go]').forEach((button) => {
      button.classList.toggle('is-active', button.dataset.go === station.id);
      button.setAttribute('aria-current', button.dataset.go === station.id ? 'step' : 'false');
    });
    const activeOnRight = Boolean(
      this.panels.querySelector(
        '.scene-panel.is-active:is(.scene-panel--right, .scene-panel--contact)',
      ),
    );
    document.body.classList.toggle('has-right-panel', activeOnRight);
    this.menu.querySelectorAll<HTMLButtonElement>('.menu-link').forEach((button) => {
      button.classList.toggle('is-active', button.dataset.go === station.id);
    });

    if (animate && changed) {
      const activePanel = this.panels.querySelector<HTMLElement>('.scene-panel.is-active');
      const title = activePanel?.querySelector<HTMLElement>('.scene-title, .home-lettering, .board-title');
      if (title) {
        gsap.fromTo(
          title,
          { y: 16, opacity: 0.2 },
          { y: 0, opacity: 1, duration: 0.85, ease: 'power3.out' },
        );
      }
    }
  }

  setStationFromProgress(progress: number) {
    let nearest = stations[0];
    let distance = Infinity;
    stations.forEach((station) => {
      const value = Math.abs(progress - station.progress);
      if (value < distance) {
        nearest = station;
        distance = value;
      }
    });
    if (nearest.id !== this.currentStation) this.setStation(nearest.id);
  }

  setProgress(progress: number) {
    this.progress = progress;
    if (!this.cueDismissed && progress > 0.045) {
      this.cueDismissed = true;
      gsap.to(this.scrollCue, { autoAlpha: 0, duration: 0.5 });
    } else if (this.cueDismissed && progress < 0.02) {
      this.cueDismissed = false;
      gsap.to(this.scrollCue, { autoAlpha: 1, duration: 0.5 });
    }
    if (progress > 0.78) {
      this.scrollCueLabel.textContent = 'Continue to client care';
    } else if (progress > 0.53) {
      this.scrollCueLabel.textContent = 'Continue through the chambers';
    } else if (progress > 0.1) {
      this.scrollCueLabel.textContent = 'Scroll to continue';
    } else {
      this.scrollCueLabel.textContent = 'Scroll to enter the chambers';
    }
  }

  openMenu() {
    if (this.menuOpen) return;
    this.menuOpen = true;
    this.lastFocus = document.activeElement as HTMLElement | null;
    this.menu.hidden = false;
    this.menuToggle.setAttribute('aria-expanded', 'true');
    this.menuToggle.setAttribute('aria-label', 'Close scene menu');
    this.options.onMenuPause(true);
    this.menuClose.focus();
  }

  closeMenu() {
    if (!this.menuOpen) return;
    this.menuOpen = false;
    this.menu.hidden = true;
    this.menuToggle.setAttribute('aria-expanded', 'false');
    this.menuToggle.setAttribute('aria-label', 'Open scene menu');
    this.options.onMenuPause(false);
    this.lastFocus?.focus();
  }

  toastMessage(message: string) {
    this.toast.textContent = message;
    this.toast.classList.add('is-visible');
    window.setTimeout(() => this.toast.classList.remove('is-visible'), 4200);
  }

  setReadingToggleLabel() {
    return;
  }
}
