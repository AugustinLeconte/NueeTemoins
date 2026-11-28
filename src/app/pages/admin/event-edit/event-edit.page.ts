import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  IonButton,
  IonCard,
  IonCardContent,
  IonContent,
  IonIcon,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonListHeader,
  IonNote,
  IonSelect,
  IonSelectOption,
  IonTextarea,
  IonToggle,
  ToastController,
} from '@ionic/angular';
import { AdminFresco, EventAdminApi, EventAdminDto } from '../event-admin.api';
import { COUNTRIES, LANGUAGES } from '../../../shared/locales';
import { LangTabsComponent } from '../../../shared/lang-tabs/lang-tabs.component';

@Component({
  selector: 'app-event-edit',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    IonContent,
    IonList,
    IonListHeader,
    IonItem,
    IonLabel,
    IonInput,
    IonTextarea,
    IonSelect,
    IonSelectOption,
    IonToggle,
    IonButton,
    IonCard,
    IonCardContent,
    IonNote,
    FormsModule,
    LangTabsComponent,
  ],
  templateUrl: './event-edit.page.html',
  styleUrl: './event-edit.page.scss',
})
export class EventEditPage implements OnInit {
  private fb = inject(FormBuilder);
  private api = inject(EventAdminApi);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private toasts = inject(ToastController);

  readonly languages = LANGUAGES;
  readonly countries = COUNTRIES;
  readonly kinds = ['ADVENT', 'LENT', 'EASTER', 'CHRISTMAS', 'OTHER'];
  readonly pieces = [1, 2, 3, 4, 5, 6];

  id: string | null = null;
  frescos = signal<AdminFresco[]>([]);
  saving = signal(false);
  activeLangs = signal<string[]>(['fr']);
  daysToGenerate = 25;

  form = this.fb.group({
    code: ['', Validators.required],
    kind: ['ADVENT', Validators.required],
    enabled: [true],
    translations: this.fb.group(
      Object.fromEntries(LANGUAGES.map((l) => [l.code, this.fb.group({ title: [''], description: [''] })])),
    ),
    countries: this.fb.group(Object.fromEntries(COUNTRIES.map((c) => [c.code, [null as string | null]]))),
    days: this.fb.array<FormGroup>([]),
  });

  clearLang(code: string) {
    this.form.get(['translations', code])?.reset({ title: '', description: '' });
    this.days.controls.forEach((d) => d.get(['challenge', code])?.reset(''));
  }

  get days() {
    return this.form.get('days') as FormArray<FormGroup>;
  }

  ngOnInit() {
    this.api.frescos().subscribe((f) => this.frescos.set(f));
    this.id = this.route.snapshot.paramMap.get('id');
    if (this.id) {
      this.api.get(this.id).subscribe((dto) => this.load(dto));
    }
  }

  private load(dto: EventAdminDto) {
    this.form.patchValue({
      code: dto.code,
      kind: dto.kind,
      enabled: dto.enabled,
      translations: dto.translations as any,
      countries: dto.countries as any,
    });
    this.days.clear();
    this.activeLangs.set(Array.from(new Set(['fr', ...Object.keys(dto.translations)])));
    for (const d of dto.days) {
      const g = this.newDay(d.day);
      g.patchValue({
        xp: d.xp,
        coins: d.coins,
        packs: d.packs,
        frescoId: d.frescoId,
        frescoPiece: d.frescoPiece,
        challenge: d.challenge as any,
      });
      this.days.push(g);
    }
  }

  newDay(day: number): FormGroup {
    return this.fb.group({
      day: [day],
      xp: [0],
      coins: [0],
      packs: [0],
      frescoId: [null as string | null],
      frescoPiece: [null as number | null],
      challenge: this.fb.group(Object.fromEntries(LANGUAGES.map((l) => [l.code, ['']]))),
    });
  }

  generateDays() {
    for (let i = this.days.length + 1; i <= this.daysToGenerate; i++) this.days.push(this.newDay(i));
  }
  removeLastDay() {
    if (this.days.length) this.days.removeAt(this.days.length - 1);
  }

  /** Date affichée (premier pays renseigné) pour aider à la saisie. */
  previewDate(day: number): string {
    const starts = Object.values(this.form.value.countries ?? {}).filter(Boolean) as string[];
    if (!starts.length) return '';
    const d = new Date(starts[0] + 'T00:00:00');
    d.setDate(d.getDate() + day - 1);
    return d.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
  }

  clearPiece(g: FormGroup) {
    if (!g.value.frescoId) g.patchValue({ frescoPiece: null });
  }

  private async toast(message: string, color = 'dark') {
    (await this.toasts.create({ message, duration: 2500, color })).present();
  }

  save() {
    const v = this.form.getRawValue();
    if (this.form.invalid) {
      this.toast('Code requis', 'danger');
      return;
    }

    const translations: EventAdminDto['translations'] = {};
    for (const [lang, t] of Object.entries(v.translations as Record<string, any>)) {
      if (this.activeLangs().includes(lang) && t.title?.trim()) {
        translations[lang] = { title: t.title.trim(), description: t.description ?? '' };
      }
    }
    if (!translations['fr']) {
      this.toast('Le titre français est obligatoire', 'danger');
      return;
    }

    const countries: Record<string, string> = {};
    for (const [c, date] of Object.entries(v.countries as Record<string, string | null>)) {
      if (date) countries[c] = date;
    }

    const days = this.days.getRawValue().map((d) => ({
      day: Number(d['day']),
      xp: Number(d['xp']) || 0,
      coins: Number(d['coins']) || 0,
      packs: Number(d['packs']) || 0,
      frescoId: d['frescoId'] || null,
      frescoPiece: d['frescoId'] ? Number(d['frescoPiece']) || null : null,
      challenge: d['challenge'] as Record<string, string>,
    }));
    const bad = days.find((d) => d.frescoId && !d.frescoPiece);
    if (bad) {
      this.toast(`Jour ${bad.day} : choisis la pièce de fresque`, 'danger');
      return;
    }

    const dto: EventAdminDto = {
      code: v.code!.trim(),
      kind: v.kind!,
      enabled: !!v.enabled,
      translations,
      countries,
      days,
    };
    this.saving.set(true);
    this.api.save(this.id, dto).subscribe({
      next: () => {
        this.saving.set(false);
        this.toast('Enregistré');
        this.router.navigateByUrl('/admin/events');
      },
      error: (e) => {
        this.saving.set(false);
        this.toast(e.status === 409 ? 'Ce code existe déjà' : 'Erreur à l’enregistrement', 'danger');
      },
    });
  }
}
