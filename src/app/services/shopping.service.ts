import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { Magasin, StockItem } from '../models/recipe.model';

const STORAGE_KEY = 'popote_user_id';
const API_BASE = 'https://shopping.cyriongames.fr/api/popote';

@Injectable({ providedIn: 'root' })
export class ShoppingService {
  private readonly http = inject(HttpClient);

  setUserId(userId: string): void {
    localStorage.setItem(STORAGE_KEY, userId);
  }

  getUserId(): string | null {
    return localStorage.getItem(STORAGE_KEY);
  }

  clearUserId(): void {
    localStorage.removeItem(STORAGE_KEY);
  }

  fetchStock(): Observable<StockItem[]> {
    const userId = this.getUserId();
    if (!userId) return of([]);
    return this.http.get<{ items: StockItem[] }>(`${API_BASE}/stock?userId=${userId}`).pipe(
      map(response => response.items)
    );
  }

  fetchMagasins(): Observable<Magasin[]> {
    const userId = this.getUserId();
    if (!userId) return of([]);
    return this.http.get<{ magasins: Magasin[] }>(`${API_BASE}/magasins?userId=${userId}`).pipe(
      map(response => response.magasins)
    );
  }

  addItem(magasinId: number, name: string): Observable<any> {
    const userId = this.getUserId();
    if (!userId) return of(null);
    return this.http.post(`${API_BASE}/add-item`, { userId, magasinId, name });
  }
}
