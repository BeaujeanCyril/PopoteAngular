import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { Recipe } from '../../models/recipe.model';
import { CUISINE_MAP, CUISINES_LIST } from '../../models/constants';
import { RecipeService } from '../../services/recipe.service';
import { StorageService } from '../../services/storage.service';

@Component({
  selector: 'app-catalog',
  standalone: true,
  imports: [FormsModule, CommonModule],
  template: `
    <section class="section">
      <h2 class="section-title">\uD83D\uDCD6 Catalogue des recettes</h2>

      <!-- Filters -->
      <div class="form-row">
        <div class="form-group" style="flex:2">
          <label>\uD83D\uDD0D Recherche</label>
          <input type="text" [(ngModel)]="searchText" (ngModelChange)="applyFilters()" placeholder="Nom, description ou ingr\u00e9dient...">
        </div>
        <div class="form-group">
          <label>Cuisine</label>
          <select [(ngModel)]="filterCuisine" (ngModelChange)="applyFilters()">
            <option value="">Toutes</option>
            @for (c of cuisinesList; track c.id) {
              <option [value]="c.id">{{ c.label }}</option>
            }
          </select>
        </div>
        <div class="form-group">
          <label>Dur\u00e9e max</label>
          <select [(ngModel)]="filterDuration" (ngModelChange)="applyFilters()">
            <option [ngValue]="0">Toutes</option>
            <option [ngValue]="15">15 min</option>
            <option [ngValue]="30">30 min</option>
            <option [ngValue]="45">45 min</option>
            <option [ngValue]="60">1h</option>
            <option [ngValue]="90">1h30</option>
            <option [ngValue]="120">2h</option>
          </select>
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>Type de repas</label>
          <select [(ngModel)]="filterMealType" (ngModelChange)="applyFilters()">
            <option value="">Tous</option>
            <option value="D\u00eener">D\u00eener</option>
            <option value="Souper">Souper</option>
            <option value="Go\u00fbter">Go\u00fbter</option>
          </select>
        </div>
        <div class="form-group">
          <label>Budget</label>
          <select [(ngModel)]="filterBudget" (ngModelChange)="applyFilters()">
            <option [ngValue]="0">Tous</option>
            <option [ngValue]="1">\uD83D\uDCB0 \u00c9conomique</option>
            <option [ngValue]="2">\uD83D\uDCB0\uD83D\uDCB0 Mod\u00e9r\u00e9</option>
            <option [ngValue]="3">\uD83D\uDCB0\uD83D\uDCB0\uD83D\uDCB0 Confort</option>
          </select>
        </div>
        <div class="form-group">
          <label>Cat\u00e9gorie</label>
          <select [(ngModel)]="filterCategory" (ngModelChange)="applyFilters()">
            <option value="">Toutes</option>
            <option value="viande">Viande</option>
            <option value="poisson">Poisson</option>
            <option value="v\u00e9g\u00e9tarien">V\u00e9g\u00e9tarien</option>
            <option value="vegan">V\u00e9gan</option>
          </select>
        </div>
        <div class="form-group">
          <label>Pr\u00e9f\u00e9rence</label>
          <select [(ngModel)]="filterPref" (ngModelChange)="applyFilters()">
            <option value="">Toutes</option>
            <option value="liked">Aim\u00e9es \u2764\uFE0F</option>
            <option value="disliked">Exclues \uD83D\uDC4E</option>
            <option value="unrated">Non not\u00e9es</option>
          </select>
        </div>
      </div>
      <div class="form-row">
        <div class="form-group" style="flex:2">
          <label>\uD83E\uDD55 Recherche par ingr\u00e9dient</label>
          <input type="text" [(ngModel)]="searchIngredient" (ngModelChange)="applyFilters()" placeholder="Ex: tomates, poulet...">
        </div>
        <div class="form-group">
          <label>Trier par</label>
          <select [(ngModel)]="sortBy" (ngModelChange)="applyFilters()">
            <option value="az">A-Z</option>
            <option value="za">Z-A</option>
            <option value="time-asc">Dur\u00e9e \u2191</option>
            <option value="time-desc">Dur\u00e9e \u2193</option>
            <option value="budget-asc">Budget \u2191</option>
            <option value="budget-desc">Budget \u2193</option>
          </select>
        </div>
        <div class="form-group" style="display:flex;align-items:flex-end">
          <button class="exp-btn" (click)="resetFilters()">R\u00e9initialiser</button>
        </div>
      </div>

      <!-- Stats -->
      <div class="catalog-stats">
        {{ filtered.length }} recettes trouv\u00e9es, {{ likedCount }} aim\u00e9es, {{ dislikedCount }} exclues
      </div>

      <!-- Recipe cards -->
      @for (r of paginatedRecipes; track r._idx) {
        <div class="recipe-card">
          <div class="recipe-info">
            <h3>{{ r.n }}</h3>
            <p>{{ r.d }}</p>
            <p class="recipe-meta">
              <span>{{ getCuisineEmoji(r.c) }} {{ r.c }}</span>
              <span>\u23F1\uFE0F {{ r.t }}</span>
              @for (tp of r.tp; track tp) {
                <span>\uD83C\uDF7D\uFE0F {{ tp }}</span>
              }
              <span>{{ getBudgetDisplay(r.b) }}</span>
            </p>
            <p><strong>Ingr\u00e9dients :</strong> {{ r.ing.join(', ') }}</p>
          </div>
          <div class="like-btns">
            <button class="like-btn" [class.liked]="getPreference(r._idx) === 'like'" (click)="toggleLike(r._idx)">\u2764\uFE0F</button>
            <button class="like-btn" [class.disliked]="getPreference(r._idx) === 'dislike'" (click)="toggleDislike(r._idx)">\uD83D\uDC4E</button>
            <a [href]="getGoogleLink(r.n)" target="_blank" rel="noopener" class="exp-btn">Voir la recette</a>
          </div>
        </div>
      }

      <!-- Pagination -->
      @if (totalPages > 1) {
        <div class="catalog-pagination">
          <button (click)="goToPage(currentPage - 1)" [disabled]="currentPage === 1">\u25C0 Pr\u00e9c\u00e9dent</button>
          <span>Page {{ currentPage }} / {{ totalPages }}</span>
          <button (click)="goToPage(currentPage + 1)" [disabled]="currentPage === totalPages">Suivant \u25B6</button>
        </div>
      }

      <!-- Export/Import -->
      <div class="export-bar">
        <button class="exp-btn" (click)="exportPreferences()">\uD83D\uDCE5 Exporter pr\u00e9f\u00e9rences</button>
        <button class="exp-btn" (click)="fileInput.click()">\uD83D\uDCE4 Importer pr\u00e9f\u00e9rences</button>
        <input #fileInput type="file" accept=".json" (change)="importPreferences($event)" style="display:none">
      </div>
    </section>
  `
})
export class CatalogComponent implements OnInit, OnDestroy {
  private readonly recipeService = inject(RecipeService);
  private readonly storage = inject(StorageService);
  private sub!: Subscription;

  readonly cuisinesList = CUISINES_LIST;
  readonly cuisineMap = CUISINE_MAP;

  allRecipes: { _idx: number; n: string; d: string; t: string; c: string; tags: string[]; ing: string[]; tp: string[]; b: number }[] = [];
  filtered: typeof this.allRecipes = [];
  paginatedRecipes: typeof this.allRecipes = [];
  prefs: { [idx: number]: string } = {};

  // Filters
  searchText = '';
  searchIngredient = '';
  filterCuisine = '';
  filterDuration = 0;
  filterMealType = '';
  filterBudget = 0;
  filterCategory = '';
  filterPref = '';
  sortBy = 'az';

  // Pagination
  currentPage = 1;
  pageSize = 20;
  totalPages = 1;

  // Stats
  likedCount = 0;
  dislikedCount = 0;

  ngOnInit(): void {
    this.prefs = this.storage.loadPrefs();
    this.sub = this.recipeService.recipes$.subscribe(recipes => {
      this.allRecipes = recipes.map((r, i) => ({ ...r, _idx: i }));
      this.updateStats();
      this.applyFilters();
    });
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }

  updateStats(): void {
    this.likedCount = Object.values(this.prefs).filter(v => v === 'like').length;
    this.dislikedCount = Object.values(this.prefs).filter(v => v === 'dislike').length;
  }

  applyFilters(): void {
    const search = this.searchText.toLowerCase();
    const ingSearch = this.searchIngredient.toLowerCase();

    let result = this.allRecipes.filter(r => {
      if (search && !r.n.toLowerCase().includes(search) && !r.d.toLowerCase().includes(search) && !r.ing.some(i => i.toLowerCase().includes(search))) return false;
      if (ingSearch && !r.ing.some(i => i.toLowerCase().includes(ingSearch))) return false;
      if (this.filterCuisine && r.c !== this.filterCuisine) return false;
      if (this.filterDuration && this.recipeService.parseTime(r.t) > this.filterDuration) return false;
      if (this.filterMealType && !r.tp.includes(this.filterMealType)) return false;
      if (this.filterBudget && r.b > this.filterBudget) return false;
      if (this.filterCategory && !r.tags.includes(this.filterCategory)) return false;
      if (this.filterPref === 'liked' && this.prefs[r._idx] !== 'like') return false;
      if (this.filterPref === 'disliked' && this.prefs[r._idx] !== 'dislike') return false;
      if (this.filterPref === 'unrated' && this.prefs[r._idx]) return false;
      return true;
    });

    // Sort
    result = this.sortRecipes(result);

    this.filtered = result;
    this.totalPages = Math.max(1, Math.ceil(result.length / this.pageSize));
    if (this.currentPage > this.totalPages) this.currentPage = 1;
    this.paginate();
  }

  sortRecipes(arr: typeof this.allRecipes): typeof this.allRecipes {
    const sorted = [...arr];
    switch (this.sortBy) {
      case 'az': return sorted.sort((a, b) => a.n.localeCompare(b.n));
      case 'za': return sorted.sort((a, b) => b.n.localeCompare(a.n));
      case 'time-asc': return sorted.sort((a, b) => this.recipeService.parseTime(a.t) - this.recipeService.parseTime(b.t));
      case 'time-desc': return sorted.sort((a, b) => this.recipeService.parseTime(b.t) - this.recipeService.parseTime(a.t));
      case 'budget-asc': return sorted.sort((a, b) => a.b - b.b);
      case 'budget-desc': return sorted.sort((a, b) => b.b - a.b);
      default: return sorted;
    }
  }

  paginate(): void {
    const start = (this.currentPage - 1) * this.pageSize;
    this.paginatedRecipes = this.filtered.slice(start, start + this.pageSize);
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    this.paginate();
  }

  resetFilters(): void {
    this.searchText = '';
    this.searchIngredient = '';
    this.filterCuisine = '';
    this.filterDuration = 0;
    this.filterMealType = '';
    this.filterBudget = 0;
    this.filterCategory = '';
    this.filterPref = '';
    this.sortBy = 'az';
    this.currentPage = 1;
    this.applyFilters();
  }

  getCuisineEmoji(cuisine: string): string {
    return this.cuisineMap[cuisine] || '';
  }

  getBudgetDisplay(b: number): string {
    return '\uD83D\uDCB0'.repeat(b);
  }

  getGoogleLink(name: string): string {
    return 'https://www.google.com/search?q=recette+' + encodeURIComponent(name);
  }

  getPreference(idx: number): string | null {
    return this.prefs[idx] || null;
  }

  toggleLike(idx: number): void {
    if (this.prefs[idx] === 'like') {
      this.storage.setLike(idx, null);
      delete this.prefs[idx];
    } else {
      this.storage.setLike(idx, 'like');
      this.prefs[idx] = 'like';
    }
    this.updateStats();
  }

  toggleDislike(idx: number): void {
    if (this.prefs[idx] === 'dislike') {
      this.storage.setLike(idx, null);
      delete this.prefs[idx];
    } else {
      this.storage.setLike(idx, 'dislike');
      this.prefs[idx] = 'dislike';
    }
    this.updateStats();
  }

  exportPreferences(): void {
    const data = JSON.stringify(this.prefs, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'popote-preferences.json';
    a.click();
    URL.revokeObjectURL(url);
  }

  importPreferences(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files?.length) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = JSON.parse(reader.result as string);
        this.prefs = imported;
        this.storage.savePrefs(imported);
        this.updateStats();
        this.applyFilters();
      } catch {
        alert('Fichier invalide');
      }
    };
    reader.readAsText(input.files[0]);
    input.value = '';
  }
}
