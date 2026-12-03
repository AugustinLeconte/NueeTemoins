import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../environments/environment';

export interface ReferralMilestone {
  level: number;
  packs: number;
}
export interface ReferralInvited {
  pseudo: string;
  joinedAt: string;
  reached: number;
  packs: number;
}
export interface ReferralOverview {
  code: string;
  milestones: ReferralMilestone[];
  invited: ReferralInvited[];
  totalPacks: number;
}

@Injectable({ providedIn: 'root' })
export class ReferralService {
  private http = inject(HttpClient);
  private base = `${environment.api}referral`;

  overview() {
    return this.http.get<ReferralOverview>(this.base);
  }
}
