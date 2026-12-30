import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, shareReplay, tap, throwError } from 'rxjs';
import { Card, CardAdmin, CardRequest } from './card.model';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class CardService {
  private http = inject(HttpClient);
  private api = environment.api;
  private cache = new Map<string, { at: number; obs: Observable<Card[]> }>();
  private static readonly TTL = 30 * 60_000;

  getAll(lang = 'fr', country = 'FR'): Observable<Card[]> {
    const key = `${lang}-${country}`;
    const hit = this.cache.get(key);
    if (hit && Date.now() - hit.at < CardService.TTL) return hit.obs;

    const params = new HttpParams().set('lang', lang).set('country', country);
    const obs = this.http.get<Card[]>(`${this.api}cards`, { params }).pipe(
      catchError((e) => {
        this.cache.delete(key);
        return throwError(() => e);
      }),
      shareReplay({ bufferSize: 1, refCount: false }),
    );
    this.cache.set(key, { at: Date.now(), obs });
    return obs;
  }

  getOne(publicId: string, lang = 'fr', country = 'FR'): Observable<Card> {
    const params = new HttpParams().set('lang', lang).set('country', country);
    return this.http.get<Card>(`${this.api}cards/${publicId}`, { params });
  }

  getAdmin(publicId: string) {
    return this.http.get<CardAdmin>(`${this.api}cards/${publicId}/admin`);
  }

  create(req: CardRequest) {
    return this.http.post<Card>(`${this.api}cards`, req).pipe(tap(() => this.cache.clear()));
  }

  update(publicId: string, req: CardRequest) {
    return this.http.put<Card>(`${this.api}cards/${publicId}`, req).pipe(tap(() => this.cache.clear()));
  }

  delete(publicId: string) {
    return this.http.delete<void>(`${this.api}cards/${publicId}`).pipe(tap(() => this.cache.clear()));
  }

  uploadImage(blob: Blob): Observable<string> {
    const fd = new FormData();
    fd.append('file', blob, 'art.png');
    return this.http.post<{ url: string }>(`${this.api}images`, fd).pipe(map((r) => r.url));
  }
}
