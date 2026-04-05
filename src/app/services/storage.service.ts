import { Injectable } from '@angular/core';
import { SavedMenu } from '../models/recipe.model';

@Injectable({ providedIn: 'root' })
export class StorageService {

  // ===== MENU PREFERENCES (like/dislike) =====

  loadPrefs(): { [idx: number]: string } {
    try {
      return JSON.parse(localStorage.getItem('menuPrefs') ?? 'null') || {};
    } catch {
      return {};
    }
  }

  savePrefs(prefs: { [idx: number]: string }): void {
    localStorage.setItem('menuPrefs', JSON.stringify(prefs));
  }

  getLike(idx: number): string | null {
    const p = this.loadPrefs();
    return p[idx] || null;
  }

  setLike(idx: number, val: string | null): void {
    const p = this.loadPrefs();
    if (val) {
      p[idx] = val;
    } else {
      delete p[idx];
    }
    this.savePrefs(p);
  }

  getLikedSet(): Set<number> {
    const p = this.loadPrefs();
    const s = new Set<number>();
    Object.keys(p).forEach(k => {
      if (p[k as unknown as number] === 'like') s.add(parseInt(k, 10));
    });
    return s;
  }

  getDislikedSet(): Set<number> {
    const p = this.loadPrefs();
    const s = new Set<number>();
    Object.keys(p).forEach(k => {
      if (p[k as unknown as number] === 'dislike') s.add(parseInt(k, 10));
    });
    return s;
  }

  // ===== SAVED MENUS =====

  loadSavedMenus(): SavedMenu[] {
    try {
      return JSON.parse(localStorage.getItem('savedMenus') ?? 'null') || [];
    } catch {
      return [];
    }
  }

  saveSavedMenus(menus: SavedMenu[]): void {
    localStorage.setItem('savedMenus', JSON.stringify(menus));
  }

  // ===== DISCOVERY HISTORY =====

  loadDiscoveryHistory(): { [key: string]: boolean } {
    try {
      return JSON.parse(localStorage.getItem('discHistory') ?? 'null') || {};
    } catch {
      return {};
    }
  }

  saveDiscoveryHistory(h: { [key: string]: boolean }): void {
    localStorage.setItem('discHistory', JSON.stringify(h));
  }
}
