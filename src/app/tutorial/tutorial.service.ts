import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { ProfileService } from '../pages/profile/profile.service';

export interface TutorialStep {
  id: string;
  route?: string;
  target?: string;
  menu?: 'games' | 'more'; // ouvre ce popup de la navbar pendant l'étape
}

const GAME_LINKS = '[data-tour="wordle"], [data-tour="memory"], [data-tour="guess-card"]';

export const TUTORIAL_STEPS: TutorialStep[] = [
  { id: 'welcome', route: '/home' },
  { id: 'saintOfDay', route: '/home', target: '[data-tour="saint-of-day"]' },
  { id: 'events', route: '/home', target: '[data-tour="events"]' },
  { id: 'dailyPack', route: '/packs', target: '[data-tour="daily-pack"]' },
  { id: 'collection', route: '/cards', target: '[data-tour="collection-grid"]' },
  { id: 'filters', route: '/cards', target: '[data-tour="collection-filters"]' },
  { id: 'levels', route: '/cards', target: '[data-tour="card-level"]' },
  { id: 'games', route: '/home', menu: 'games', target: GAME_LINKS },
  { id: 'wordle', route: '/home', menu: 'games', target: '[data-tour="wordle"]' },
  { id: 'memory', route: '/home', menu: 'games', target: '[data-tour="memory"]' },
  { id: 'guessCard', route: '/home', menu: 'games', target: '[data-tour="guess-card"]' },
  { id: 'shop', route: '/shop', target: '[data-tour="shop-content"]' },
  { id: 'profile', route: '/profile', target: '[data-tour="profile-card"]' },
  { id: 'friends', route: '/friends', target: '[data-tour="friends-page"]' },
  { id: 'end', route: '/home' },
];

@Injectable({ providedIn: 'root' })
export class TutorialService {
  private profiles = inject(ProfileService);
  private router = inject(Router);

  readonly index = signal(0);
  private active = signal(false);

  readonly total = computed(() => TUTORIAL_STEPS.length);
  readonly current = computed(() => (this.active() ? (TUTORIAL_STEPS[this.index()] ?? null) : null));
  readonly isFirst = computed(() => this.index() === 0);
  readonly isLast = computed(() => this.index() === TUTORIAL_STEPS.length - 1);

  /** Lu par la navbar pour ouvrir le popup "Plus". */
  readonly forceMenu = computed(() => this.current()?.menu ?? null);

  /** À appeler quand le joueur est connecté et son profil créé. */
  async startIfPending() {
    if (this.active()) return;
    try {
      const profile = await this.profiles.load();
      if (!profile.tutorialCompleted) this.start();
    } catch {
      /* pas de tuto si le profil est injoignable */
    }
  }

  /** Bouton "Revoir le tutoriel". */
  replay() {
    this.start();
  }

  start() {
    this.index.set(0);
    this.active.set(true);
    this.go(0);
  }

  next() {
    this.isLast() ? this.finish() : this.go(this.index() + 1);
  }
  prev() {
    if (!this.isFirst()) this.go(this.index() - 1);
  }

  async finish() {
    this.active.set(false);
    await this.router.navigateByUrl('/home');
    if (this.profiles.current()?.tutorialCompleted) return; // déjà enregistré (cas replay)
    try {
      await firstValueFrom(this.profiles.setTutorialCompleted(true));
    } catch {
      /* il sera simplement reproposé à la prochaine session */
    }
  }

  private go(i: number) {
    this.index.set(i);
    const route = TUTORIAL_STEPS[i].route;
    if (route && !this.router.url.startsWith(route)) this.router.navigateByUrl(route);
  }
}
