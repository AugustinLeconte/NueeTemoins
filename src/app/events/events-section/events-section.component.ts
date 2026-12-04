import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { EventDay, EventsService, GameEvent } from '../events.service';
import { IonButton, IonIcon, IonModal, IonProgressBar } from '@ionic/angular';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-events-section',
  standalone: true,
  imports: [IonButton, IonModal, IonIcon, TranslocoPipe, DatePipe, RouterLink],
  templateUrl: './events-section.component.html',
  styleUrl: './events-section.component.scss',
})
export class EventsSectionComponent implements OnInit {
  private transloco = inject(TranslocoService);
  lang = toSignal(this.transloco.langChanges$, { initialValue: this.transloco.getActiveLang() });
  svc = inject(EventsService);
  selected = signal<{ event: GameEvent; day: EventDay } | null>(null);

  showFrescos = computed(() => this.svc.events().some((e) => e.status !== 'UPCOMING'));

  ngOnInit() {
    this.svc.load();
  }

  doneCount(ev: GameEvent) {
    return ev.days.filter((d) => d.state === 'DONE').length;
  }

  isToday(d: EventDay) {
    const n = new Date();
    const iso = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`;
    return d.date === iso;
  }

  open(event: GameEvent, day: EventDay) {
    if (day.state !== 'LOCKED') this.selected.set({ event, day });
  }
  canComplete(s: { event: GameEvent; day: EventDay }) {
    return s.event.status === 'ACTIVE' && s.day.state === 'AVAILABLE';
  }
  done() {
    const s = this.selected()!;
    this.svc.complete(s.event.id, s.day.day).subscribe(() => this.selected.set(null));
  }

  availableDay(ev: GameEvent): number | null {
    return ev.days.find((d) => d.state === 'AVAILABLE')?.day ?? null;
  }

  progress(ev: GameEvent): number {
    return ev.days.length ? (this.doneCount(ev) / ev.days.length) * 100 : 0;
  }
}
