import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  AlertController,
  IonBadge,
  IonButton,
  IonContent,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
  ToastController,
} from '@ionic/angular';
import { EventAdminApi, EventSummary } from '../event-admin.api';

@Component({
  selector: 'app-event-admin',
  standalone: true,
  imports: [RouterLink, IonContent, IonList, IonItem, IonLabel, IonBadge, IonButton, IonIcon],
  templateUrl: './event-admin.page.html',
})
export class EventAdminPage implements OnInit {
  private api = inject(EventAdminApi);
  private alerts = inject(AlertController);
  private toasts = inject(ToastController);

  events = signal<EventSummary[]>([]);

  ngOnInit() {
    this.reload();
  }
  ionViewWillEnter() {
    this.reload();
  }

  reload() {
    this.api.list().subscribe((e) => this.events.set(e));
  }

  countriesLabel(e: EventSummary) {
    return (
      Object.entries(e.countries)
        .map(([c, d]) => `${c} : ${d}`)
        .join(' · ') || 'Aucun pays'
    );
  }

  async remove(e: EventSummary) {
    const alert = await this.alerts.create({
      header: 'Supprimer ?',
      message: `« ${e.title} » et toutes les validations des joueurs seront supprimées.`,
      buttons: [
        { text: 'Annuler', role: 'cancel' },
        {
          text: 'Supprimer',
          role: 'destructive',
          handler: () =>
            this.api.delete(e.id).subscribe(async () => {
              this.reload();
              (await this.toasts.create({ message: 'Évènement supprimé', duration: 1500 })).present();
            }),
        },
      ],
    });
    await alert.present();
  }
}
