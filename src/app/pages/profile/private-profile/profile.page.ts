import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom, forkJoin } from 'rxjs'; // Ajout de forkJoin si tu souhaites charger en parallèle
import { HttpErrorResponse } from '@angular/common/http';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButton,
  IonSpinner,
  IonProgressBar,
  AlertController,
  IonList,
  IonListHeader,
  IonItem,
  IonBadge,
  IonSelectOption,
  IonSelect,
  IonLabel,
  ToastController,
} from '@ionic/angular';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { LevelBarComponent } from '../../../player/level-bar/level-bar.component';
import { NavbarComponent } from '../../../shared/navbar/navbar.component';
import { AuthService } from '../../../auth/auth.service';
import { PlayerService } from '../../../player/player.service';
import { NotificationsService } from '../../../notifications/notifications.service';
import { Achievement, PlayerProgress } from '../../../player/player.model';
import { Profile, ProfileService } from '../profile.service';
import { PatronPickerComponent } from '../patron-picker/patron-picker.component';
import { ThemeService } from '../theme.service';
import { LanguageService } from '../../../i18n/language.service';
import { TutorialOverlayComponent } from '../../../tutorial/tutorial-overlay/tutorial-overlay.component';

@Component({
  selector: 'app-profile',
  standalone: true,
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss'],
  imports: [
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButton,
    IonSpinner,
    TranslocoPipe,
    IonProgressBar,
    LevelBarComponent,
    NavbarComponent,
    TranslocoPipe,
    PatronPickerComponent,
    IonList,
    IonItem,
    IonLabel,
    IonSelect,
    IonSelectOption,
    IonBadge,
    RouterLink,
    TutorialOverlayComponent,
  ],
})
export class ProfilePage {
  private auth = inject(AuthService);
  private profiles = inject(ProfileService);
  private router = inject(Router);
  private player = inject(PlayerService);
  private notifs = inject(NotificationsService);
  private alerts = inject(AlertController);
  private t = inject(TranslocoService);
  private toasts = inject(ToastController);
  public theme = inject(ThemeService);
  public lang = inject(LanguageService);

  public canChangePassword = signal(false);
  public loading = signal(true);
  public loggingOut = signal(false);
  public error = signal('');
  public user = signal<{ name: string; email: string; image?: string | null } | null>(null);
  public profile = signal<Profile | null>(null);
  public deleting = signal(false);
  public deleteError = signal(false);
  public achievements = signal<Achievement[]>([]);
  public unlockedCount = computed(() => this.achievements().filter((a) => a.unlocked).length);
  public progress = signal<PlayerProgress | null>(null);
  public termsPending = computed(() => this.profiles.current()?.termsAccepted === false);
  public claiming = signal<string | null>(null);
  public claimableCount = computed(() => this.achievements().filter((a) => this.isClaimable(a)).length);
  // Les succès à récupérer remontent en tête (le tri est stable)
  public sortedAchievements = computed(() =>
    [...this.achievements()].sort((x, y) => Number(this.isClaimable(y)) - Number(this.isClaimable(x))),
  );

  async ngOnInit() {
    try {
      const [user, profile, achievements, progress, hasPassword] = await Promise.all([
        this.auth.getUser(),
        this.profiles.load(true),
        firstValueFrom(this.player.achievements()).catch(() => [] as Achievement[]),
        firstValueFrom(this.player.progress()).catch(() => null as PlayerProgress | null),
        this.auth.hasPassword(),
      ]);

      this.canChangePassword.set(hasPassword);
      this.user.set(user);
      this.profile.set(profile);
      if (profile.language && profile.language !== this.lang.current()) {
        this.lang.set(profile.language);
      }
      this.achievements.set(achievements);
      this.progress.set(progress);
    } catch (e) {
      if (e instanceof HttpErrorResponse && e.status === 404) {
        this.router.navigateByUrl('/onboarding');
        return;
      }
      this.error.set('profile.loading-error');
    } finally {
      this.loading.set(false);
    }
  }

  countryName(code: string) {
    return new Intl.DisplayNames([this.lang.current()], { type: 'region' }).of(code) ?? code;
  }
  languageName(code: string) {
    return new Intl.DisplayNames([this.lang.current()], { type: 'language' }).of(code) ?? code;
  }

  initial() {
    return (this.profile()?.pseudo ?? this.user()?.name ?? '?').charAt(0).toUpperCase();
  }

  async logout() {
    this.loggingOut.set(true);
    await this.auth.signOut();
    this.profiles.clear();
    this.notifs.stop();
    this.router.navigateByUrl('/login', { replaceUrl: true });
  }

  onPatronChanged(id: string | null) {
    this.profile.update((p) => p && { ...p, patronCardId: id });
  }

  async onLanguageChange(code: string) {
    const previous = this.profile()?.language;
    this.lang.set(code);
    this.profile.update((p) => p && { ...p, language: code });
    try {
      await firstValueFrom(this.profiles.setLanguage(code));
    } catch {
      if (previous) {
        this.lang.set(previous);
        this.profile.update((p) => p && { ...p, language: previous });
      }
    }
  }

  async confirmDelete() {
    const alert = await this.alerts.create({
      header: this.t.translate('profile.delete.title'),
      message: this.t.translate('profile.delete.message'),
      buttons: [
        { text: this.t.translate('profile.delete.cancel'), role: 'cancel' },
        { text: this.t.translate('profile.delete.confirm'), role: 'destructive', handler: () => this.deleteAccount() },
      ],
    });
    await alert.present();
  }

  private async deleteAccount() {
    this.deleting.set(true);
    this.deleteError.set(false);
    try {
      await firstValueFrom(this.profiles.deleteAccount());
      await this.auth.signOut().catch(() => {});
      this.profiles.clear();
      this.notifs.stop();
      this.router.navigateByUrl('/login', { replaceUrl: true });
    } catch {
      this.deleteError.set(true);
      this.deleting.set(false);
    }
  }

  async changePassword() {
    const alert = await this.alerts.create({
      header: this.t.translate('profile.password.title'),
      inputs: [
        {
          name: 'current',
          type: 'password',
          placeholder: this.t.translate('profile.password.current'),
          attributes: { autocomplete: 'current-password' },
        },
        {
          name: 'next',
          type: 'password',
          placeholder: this.t.translate('profile.password.new'),
          attributes: { autocomplete: 'new-password' },
        },
      ],
      buttons: [
        { text: this.t.translate('profile.delete.cancel'), role: 'cancel' },
        {
          text: this.t.translate('profile.password.confirm'),
          handler: (v: { current: string; next: string }) => {
            if (!v.current || !v.next || v.next.length < 8) {
              this.toast('profile.password.invalid');
              return false; // garde l'alerte ouverte
            }
            void this.submitPasswordChange(v.current, v.next);
            return true;
          },
        },
      ],
    });
    await alert.present();
  }

  isClaimable(a: Achievement) {
    return a.unlocked && !a.claimed;
  }

  async claim(a: Achievement) {
    if (!this.isClaimable(a) || this.claiming()) return;
    this.claiming.set(a.code);
    try {
      const r = await firstValueFrom(this.player.claimAchievement(a.code));
      // L'XP peut faire monter de niveau et débloquer d'autres succès : on recharge les deux
      const [achievements, progress] = await Promise.all([
        firstValueFrom(this.player.achievements()),
        firstValueFrom(this.player.progress()),
      ]);
      this.achievements.set(achievements);
      this.progress.set(progress);

      const parts: string[] = [];
      if (r.xpGained) parts.push(`+${r.xpGained} XP`);
      if (r.goldGained) parts.push(`+${r.goldGained} 💰`);
      const toast = await this.toasts.create({
        message: `${this.t.translate('achievements.claimed')} ${parts.join(' · ')}`,
        duration: 2500,
      });
      await toast.present();
    } catch {
      this.toast('achievements.claim-error');
    } finally {
      this.claiming.set(null);
    }
  }

  private async submitPasswordChange(current: string, next: string) {
    try {
      const { error } = await this.auth.changePassword(current, next);
      this.toast(error ? 'profile.password.error' : 'profile.password.success');
    } catch {
      this.toast('profile.password.error');
    }
  }

  private async toast(key: string) {
    const toast = await this.toasts.create({ message: this.t.translate(key), duration: 2500 });
    await toast.present();
  }
}
