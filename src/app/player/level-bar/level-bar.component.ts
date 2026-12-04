import { Component, computed, input } from '@angular/core';
import { IonProgressBar } from '@ionic/angular';
import { PlayerProgress } from '../player.model';
import { TranslocoPipe } from '@jsverse/transloco';
import { nextRankFor, rankFor } from '../rank';

@Component({
  selector: 'app-level-bar',
  standalone: true,
  imports: [IonProgressBar, TranslocoPipe],
  template: `
    <div class="head">
      <strong class="rank">{{ 'profile.rank.' + rank().index | transloco }}</strong>
      <span class="lvl-pill">{{ 'profile.level.shortCode' | transloco }} {{ progress().level }}</span>
    </div>

    <div class="bar">
      @if (progress().xpForNextLevel !== null) {
        <ion-progress-bar [value]="ratio()"></ion-progress-bar>
        <small>
          {{ progress().xpIntoLevel }} / {{ progress().xpForNextLevel }}
          {{ 'profile.level.experience' | transloco }}
        </small>
      } @else {
        <ion-progress-bar [value]="1"></ion-progress-bar>
        <small>{{ 'profile.level.max' | transloco }}</small>
      }
    </div>

    @if (next(); as n) {
      <p class="next">
        {{ 'profile.rank.next' | transloco }}
        <strong>{{ 'profile.rank.' + n.index | transloco }}</strong>
        · {{ 'profile.level.shortCode' | transloco }} {{ n.minLevel }} →
      </p>
    }
  `,
  styles: [
    `
      :host {
        display: block;
      }
      .head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
      }
      .rank {
        font-family: var(--nt-font-display);
        font-size: 1.05rem;
        font-weight: 600;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: var(--nt-gold);
      }
      .lvl-pill {
        padding: 2px 10px;
        border-radius: 9999px;
        background: var(--nt-gold-container);
        border: 1px solid var(--nt-outline-gold);
        color: var(--nt-gold);
        font-size: 0.75rem;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
      }
      .bar {
        display: flex;
        align-items: center;
        gap: 10px;
        margin-top: 8px;
      }
      ion-progress-bar {
        flex: 1;
        height: 8px;
        border-radius: 4px;
        --background: var(--nt-outline);
        --progress-background: var(--nt-gold);
      }
      small {
        color: var(--nt-muted);
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
      }
      .next {
        margin: 8px 0 0;
        font-size: 0.72rem;
        color: var(--nt-muted);
        text-align: right;
        strong {
          color: var(--nt-on-surface);
          font-weight: 600;
        }
      }
    `,
  ],
})
export class LevelBarComponent {
  progress = input.required<PlayerProgress>();

  rank = computed(() => rankFor(this.progress().level));
  next = computed(() => nextRankFor(this.progress().level));
  ratio = computed(() => {
    const p = this.progress();
    return p.xpForNextLevel ? Math.min(1, p.xpIntoLevel / p.xpForNextLevel) : 1;
  });
}
