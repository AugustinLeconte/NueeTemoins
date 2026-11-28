import { Component, computed, inject, signal } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco'; // adapte à ta version de Transloco
import {
  IonBackButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonModal,
  IonProgressBar,
  IonTitle,
  IonToolbar,
  ViewWillEnter,
} from '@ionic/angular';
import { EventsService, Fresco } from '../../events/events.service';
import { UserAvatarComponent } from '../../shared/user-avatar/user-avatar.component';
import { NavbarComponent } from '../../shared/navbar/navbar.component';

@Component({
  selector: 'app-frescos',
  standalone: true,
  imports: [
    IonHeader,
    IonToolbar,
    IonButtons,
    IonTitle,
    IonContent,
    IonModal,
    IonProgressBar,
    TranslocoPipe,
    UserAvatarComponent,
    NavbarComponent,
  ],
  templateUrl: './frescos.page.html',
  styleUrl: './frescos.page.scss',
})
export class FrescosPage implements ViewWillEnter {
  private events = inject(EventsService);

  readonly slots = [1, 2, 3, 4, 5, 6];
  frescos = signal<Fresco[]>([]);
  loaded = signal(false);
  zoomed = signal<Fresco | null>(null);

  /** Complètes en premier, puis les plus avancées. */
  sorted = computed(() =>
    [...this.frescos()].sort((a, b) => Number(b.complete) - Number(a.complete) || b.pieces.length - a.pieces.length),
  );

  ionViewWillEnter() {
    this.events.frescos().subscribe((f) => {
      this.frescos.set(f);
      this.loaded.set(true);
    });
  }

  pos(p: number) {
    const i = p - 1;
    return `${(i % 3) * 50}% ${Math.floor(i / 3) * 100}%`;
  }

  open(f: Fresco) {
    if (f.complete) this.zoomed.set(f);
  }
}
