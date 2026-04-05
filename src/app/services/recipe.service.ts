import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject } from 'rxjs';
import {
  DayMenu,
  IndexedRecipe,
  Meal,
  PlannerConfig,
  Recipe,
  ShoppingList
} from '../models/recipe.model';
import {
  COMMON_RECIPES,
  DAIRY,
  GLUTEN,
  PROTS,
  SEASONAL,
  VEGS
} from '../models/constants';
import { StorageService } from './storage.service';

@Injectable({ providedIn: 'root' })
export class RecipeService {
  private readonly http = inject(HttpClient);
  private readonly storage = inject(StorageService);

  readonly recipes$ = new BehaviorSubject<Recipe[]>([]);

  /** User state — set by the component before generation */
  allergies: string[] = [];
  availableIngredients: string[] = [];

  constructor() {
    this.http.get<Recipe[]>('/assets/recipes.json').subscribe({
      next: (recipes) => this.recipes$.next(recipes),
      error: (err) => console.error('Failed to load recipes:', err)
    });
  }

  // ===== UTILITIES =====

  parseTime(t: string): number {
    const m = t.match(/(\d+)/);
    if (!m) return 30;
    const v = parseInt(m[1], 10);
    return t.includes('h') && v < 10 ? v * 60 : v;
  }

  shuffle<T>(arr: T[]): T[] {
    const b = [...arr];
    for (let i = b.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [b[i], b[j]] = [b[j], b[i]];
    }
    return b;
  }

  // ===== FILTERING =====

  filterRecipes(
    mealType: string,
    cfg: PlannerConfig,
    exclude: Set<number>,
    recipes?: Recipe[]
  ): Recipe[] {
    const R = recipes ?? this.recipes$.value;
    const disliked = this.storage.getDislikedSet();
    const liked = cfg.favOnly ? this.storage.getLikedSet() : null;
    const sansGluten = cfg.diets.includes('Sans gluten');

    return R.filter((r, idx) => {
      if (exclude.has(idx)) return false;
      if (disliked.has(idx)) return false;
      if (liked && !liked.has(idx)) return false;
      if (!r.tp.includes(mealType)) return false;
      if (r.b > cfg.maxBudget) return false;
      if (this.parseTime(r.t) > cfg.maxTime) return false;
      if (cfg.cuisines.length > 0 && !cfg.cuisines.includes(r.c) && r.c !== 'Autre') return false;
      if (cfg.diets.includes('V\u00e9gan') && !r.tags.includes('vegan')) return false;
      if (cfg.diets.includes('V\u00e9g\u00e9tarien') && !r.tags.includes('v\u00e9g\u00e9tarien') && !r.tags.includes('vegan')) return false;
      // Sans gluten: exclude any recipe containing a gluten ingredient
      if (sansGluten && r.ing.some(i => GLUTEN.some(g => i.toLowerCase().includes(g)) && !i.toLowerCase().includes('riz'))) return false;
      if (this.allergies.length > 0) {
        const al = this.allergies;
        for (const ing of r.ing) {
          if (al.some(a => ing.toLowerCase().includes(a) || a.includes(ing.toLowerCase()))) return false;
        }
        if (al.some(a => a.includes('lactose') || a.includes('lait')) && r.ing.some(i => DAIRY.includes(i))) return false;
        if (al.some(a => a.includes('gluten') || a.includes('bl\u00e9')) && r.ing.some(i => GLUTEN.some(g => i.toLowerCase().includes(g)) && !i.toLowerCase().includes('riz'))) return false;
        if (al.some(a => a.includes('\u0153uf') || a.includes('oeuf')) && r.ing.includes('\u0153ufs')) return false;
      }
      return true;
    });
  }

  // ===== PRIORITIZATION =====

  prioritize(recipes: Recipe[], cfg: PlannerConfig, customAvailable?: string[]): Recipe[] {
    const s = this.shuffle(recipes);
    const seasonal = (cfg.month !== -1) ? (SEASONAL[cfg.month ?? new Date().getMonth()] || []) : [];
    const ig = customAvailable ?? this.availableIngredients;
    if (seasonal.length === 0 && ig.length === 0) return s;
    // Season and available ingredients are light bonuses, not dominant
    // Random factor (0-10) dominates, seasonal/ingredients just nudge (0-2 max)
    return s.map(r => {
      const sS = seasonal.length > 0
        ? Math.min(r.ing.filter(i => seasonal.some(v => i.toLowerCase().includes(v))).length, 2)
        : 0;
      const sI = ig.length > 0
        ? Math.min(r.ing.filter(i => ig.some(v => i.toLowerCase().includes(v) || v.includes(i.toLowerCase()))).length, 2)
        : 0;
      return { r, score: Math.random() * 10 + sS + sI };
    }).sort((a, b) => b.score - a.score).map(x => x.r);
  }

  // ===== PICK RECIPE =====

  pickRecipe(mealType: string, cfg: PlannerConfig, usedSet: Set<number>): Meal | null {
    const R = this.recipes$.value;
    let pool = this.prioritize(this.filterRecipes(mealType, cfg, usedSet), cfg);
    if (pool.length === 0) {
      pool = this.prioritize(this.filterRecipes(mealType, cfg, new Set()), cfg);
    }
    if (pool.length === 0) return null;
    const recipe = pool[0];
    const idx = R.indexOf(recipe);
    return { type: mealType, nom: recipe.n, description: recipe.d, temps: recipe.t, _idx: idx };
  }

  // ===== SHOPPING LIST =====

  buildShoppingList(jours: DayMenu[], manualAvailable?: string[]): ShoppingList {
    const R = this.recipes$.value;
    const all: { [item: string]: boolean } = {};
    const manual = (manualAvailable ?? this.availableIngredients).map(i => i.toLowerCase());

    jours.forEach(j => j.repas.forEach(r => {
      const rec = R[r._idx];
      if (!rec) return;
      rec.ing.forEach(i => {
        // Exclude only manually entered available ingredients, NOT stock items
        if (!manual.some(a => i.toLowerCase().includes(a) || a.includes(i.toLowerCase()))) {
          all[i] = true;
        }
      });
    }));

    const cats: ShoppingList = {
      'Fruits & L\u00e9gumes': [],
      'Prot\u00e9ines': [],
      '\u00c9picerie': [],
      'Cr\u00e9merie': [],
      'Autres': []
    };

    Object.keys(all).forEach(i => {
      const l = i.toLowerCase();
      if (VEGS.some(v => l.includes(v))) {
        cats['Fruits & L\u00e9gumes'].push(i);
      } else if (PROTS.some(p => l.includes(p))) {
        cats['Prot\u00e9ines'].push(i);
      } else if (DAIRY.some(d => l.includes(d))) {
        cats['Cr\u00e9merie'].push(i);
      } else {
        cats['\u00c9picerie'].push(i);
      }
    });

    return cats;
  }

  // ===== DISCOVERY OF THE DAY =====

  getDailyRecipe(): IndexedRecipe | null {
    const R = this.recipes$.value;
    const pool = this.getDiscoveryPool(R);
    if (pool.length === 0) return null;
    const seed = this.getTodaySeed();
    const rng = this.seededRandom(seed);
    const idx = Math.floor(rng() * pool.length);
    return pool[idx];
  }

  // ===== PRIVATE HELPERS =====

  private getDiscoveryPool(recipes: Recipe[]): IndexedRecipe[] {
    return recipes
      .map((r, i) => ({ ...r, _idx: i }))
      .filter(r => !COMMON_RECIPES.has(r.n));
  }

  private seededRandom(seed: number): () => number {
    let s = seed;
    return () => {
      s = (s * 1664525 + 1013904223) & 0xffffffff;
      return (s >>> 0) / 0xffffffff;
    };
  }

  private getTodayDateKey(): string {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  private getTodaySeed(): number {
    const key = this.getTodayDateKey();
    let hash = 0;
    for (let i = 0; i < key.length; i++) {
      hash = ((hash << 5) - hash) + key.charCodeAt(i);
      hash |= 0;
    }
    return Math.abs(hash);
  }
}
