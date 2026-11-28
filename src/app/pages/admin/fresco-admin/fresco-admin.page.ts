import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import {
  AlertController,
  IonButton,
  IonContent,
  IonIcon,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonListHeader,
  IonNote,
  ToastController,
} from '@ionic/angular';
import { AdminFresco, EventAdminApi } from '../event-admin.api';
import { LANGUAGES } from '../../../shared/locales';
import { LangTabsComponent } from '../../../shared/lang-tabs/lang-tabs.component';

@Component({
  selector: 'app-fresco-admin',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    IonContent,
    IonList,
    IonListHeader,
    IonItem,
    IonLabel,
    IonInput,
    IonButton,
    IonIcon,
    IonNote,
    LangTabsComponent,
  ],
  templateUrl: './fresco-admin.page.html',
  styleUrl: './fresco-admin.page.scss',
})
export class FrescoAdminPage implements OnInit {
  private fb = inject(FormBuilder);
  private api = inject(EventAdminApi);
  private alerts = inject(AlertController);
  private toasts = inject(ToastController);

  readonly languages = LANGUAGES;
  activeLangs = signal<string[]>(['fr']);
  frescos = signal<AdminFresco[]>([]);
  editingId = signal<string | null>(null);
  imageUrl = signal<string | null>(null);
  uploading = signal(false);
  ratioWarning = signal(false);

  form = this.fb.group({
    titles: this.fb.group(Object.fromEntries(LANGUAGES.map((l) => [l.code, ['']]))),
  });

  ngOnInit() {
    this.reload();
  }
  reload() {
    this.api.frescos().subscribe((f) => this.frescos.set(f));
  }

  private async toast(message: string, color = 'dark') {
    (await this.toasts.create({ message, duration: 2500, color })).present();
  }

  edit(f: AdminFresco) {
    this.editingId.set(f.id);
    this.imageUrl.set(f.imageUrl);
    this.form.reset();
    this.form.patchValue({ titles: f.titles as any });
    const langs = Object.keys(f.titles).filter((c) => f.titles[c]?.trim());
    this.activeLangs.set(Array.from(new Set(['fr', ...langs])));
    this.ratioWarning.set(false);
  }

  reset() {
    this.editingId.set(null);
    this.imageUrl.set(null);
    this.ratioWarning.set(false);
    this.activeLangs.set(['fr']);
    this.form.reset();
  }

  clearLang(code: string) {
    this.form.get(['titles', code])?.reset('');
  }

  onFile(ev: Event) {
    const file = (ev.target as HTMLInputElement).files?.[0];
    if (!file) return;
    this.uploading.set(true);
    this.api.uploadImage(file).subscribe({
      next: (r) => {
        this.imageUrl.set(r.url);
        this.uploading.set(false);
      },
      error: () => {
        this.uploading.set(false);
        this.toast('Échec de l’upload', 'danger');
      },
    });
  }

  /** Avertit si l'image n'est pas proche d'un ratio 3:2 (sinon les pièces seront rognées). */
  checkRatio(img: HTMLImageElement) {
    const ratio = img.naturalWidth / img.naturalHeight;
    this.ratioWarning.set(Math.abs(ratio - 1.5) > 0.05);
  }

  save() {
    const url = this.imageUrl();
    if (!url) {
      this.toast('Ajoute une image', 'danger');
      return;
    }

    const raw = this.form.value.titles as Record<string, string>;
    const titles: Record<string, string> = {};
    for (const code of this.activeLangs()) {
      if (raw[code]?.trim()) titles[code] = raw[code].trim();
    }
    if (!titles['fr']) {
      this.toast('Le titre français est obligatoire', 'danger');
      return;
    }

    this.api.saveFresco(this.editingId(), { imageUrl: url, titles }).subscribe({
      next: () => {
        this.toast('Enregistré');
        this.reset();
        this.reload();
      },
      error: () => this.toast('Erreur à l’enregistrement', 'danger'),
    });
  }

  async remove(f: AdminFresco) {
    const alert = await this.alerts.create({
      header: 'Supprimer cette fresque ?',
      message: 'Les pièces déjà obtenues par les joueurs seront supprimées.',
      buttons: [
        { text: 'Annuler', role: 'cancel' },
        {
          text: 'Supprimer',
          role: 'destructive',
          handler: () =>
            this.api.deleteFresco(f.id).subscribe({
              next: () => {
                this.reload();
                if (this.editingId() === f.id) this.reset();
              },
              error: (e) =>
                this.toast(
                  e.status === 409 ? 'Utilisée par un jour d’évènement : retire-la d’abord' : 'Erreur',
                  'danger',
                ),
            }),
        },
      ],
    });
    await alert.present();
  }
}
