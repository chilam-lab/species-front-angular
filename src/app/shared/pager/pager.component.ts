import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslatePipe } from 'taxon-shared';

/**
 * Paginador simple para tablas que ya tienen todas sus filas en memoria
 * (Historial de análisis, Mis datos). Muestra "a–b de n" y anterior/siguiente;
 * no se muestra si todo cabe en una página. El componente padre corta las
 * filas con pageSlice().
 */
@Component({
  selector: 'app-pager',
  standalone: true,
  imports: [CommonModule, TranslatePipe],
  template: `
    <div class="pager" *ngIf="total > pageSize">
      <span class="range">{{ 'pager.range' | t: { a: page * pageSize + 1, b: last, n: total } }}</span>
      <button type="button" (click)="go(page - 1)" [disabled]="page === 0" [attr.aria-label]="'pager.prev' | t">
        <span class="material-icons" aria-hidden="true">chevron_left</span>
      </button>
      <span>{{ page + 1 }} / {{ pageCount }}</span>
      <button type="button" (click)="go(page + 1)" [disabled]="page + 1 >= pageCount" [attr.aria-label]="'pager.next' | t">
        <span class="material-icons" aria-hidden="true">chevron_right</span>
      </button>
    </div>
  `,
  styles: [`
    .pager { display: flex; align-items: center; justify-content: flex-end; gap: 8px; margin: 8px 0; font-size: .88rem; }
    .range { margin-right: auto; color: #555; }
    button { display: flex; border: 1px solid #c8c8c8; border-radius: 4px; background: #fff; cursor: pointer; padding: 2px; }
    button:disabled { opacity: .4; cursor: default; }
  `],
})
export class PagerComponent {
  @Input() total = 0;
  @Input() pageSize = 10;
  @Input() page = 0;
  @Output() pageChange = new EventEmitter<number>();

  get pageCount(): number {
    return Math.max(1, Math.ceil(this.total / this.pageSize));
  }

  get last(): number {
    return Math.min(this.total, (this.page + 1) * this.pageSize);
  }

  go(p: number): void {
    if (p < 0 || p >= this.pageCount) return;
    this.pageChange.emit(p);
  }
}

/** Filas de la página p; si p quedó fuera (p. ej. tras borrar), usa la última. */
export function pageSlice<T>(rows: T[], page: number, pageSize: number): { page: number; rows: T[] } {
  const last = Math.max(0, Math.ceil(rows.length / pageSize) - 1);
  const p = Math.min(Math.max(0, page), last);
  return { page: p, rows: rows.slice(p * pageSize, (p + 1) * pageSize) };
}
