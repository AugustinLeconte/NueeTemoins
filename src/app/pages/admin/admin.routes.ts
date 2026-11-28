import { Routes } from '@angular/router';
import { AdminPage } from './admin.page';
import { roleGuard } from './role.guard';

export const ADMIN_ROUTES: Routes = [
  {
    path: '',
    component: AdminPage,
    children: [
      { path: '', redirectTo: 'families', pathMatch: 'full' },
      {
        path: 'families',
        loadComponent: () => import('./family-admin/family-admin.page').then((m) => m.FamilyAdminPage),
      },
      { path: 'cards', loadComponent: () => import('./card-admin/card-admin.page').then((m) => m.CardAdminPage) },
      {
        path: 'cards/new',
        loadComponent: () => import('./card-create/card-create.page').then((m) => m.CardCreatePage),
      },
      {
        path: 'cards/:publicId',
        loadComponent: () => import('./card-create/card-create.page').then((m) => m.CardCreatePage),
      },
      {
        path: 'cards/:cardPublicId/arts',
        loadComponent: () => import('./card-arts/card-arts-admin.page').then((m) => m.CardArtsAdminPage),
      },
      {
        path: 'cards/:cardPublicId/arts/new',
        loadComponent: () => import('./art-edit/art-edit.page').then((m) => m.ArtEditPage),
      },
      { path: 'arts/:artPublicId', loadComponent: () => import('./art-edit/art-edit.page').then((m) => m.ArtEditPage) },
      {
        path: 'players',
        canActivate: [roleGuard('ADMIN')],
        loadComponent: () => import('./player-admin/player-admin.page').then((m) => m.PlayerAdminPage),
      },
      { path: 'events', loadComponent: () => import('./event-admin/event-admin.page').then((m) => m.EventAdminPage) },
      { path: 'events/new', loadComponent: () => import('./event-edit/event-edit.page').then((m) => m.EventEditPage) },
      { path: 'events/:id', loadComponent: () => import('./event-edit/event-edit.page').then((m) => m.EventEditPage) },
      {
        path: 'frescos',
        loadComponent: () => import('./fresco-admin/fresco-admin.page').then((m) => m.FrescoAdminPage),
      },
    ],
  },
];
