import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment'; // ADAPTER

export type GameKey = 'WORDLE' | 'MEMORY' | 'GUESS_CARD';

export interface GameEntry {
  rank: number;
  player: string;
  avgXp: number;
  avgAttempts: number | null;
  avgDurationMs: number | null;
  plays: number;
}
export interface GameRanking {
  top: GameEntry[];
  me: GameEntry | null;
  minPlays: number;
  myPlays: number;
}
export interface OverallEntry {
  rank: number;
  player: string;
  score: number;
  plays: number;
  gameRanks: Partial<Record<GameKey, number>>;
}
export interface OverallRanking {
  top: OverallEntry[];
  me: OverallEntry | null;
  minPlays: number;
  myPlays: number;
  remaining: number;
}
export interface GlobalLeaderboard {
  overall: OverallRanking;
  byGame: Record<GameKey, GameRanking>;
}

@Injectable({ providedIn: 'root' })
export class RankingService {
  private http = inject(HttpClient);

  public get(): Observable<GlobalLeaderboard> {
    return this.http.get<GlobalLeaderboard>(`${environment.api}minigames/leaderboard`);
  }
}
