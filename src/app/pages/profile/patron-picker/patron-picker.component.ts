import { firstValueFrom } from 'rxjs';
import { CardName, GuessCardService } from '../../minigames/guess-card/guess-card.service';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { Component, computed, effect, inject, input, OnInit, output, signal } from '@angular/core';
import { PatronSummary, ProfileService } from '../profile.service';
import { norm } from '../../minigames/minigame.model';

@Component({
  selector: 'app-patron-picker',
  standalone: true,
  imports: [TranslocoPipe],
  templateUrl: './patron-picker.component.html',
  styleUrls: ['./patron-picker.component.scss'],
})
export class PatronPickerComponent implements OnInit {
  private cards = inject(GuessCardService);
  private profiles = inject(ProfileService);
  private i18n = inject(TranslocoService);
  private lang = (this.i18n.getActiveLang() || 'en').slice(0, 2);

  current = input<string | null>(null);
  changed = output<string | null>();

  names = signal<CardName[]>([]);
  query = signal('');
  patron = signal<PatronSummary | null>(null);
  saving = signal(false);

  suggestions = computed(() => {
    const q = norm(this.query());
    if (!q) return [];
    return this.names()
      .filter((n) => norm(n.name).includes(q))
      .sort((a, b) => +norm(b.name).startsWith(q) - +norm(a.name).startsWith(q))
      .slice(0, 6);
  });

  constructor() {
    // Recharge le résumé (nom + image) quand le saint patron change
    effect(() => {
      if (!this.current()) {
        this.patron.set(null);
        return;
      }
      this.profiles.getPatron(this.lang).subscribe((p) => this.patron.set(p));
    });
  }

  ngOnInit() {
    this.cards.cards(this.lang).subscribe((n) => this.names.set(n));
  }

  onInput(v: string) {
    this.query.set(v);
  }
  pickFirst() {
    const s = this.suggestions()[0];
    if (s) this.pick(s);
  }
  pick(n: CardName) {
    this.apply(n.id);
  }
  clear() {
    this.apply(null);
  }

  private async apply(id: string | null) {
    if (this.saving()) return;
    this.saving.set(true);
    try {
      await firstValueFrom(this.profiles.setPatron(id));
      this.changed.emit(id);
      this.query.set('');
    } finally {
      this.saving.set(false);
    }
  }
}
