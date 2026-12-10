import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AsyncPipe, NgFor, NgIf } from '@angular/common';
import { IonContent } from '@ionic/angular';
import { TranslocoDirective } from '@jsverse/transloco'; // ou '@ngneat/transloco' selon ta version
import { map, timer } from 'rxjs';

interface CountdownPart {
  unit: 'days' | 'hours' | 'minutes' | 'seconds';
  value: string;
}

interface Countdown {
  parts: CountdownPart[];
  finished: boolean;
}

// 1er janvier 2027, 00:00 UTC (le mois est 0-indexé en JS)
const MAINTENANCE_END = Date.UTC(2027, 0, 1, 0, 0, 0);

@Component({
  selector: 'app-maintenance',
  standalone: true,
  imports: [IonContent, NgIf, NgFor, AsyncPipe, TranslocoDirective],
  templateUrl: './maintenance.component.html',
  styleUrls: ['./maintenance.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MaintenanceComponent {
  // Émet immédiatement puis toutes les secondes
  readonly countdown$ = timer(0, 1000).pipe(map(() => this.compute()));

  private compute(): Countdown {
    const diff = Math.max(0, MAINTENANCE_END - Date.now());
    const totalSeconds = Math.floor(diff / 1000);

    return {
      finished: diff === 0,
      parts: [
        { unit: 'days', value: this.pad(Math.floor(totalSeconds / 86400)) },
        { unit: 'hours', value: this.pad(Math.floor((totalSeconds % 86400) / 3600)) },
        { unit: 'minutes', value: this.pad(Math.floor((totalSeconds % 3600) / 60)) },
        { unit: 'seconds', value: this.pad(totalSeconds % 60) },
      ],
    };
  }

  private pad(value: number): string {
    return value.toString().padStart(2, '0');
  }
}
