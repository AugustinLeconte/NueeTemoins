import { Component, effect, HostListener, inject, signal, untracked } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { IonIcon, IonLabel, IonBadge } from '@ionic/angular';
import { TranslocoPipe } from '@jsverse/transloco';
import { addIcons } from 'ionicons';
import { ellipsisHorizontal, gameControllerOutline } from 'ionicons/icons';
import { NotificationsService } from '../../notifications/notifications.service';
import { TutorialService } from '../../tutorial/tutorial.service';
import { ProfileService } from '../../pages/profile/profile.service';

type NavMenu = 'games' | 'more' | null;

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.scss'],
  imports: [RouterLink, RouterLinkActive, IonIcon, IonLabel, TranslocoPipe, IonBadge],
})
export class NavbarComponent {
  protected notifs = inject(NotificationsService);
  private router = inject(Router);
  private tutorial = inject(TutorialService);
  protected profiles = inject(ProfileService);

  openMenu = signal<NavMenu>(null);

  private gamesRoutes = ['/minigames'];
  private moreRoutes = ['/friends', '/shop', '/admin'];

  constructor() {
    addIcons({ ellipsisHorizontal, gameControllerOutline });
    this.notifs.start();

    effect(() => {
      const force = this.tutorial.forceMore();
      untracked(() => {
        if (force) {
          this.openMenu.set('more');
        } else if (this.openMenu() === 'more') {
          this.openMenu.set(null);
        }
      });
    });
  }

  toggleMenu(menu: Exclude<NavMenu, null>) {
    this.openMenu.update((current) => (current === menu ? null : menu));
  }

  closeMenus() {
    this.openMenu.set(null);
  }

  isGamesActive(): boolean {
    return this.gamesRoutes.some((r) => this.router.url.startsWith(r));
  }

  isMoreActive(): boolean {
    return this.moreRoutes.some((r) => this.router.url.startsWith(r));
  }

  @HostListener('document:keydown.escape')
  onEscape() {
    this.closeMenus();
  }
}
