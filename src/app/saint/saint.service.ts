import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { AuthService } from '../auth/auth.service'; // ADAPTER : chemin réel
import { LanguageService } from '../i18n/language.service'; // ADAPTER : chemin réel
import { ProfileService } from '../pages/profile/profile.service';
import { environment } from '../../environments/environment';

export interface SaintCard {
  publicId: string;
  title: string;
  subtitle?: string | null;
  description?: string | null;
  defaultArt?: { imageUrl: string } | null;
}

export interface SaintOfTheDay {
  card: SaintCard;
  country: string;
}

const FALLBACK_LANG = 'fr';
const FALLBACK_COUNTRY = 'FR';

function localIsoDate(d = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

@Injectable({ providedIn: 'root' })
export class SaintService {
  private http = inject(HttpClient);
  private profiles = inject(ProfileService);
  private auth = inject(AuthService);
  private lang = inject(LanguageService);

  async getSaintOfTheDay(): Promise<SaintOfTheDay | null> {
    const { language, country } = await this.resolveLocale();

    const params = new HttpParams().set('lang', language).set('country', country).set('date', localIsoDate());

    const cards = await firstValueFrom(this.http.get<SaintCard[]>(`${environment.api}cards/today`, { params }));
    return cards.length ? { card: cards[0], country } : null;
  }

  /** Profil si connecté, sinon langue et pays du navigateur */
  private async resolveLocale(): Promise<{ language: string; country: string }> {
    const cached = this.profiles.current();
    if (cached) return this.fromProfile(cached);

    if (await this.safeIsLoggedIn()) {
      try {
        return this.fromProfile(await this.profiles.load());
      } catch {
        // profil indisponible (pas encore créé, erreur réseau…) : on retombe sur le navigateur
      }
    }
    return this.fromBrowser();
  }

  private fromProfile(p: { language: string; country: string }) {
    return { language: p.language, country: p.country.toUpperCase() };
  }

  private async safeIsLoggedIn(): Promise<boolean> {
    try {
      return await this.auth.isLoggedIn();
    } catch {
      return false;
    }
  }

  private fromBrowser(): { language: string; country: string } {
    // navigator.languages = liste par préférence, ex. ['fr-BE', 'fr', 'en-US']
    const prefs = navigator.languages?.length ? navigator.languages : [navigator.language];
    const supported = this.lang.supported.map((l) => l.code);

    // 1ère langue préférée que l'app gère
    const language =
      prefs.map((p) => p.split('-')[0].toLowerCase()).find((code) => supported.includes(code)) ?? FALLBACK_LANG;

    // pays = région de la 1ère préférence qui en a une (fr-BE → BE)
    const region = prefs.map((p) => p.split('-')[1]).find((r) => r && /^[A-Za-z]{2}$/.test(r));
    const country = (region ?? FALLBACK_COUNTRY).toUpperCase();

    return { language, country };
  }
}
