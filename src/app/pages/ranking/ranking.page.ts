import { NgTemplateOutlet } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonButtons, IonContent, IonHeader, IonIcon, IonTitle, IonToolbar } from '@ionic/angular';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { addIcons } from 'ionicons';
import { grid, helpCircle, trophy } from 'ionicons/icons';
import { GameKey, GlobalLeaderboard, RankingService } from './ranking.service';
import { NavbarComponent } from '../../shared/navbar/navbar.component';
import { UserAvatarComponent } from '../../shared/user-avatar/user-avatar.component';
import { ProfileService } from '../profile/profile.service';
import { fmtDuration } from '../minigames/minigame.model';

@Component({
  selector: 'app-ranking',
  standalone: true,
  imports: [
    TranslocoPipe,
    RouterLink,
    NgTemplateOutlet,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonIcon,
    IonButtons,
    NavbarComponent,
    UserAvatarComponent,
  ],
  templateUrl: './ranking.page.html',
  styleUrls: ['./ranking.page.scss'],
})
export class RankingPage implements OnInit {
  private api = inject(RankingService);
  private profiles = inject(ProfileService);
  private i18n = inject(TranslocoService);

  private static readonly SUFFIXES: Record<string, Record<string, string>> = {
    fr: { one: 'er', other: 'e' },
    en: { one: 'st', two: 'nd', few: 'rd', other: 'th' },
    es: { other: '.º' },
  };

  /** 1 → "1er" (fr), "1st" (en), "1.º" (es) */
  ordinal(n: number): string {
    const lang = (this.i18n.getActiveLang() || 'fr').slice(0, 2);
    const category = new Intl.PluralRules(lang, { type: 'ordinal' }).select(n);
    const suffixes = RankingPage.SUFFIXES[lang] ?? RankingPage.SUFFIXES['en'];
    return `${n}${suffixes[category] ?? suffixes['other']}`;
  }

  readonly games: GameKey[] = ['WORDLE', 'MEMORY', 'GUESS_CARD'];
  // ADAPTER : remplace par tes icônes custom si tu en as pour Memory / Devine la carte
  readonly icon: Record<GameKey, string> = {
    WORDLE: 'custom-wordle',
    MEMORY: 'custom-memory',
    GUESS_CARD: 'custom-guess-card',
  };
  time = fmtDuration;

  data = signal<GlobalLeaderboard | null>(null);
  loading = signal(true);

  private myPseudo = computed(() => this.profiles.current()?.pseudo);

  constructor() {
    addIcons({ trophy, grid, helpCircle });
  }

  ngOnInit() {
    this.api.get().subscribe({
      next: (d) => {
        this.data.set(d);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  isMine(e: { player: string }): boolean {
    return e.player === this.myPseudo();
  }

  link(player: string): string[] {
    return player === this.myPseudo() ? ['/profile'] : ['/player', player];
  }

  initial(name: string): string {
    return (name?.trim()[0] ?? '?').toUpperCase();
  }

  remaining(min: number, played: number): number {
    return Math.max(0, min - played);
  }
}
