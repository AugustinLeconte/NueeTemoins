import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonButton, IonButtons, IonContent, IonHeader, IonIcon, IonTitle, IonToolbar } from '@ionic/angular';
import { SaintBannerComponent } from '../../saint/saint-banner/saint-banner.component';
import { NavbarComponent } from '../../shared/navbar/navbar.component';
import { UserAvatarComponent } from '../../shared/user-avatar/user-avatar.component';
import { TutorialOverlayComponent } from '../../tutorial/tutorial-overlay/tutorial-overlay.component';
import { TutorialService } from '../../tutorial/tutorial.service';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { EventsSectionComponent } from '../../events/events-section/events-section.component';
import { AuthService } from '../../auth/auth.service';
import { ProfileService } from '../profile/profile.service';
import { RouterLink } from '@angular/router';
import { LegalFooterComponent } from '../../shared/legal-footer/legal-footer.component';
import { MaintenanceComponent } from '../../maintenance/maintenance/maintenance.component';

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  imports: [
    IonContent,
    SaintBannerComponent,
    CommonModule,
    FormsModule,
    NavbarComponent,
    IonHeader,
    IonToolbar,
    IonButtons,
    UserAvatarComponent,
    TutorialOverlayComponent,
    IonButton,
    IonIcon,
    TranslocoPipe,
    IonTitle,
    EventsSectionComponent,
    RouterLink,
    LegalFooterComponent,
    MaintenanceComponent,
  ],
})
export class HomePage {
  private auth = inject(AuthService);
  private profiles = inject(ProfileService);
  protected tutorial = inject(TutorialService);
  private transloco = inject(TranslocoService);

  protected loggedIn = signal<boolean | null>(this.profiles.current() ? true : null);

  constructor() {}

  async ionViewWillEnter() {
    try {
      this.loggedIn.set(await this.auth.isLoggedIn());
    } catch {
      this.loggedIn.set(false);
    }
  }

  protected articlesUrl() {
    const lang = this.transloco.getActiveLang().slice(0, 2);
    return lang === 'en' || lang === 'es' ? `/articles/${lang}/` : '/articles/';
  }
}
