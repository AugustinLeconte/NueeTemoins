// src/app/tutorial/tutorial-overlay.component.ts
import { Component, HostListener, OnInit, computed, effect, inject, signal } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { TutorialService, TutorialStep } from '../tutorial.service';

const PAD = 6;
const GAP = 16;
const BUBBLE_H = 220; // hauteur max estimée de la bulle
@Component({
  selector: 'app-tutorial-overlay',
  imports: [TranslocoPipe],
  templateUrl: './tutorial-overlay.component.html',
  styleUrls: ['./tutorial-overlay.component.scss'],
})
export class TutorialOverlayComponent implements OnInit {
  protected tutorial = inject(TutorialService);
  private rect = signal<DOMRect | null>(null);
  private retry?: ReturnType<typeof setTimeout>;

  spotlightStyle = computed(() => {
    const r = this.rect();
    if (!r) return { top: '50%', left: '50%', width: '0px', height: '0px' };
    return {
      top: `${r.top - PAD}px`,
      left: `${r.left - PAD}px`,
      width: `${r.width + PAD * 2}px`,
      height: `${r.height + PAD * 2}px`,
    };
  });

  bubbleStyle = computed(() => {
    const r = this.rect();
    if (!r) return {}; // centrée (CSS par défaut)

    const vw = window.innerWidth;
    const vh = window.innerHeight;

    if (vw >= 768 && r.right < vw / 3) {
      // menu latéral : à droite de l'élément
      return {
        left: `${r.right + PAD + GAP}px`,
        top: `${Math.min(Math.max(16, r.top - 20), vh - BUBBLE_H - 16)}px`,
        transform: 'none',
      };
    }

    const spaceBelow = vh - r.bottom - PAD - GAP;
    const spaceAbove = r.top - PAD - GAP;

    if (spaceBelow >= BUBBLE_H) {
      return { left: '50%', top: `${r.bottom + PAD + GAP}px`, transform: 'translateX(-50%)' };
    }
    if (spaceAbove >= BUBBLE_H) {
      return {
        left: '50%',
        top: 'auto',
        bottom: `${vh - r.top + PAD + GAP}px`,
        transform: 'translateX(-50%)',
      };
    }
    // Élément trop grand : la bulle se colle en bas de l'écran, par-dessus
    return {
      left: '50%',
      top: 'auto',
      bottom: 'calc(16px + env(safe-area-inset-bottom))',
      transform: 'translateX(-50%)',
    };
  });

  constructor() {
    effect((onCleanup) => {
      const step = this.tutorial.current();
      const delay = step?.menu ? 350 : step?.route ? 450 : 0;
      const t = setTimeout(() => this.measure(step), delay);
      onCleanup(() => {
        clearTimeout(t);
        clearTimeout(this.retry);
      });
    });
  }

  private measure(step: TutorialStep | null, attempt = 0) {
    if (!step?.target) {
      this.rect.set(null);
      return;
    }

    const els = Array.from(document.querySelectorAll<HTMLElement>(step.target));
    const visible = els.filter((el) => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    });

    if (!visible.length) {
      if (attempt < 10) {
        this.retry = setTimeout(() => this.measure(step, attempt + 1), 100);
      } else {
        this.rect.set(null); // cible introuvable : bulle centrée plutôt que bloquer
      }
      return;
    }

    const first = visible[0];
    const tall = first.getBoundingClientRect().height > window.innerHeight * 0.5;
    first.scrollIntoView({ block: tall ? 'start' : 'center', behavior: 'instant' });

    const rects = visible.map((el) => el.getBoundingClientRect());
    const top = Math.min(...rects.map((r) => r.top));
    const left = Math.min(...rects.map((r) => r.left));
    const right = Math.max(...rects.map((r) => r.right));
    const bottom = Math.max(...rects.map((r) => r.bottom));
    this.rect.set(new DOMRect(left, top, right - left, bottom - top));
  }

  ngOnInit() {
    this.tutorial.startIfPending();
  }

  @HostListener('window:resize')
  onResize() {
    this.measure(this.tutorial.current());
  }
}
