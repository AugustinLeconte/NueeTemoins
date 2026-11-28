import { NgTemplateOutlet } from '@angular/common';
import { Component, ContentChild, TemplateRef, computed, inject, model, output, signal } from '@angular/core';
import {
  ActionSheetController,
  IonButton,
  IonIcon,
  IonLabel,
  IonNote,
  IonSegment,
  IonSegmentButton,
} from '@ionic/angular';
import { LANGUAGES } from '../locales';

@Component({
  selector: 'app-lang-tabs',
  standalone: true,
  imports: [NgTemplateOutlet, IonSegment, IonSegmentButton, IonLabel, IonButton, IonIcon, IonNote],
  templateUrl: './lang-tabs.component.html',
  styleUrl: './lang-tabs.component.scss',
})
export class LangTabsComponent {
  private sheets = inject(ActionSheetController);

  /** Langues affichées (codes). 'fr' est toujours présent. */
  active = model<string[]>(['fr']);
  /** Émis quand une langue est retirée, pour que le parent vide ses champs. */
  removed = output<string>();

  @ContentChild(TemplateRef) tpl!: TemplateRef<{ $implicit: string }>;

  current = signal('fr');
  readonly all = LANGUAGES;

  tabs = computed(() => this.all.filter((l) => this.active().includes(l.code)));
  remaining = computed(() => this.all.filter((l) => !this.active().includes(l.code)));

  async add() {
    const sheet = await this.sheets.create({
      header: 'Ajouter une langue',
      buttons: [
        ...this.remaining().map((l) => ({
          text: l.label,
          handler: () => {
            this.active.update((a) => [...a, l.code]);
            this.current.set(l.code);
          },
        })),
        { text: 'Annuler', role: 'cancel' },
      ],
    });
    await sheet.present();
  }

  remove(code: string) {
    if (code === 'fr') return;
    this.active.update((a) => a.filter((c) => c !== code));
    this.current.set('fr');
    this.removed.emit(code);
  }
}
