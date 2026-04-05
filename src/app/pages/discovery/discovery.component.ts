import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { IndexedRecipe } from '../../models/recipe.model';
import { CUISINE_MAP } from '../../models/constants';
import { RecipeService } from '../../services/recipe.service';
import { StorageService } from '../../services/storage.service';

@Component({
  selector: 'app-discovery',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="section">
      <h2 class="section-title">\u2728 D\u00e9couverte du jour</h2>

      @if (recipe) {
        <div class="discovery-hero">
          <div class="discovery-card">
            <p style="opacity:0.7">\uD83D\uDCC5 {{ todayDate }}</p>
            <span class="disc-cuisine-badge">{{ getCuisineEmoji(recipe.c) }} {{ recipe.c }}</span>
            <h3 class="disc-recipe-name">{{ recipe.n }}</h3>
            <p class="disc-recipe-desc">{{ recipe.d }}</p>
            <div class="disc-meta">
              <span>\u23F1\uFE0F {{ recipe.t }}</span>
              @for (tp of recipe.tp; track tp) {
                <span>\uD83C\uDF7D\uFE0F {{ tp }}</span>
              }
              <span>{{ getBudgetDisplay(recipe.b) }}</span>
            </div>
            <div class="disc-ingredients">
              <p class="disc-ing-title">\uD83E\uDD55 Ingr\u00e9dients</p>
              <ul class="disc-ing-list">
                @for (ing of recipe.ing; track ing) {
                  <li>{{ ing }}</li>
                }
              </ul>
            </div>
            <div class="disc-actions">
              <a class="disc-btn disc-btn-search" [href]="getGoogleLink(recipe.n)" target="_blank" rel="noopener">
                \uD83D\uDD0D Voir la recette compl\u00e8te
              </a>
              <button class="disc-btn disc-btn-fav" [class.liked]="isFavorite" (click)="toggleFavorite()">
                {{ isFavorite ? '\u2764\uFE0F Retirer des favoris' : '\uD83E\uDD0D Ajouter aux favoris' }}
              </button>
            </div>
          </div>
        </div>

        <div class="discovery-footer">
          <div class="disc-streak">
            \uD83D\uDD25 Streak : {{ streak }} jour{{ streak > 1 ? 's' : '' }} cons\u00e9cutif{{ streak > 1 ? 's' : '' }}
          </div>
        </div>
      } @else {
        <p style="text-align:center;opacity:0.7">Chargement de la recette du jour...</p>
      }
    </section>
  `
})
export class DiscoveryComponent implements OnInit, OnDestroy {
  private readonly recipeService = inject(RecipeService);
  private readonly storage = inject(StorageService);
  private sub!: Subscription;

  recipe: IndexedRecipe | null = null;
  todayDate = '';
  isFavorite = false;
  streak = 0;

  ngOnInit(): void {
    const now = new Date();
    this.todayDate = now.toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

    this.sub = this.recipeService.recipes$.subscribe(recipes => {
      if (recipes.length === 0) return;
      this.recipe = this.recipeService.getDailyRecipe();
      if (this.recipe) {
        this.isFavorite = this.storage.getLike(this.recipe._idx) === 'like';
      }
      this.recordVisit();
      this.calculateStreak();
    });
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }

  getCuisineEmoji(cuisine: string): string {
    return CUISINE_MAP[cuisine] || '';
  }

  getBudgetDisplay(b: number): string {
    return '\uD83D\uDCB0'.repeat(b);
  }

  getGoogleLink(name: string): string {
    return 'https://www.google.com/search?q=recette+' + encodeURIComponent(name);
  }

  toggleFavorite(): void {
    if (!this.recipe) return;
    if (this.isFavorite) {
      this.storage.setLike(this.recipe._idx, null);
      this.isFavorite = false;
    } else {
      this.storage.setLike(this.recipe._idx, 'like');
      this.isFavorite = true;
    }
  }

  private getTodayKey(): string {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  private recordVisit(): void {
    const history = this.storage.loadDiscoveryHistory();
    history[this.getTodayKey()] = true;
    this.storage.saveDiscoveryHistory(history);
  }

  private calculateStreak(): void {
    const history = this.storage.loadDiscoveryHistory();
    let streak = 0;
    const d = new Date();
    while (true) {
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      if (history[key]) {
        streak++;
        d.setDate(d.getDate() - 1);
      } else {
        break;
      }
    }
    this.streak = streak;
  }
}
