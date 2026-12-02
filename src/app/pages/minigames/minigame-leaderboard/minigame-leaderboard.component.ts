import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonIcon } from '@ionic/angular';
import { TranslocoPipe } from '@jsverse/transloco';
import { addIcons } from 'ionicons';
import { trophy } from 'ionicons/icons';
import { ProfileService } from '../../profile/profile.service'; // ADAPTER : chemin réel
import { fmtDuration, LeaderboardRow } from '../minigame.model';

@Component({
  selector: 'app-minigame-leaderboard',
  standalone: true,
  imports: [TranslocoPipe, IonIcon, RouterLink],
  templateUrl: './minigame-leaderboard.component.html',
  styleUrls: ['./minigame-leaderboard.component.scss'],
})
export class MinigameLeaderboardComponent {
  private profiles = inject(ProfileService);

  rows = input.required<LeaderboardRow[]>();
  unitKey = input<string>();
  maxAttempts = input<number | null>(null);
  time = fmtDuration;

  private me = computed(() => this.profiles.current()?.pseudo);

  /** Top 3, + la ligne du joueur juste en dessous s'il n'y est pas */
  entries = computed(() => {
    const rows = this.rows();
    const me = this.me();

    const list = rows.slice(0, 3).map((row) => ({ row, mine: row.player === me, gap: false }));

    const idx = me ? rows.findIndex((r) => r.player === me) : -1;
    if (idx >= 3) list.push({ row: rows[idx], mine: true, gap: true });

    return list;
  });

  constructor() {
    addIcons({ trophy });
  }

  link(player: string): string[] {
    return player === this.me() ? ['/profile'] : ['/player', player];
  }
}
