// referral/referral-card.component.ts
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { IonButton, IonIcon, IonSpinner } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { copyOutline, checkmark, shareSocialOutline } from 'ionicons/icons';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { ReferralOverview, ReferralService } from '../referral.service';

@Component({
  selector: 'app-referral-card',
  standalone: true,
  imports: [IonButton, IonIcon, IonSpinner, TranslocoPipe],
  templateUrl: './referral-card.component.html',
  styleUrls: ['./referral-card.component.scss'],
})
export class ReferralCardComponent implements OnInit {
  private api = inject(ReferralService);
  private i18n = inject(TranslocoService);

  data = signal<ReferralOverview | null>(null);
  failed = signal(false);
  copied = signal<'code' | 'link' | null>(null);
  link = computed(() =>
    this.data() ? `${location.origin}/?ref=${this.data()!.code}&lang=${this.i18n.getActiveLang()}` : '',
  );

  shareMessage = computed(() => {
    const text = this.i18n.translate('referral.share-text');
    return `${text} ${this.link()}`;
  });

  constructor() {
    addIcons({ copyOutline, checkmark, shareSocialOutline });
  }

  async ngOnInit() {
    try {
      this.data.set(await firstValueFrom(this.api.overview()));
    } catch {
      this.failed.set(true);
    }
  }

  async copy(kind: 'code' | 'link') {
    const text = kind === 'code' ? this.data()!.code : this.shareMessage();
    try {
      await navigator.clipboard.writeText(text);
      this.copied.set(kind);
      setTimeout(() => this.copied.set(null), 1800);
    } catch {}
  }

  async share() {
    const url = this.link();
    const text = this.i18n.translate('referral.share-text');
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Nuée de Témoins', text, url });
      } catch {}
    } else {
      this.copy('link');
    }
  }
}
