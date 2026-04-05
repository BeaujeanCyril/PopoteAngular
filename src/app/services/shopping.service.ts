import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { Magasin, StockItem } from '../models/recipe.model';

const STORAGE_KEY = 'popote_boutique_code';
const API_BASE = 'https://shopping.cyriongames.fr/api/popote';

@Injectable({ providedIn: 'root' })
export class ShoppingService {
  private readonly http = inject(HttpClient);

  setBoutiqueCode(code: string): void {
    localStorage.setItem(STORAGE_KEY, code);
  }

  getBoutiqueCode(): string | null {
    return localStorage.getItem(STORAGE_KEY);
  }

  clearBoutiqueCode(): void {
    localStorage.removeItem(STORAGE_KEY);
  }

  fetchStock(): Observable<StockItem[]> {
    const code = this.getBoutiqueCode();
    if (!code) return of([]);
    return this.http.get<{ items: StockItem[] }>(`${API_BASE}/stock?code=${code}`).pipe(
      map(response => response.items)
    );
  }

  fetchMagasins(): Observable<Magasin[]> {
    const code = this.getBoutiqueCode();
    if (!code) return of([]);
    return this.http.get<{ magasins: Magasin[] }>(`${API_BASE}/magasins?code=${code}`).pipe(
      map(response => response.magasins)
    );
  }

  addItem(magasinId: number, name: string): Observable<any> {
    const code = this.getBoutiqueCode();
    if (!code) return of(null);
    return this.http.post(`${API_BASE}/add-item`, { code, magasinId, name });
  }
}
