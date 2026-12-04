import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { bootstrapApplication } from '@angular/platform-browser';
import {
  RouteReuseStrategy,
  provideRouter,
  withComponentInputBinding,
  withPreloading,
  PreloadAllModules,
} from '@angular/router';
import { IonicRouteStrategy, provideIonicAngular } from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  ellipsisHorizontal,
  homeOutline,
  sunnyOutline,
  openOutline,
  helpCircleOutline,
  peopleOutline,
  albumsOutline,
  layersOutline,
  add,
  extensionPuzzleOutline,
  calendarOutline,
  trashOutline,
  imageOutline,
  swapHorizontalOutline,
  createOutline,
  lockClosedOutline,
  checkmarkCircle,
  closeCircle,
  giftOutline,
  lockClosed,
  bookOutline,
  timeOutline,
  sparklesOutline,
  personAddOutline,
  sparkles,
} from 'ionicons/icons';

import { AppComponent } from './app/app.component';
import { routes } from './app/app.routes';
import { authInterceptor } from './app/auth/auth.interceptor';
import { inject, isDevMode, provideAppInitializer } from '@angular/core';
import { TranslocoHttpLoader } from './transloco-loader';
import { provideTransloco } from '@jsverse/transloco';
import { AdProvider } from './app/ads/ad-provider';
import { AdMobProvider } from './app/ads/admob.provider';
import { WebAdProvider } from './app/ads/web-ad.provider';
import { Capacitor } from '@capacitor/core';
import { ThemeService } from './app/pages/profile/theme.service';
import { LanguageService } from './app/i18n/language.service';
import { registerLocaleData } from '@angular/common';
import localeFr from '@angular/common/locales/fr';
import localeEs from '@angular/common/locales/es';
import localeEn from '@angular/common/locales/en';

addIcons({
  // Icônes Ionicons
  ellipsisHorizontal,
  homeOutline,
  sunnyOutline,
  openOutline,
  helpCircleOutline,
  albumsOutline,
  peopleOutline,
  layersOutline,
  add,
  extensionPuzzleOutline,
  calendarOutline,
  trashOutline,
  imageOutline,
  swapHorizontalOutline,
  createOutline,
  lockClosedOutline,
  checkmarkCircle,
  closeCircle,
  giftOutline,
  lockClosed,
  bookOutline,
  timeOutline,
  sparklesOutline,
  personAddOutline,
  sparkles,
  // Icônes custom
  'custom-collection': 'assets/icons/mi-collection.svg',
  'custom-packs': 'assets/icons/mi-packs.svg',
  'custom-shop': 'assets/icons/mi-shop.svg',
  'custom-wordle': 'assets/icons/mi-wordle.svg',
  'custom-friends': 'assets/icons/mi-friends.svg',
  'custom-memory': 'assets/icons/mi-memory.svg',
  'custom-guess-card': 'assets/icons/mi-guess-card.svg',
  'custom-admin': 'assets/icons/mi-admin.svg',
  'custom-home': 'assets/icons/mi-home.svg',
  'custom-games': 'assets/icons/mi-games.svg',
  'custom-ranking': 'assets/icons/mi-leaderboard.svg',
});

const ref = new URLSearchParams(location.search).get('ref');
if (ref && /^[A-Za-z0-9]{4,12}$/.test(ref)) {
  try {
    localStorage.setItem('nt_ref', ref.toUpperCase());
  } catch {}
}

registerLocaleData(localeFr);
registerLocaleData(localeEs);
registerLocaleData(localeEn);

bootstrapApplication(AppComponent, {
  providers: [
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    { provide: AdProvider, useClass: Capacitor.isNativePlatform() ? AdMobProvider : WebAdProvider },
    provideAppInitializer(() => {
      inject(AdProvider).init();
      inject(ThemeService);
      return inject(LanguageService).init();
    }),
    provideIonicAngular({ animated: false }),
    provideHttpClient(withInterceptors([authInterceptor])),
    provideRouter(routes, withPreloading(PreloadAllModules), withComponentInputBinding()),
    provideTransloco({
      config: {
        availableLangs: ['fr', 'es', 'en'],
        defaultLang: 'fr',
        fallbackLang: 'fr',
        reRenderOnLangChange: true,
        prodMode: !isDevMode(),
      },
      loader: TranslocoHttpLoader,
    }),
  ],
});
