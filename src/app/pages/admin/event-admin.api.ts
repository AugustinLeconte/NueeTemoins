import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';

export interface EventSummary {
  id: string;
  code: string;
  kind: string;
  enabled: boolean;
  title: string;
  countries: Record<string, string>;
  days: number;
}
export interface DayDto {
  day: number;
  xp: number;
  coins: number;
  packs: number;
  frescoId: string | null;
  frescoPiece: number | null;
  challenge: Record<string, string>;
}
export interface EventAdminDto {
  code: string;
  kind: string;
  enabled: boolean;
  translations: Record<string, { title: string; description: string }>;
  countries: Record<string, string>;
  days: DayDto[];
}
export interface AdminFresco {
  id: string;
  imageUrl: string;
  titles: Record<string, string>;
}
export interface FrescoDto {
  imageUrl: string;
  titles: Record<string, string>;
}

@Injectable({ providedIn: 'root' })
export class EventAdminApi {
  private http = inject(HttpClient);
  private baseUrl = `${environment.api}`;

  list() {
    return this.http.get<EventSummary[]>(`${this.baseUrl}admin/events`);
  }
  get(id: string) {
    return this.http.get<EventAdminDto>(`${this.baseUrl}admin/events/${id}`);
  }
  save(id: string | null, dto: EventAdminDto) {
    return id
      ? this.http.put<{ id: string }>(`${this.baseUrl}admin/events/${id}`, dto)
      : this.http.post<{ id: string }>(`${this.baseUrl}admin/events`, dto);
  }
  delete(id: string) {
    return this.http.delete<void>(`${this.baseUrl}admin/events/${id}`);
  }

  frescos() {
    return this.http.get<AdminFresco[]>(`${this.baseUrl}admin/frescos`);
  }
  saveFresco(id: string | null, dto: FrescoDto) {
    return id
      ? this.http.put<{ id: string }>(`${this.baseUrl}admin/frescos/${id}`, dto)
      : this.http.post<{ id: string }>(`${this.baseUrl}admin/frescos`, dto);
  }
  deleteFresco(id: string) {
    return this.http.delete<void>(`${this.baseUrl}admin/frescos/${id}`);
  }

  uploadImage(file: File) {
    const fd = new FormData();
    fd.append('file', file);
    return this.http.post<{ url: string }>(`${this.baseUrl}images`, fd);
  }
}
