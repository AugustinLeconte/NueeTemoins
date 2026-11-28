import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { environment } from '../../environments/environment';
import { tap } from 'rxjs';

export type EventStatus = 'UPCOMING' | 'ACTIVE' | 'ENDED';
export type DayState = 'LOCKED' | 'AVAILABLE' | 'DONE';

export interface Reward {
  xp: number;
  coins: number;
  packs: number;
  frescoId: string | null;
  frescoPiece: number | null;
}
export interface EventDay {
  day: number;
  date: string;
  state: DayState;
  challenge: string | null;
  reward: Reward | null;
}
export interface GameEvent {
  id: string;
  code: string;
  kind: string;
  title: string;
  description: string | null;
  status: EventStatus;
  startDate: string;
  endDate: string;
  days: EventDay[];
}
export interface Fresco {
  id: string;
  title: string;
  imageUrl: string;
  pieces: number[];
  complete: boolean;
}

@Injectable({ providedIn: 'root' })
export class EventsService {
  private http = inject(HttpClient);
  readonly events = signal<GameEvent[]>([]);

  private baseUrl = `${environment.api}`;

  load() {
    this.http.get<GameEvent[]>(`${this.baseUrl}events`).subscribe((e) => this.events.set(e));
  }

  complete(eventId: string, day: number) {
    return this.http.post(`${this.baseUrl}events/${eventId}/days/${day}/complete`, {}).pipe(tap(() => this.load()));
  }
  frescos() {
    return this.http.get<Fresco[]>(`${this.baseUrl}frescos`);
  }
}
