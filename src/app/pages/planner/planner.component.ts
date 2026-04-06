import { Component, inject, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { DayMenu, Magasin, MenuData, SavedMenu, ShoppingList, StockItem } from '../../models/recipe.model';
import { CUISINES_LIST, DAYS, EMOJIS } from '../../models/constants';
import { RecipeService } from '../../services/recipe.service';
import { StorageService } from '../../services/storage.service';
import { ShoppingService } from '../../services/shopping.service';

@Component({
  selector: 'app-planner',
  standalone: true,
  imports: [FormsModule, CommonModule],
  template: `
    <section class="section">
      <h2 class="section-title">\uD83E\uDE84 Planificateur de menus</h2>

      <!-- Shopping link -->
      <div class="section">
        <div class="section-title"><span>\uD83D\uDED2</span> Lien Shopping</div>
        <p class="hint" style="margin-bottom: 12px">Connectez votre boutique Shopping pour voir les ingrédients déjà en stock.</p>
        <div class="form-row">
          <div class="form-group">
            <label>Code boutique Shopping</label>
            <div style="display:flex;gap:8px">
              <input type="text" [(ngModel)]="boutiqueCode" placeholder="Code PIN 6 chiffres" maxlength="6" style="flex:1">
              <button class="gen-btn" style="width:auto;padding:12px 20px;font-size:.9rem" (click)="linkBoutique()">
                {{ boutiqueLinked ? '\u2705 Connecté' : '\uD83D\uDD17 Connecter' }}
              </button>
              <button *ngIf="boutiqueLinked" class="gen-btn" style="width:auto;padding:12px 20px;font-size:.9rem;background:linear-gradient(135deg,#e74c3c,#c0392b)" (click)="unlinkBoutique()">
                \u2715
              </button>
            </div>
          </div>
        </div>
        <div *ngIf="stockItems.length > 0" class="hint" style="color:var(--green)">
          \u2705 {{ stockItems.length }} articles en stock dans votre boutique
        </div>
      </div>

      <!-- Personnes -->
      <div class="form-group">
        <label>\uD83D\uDC65 Personnes</label>
        <div class="pills">
          @for (n of [1,2,3,4,5,6,7,8]; track n) {
            <div class="pill">
              <input type="radio" [id]="'ppl-'+n" name="people" [checked]="people === n" (change)="people = n">
              <label [for]="'ppl-'+n">{{ n }}</label>
            </div>
          }
        </div>
      </div>

      <!-- Jours -->
      <div class="form-group">
        <label>\uD83D\uDCC5 Jours</label>
        <div class="pills">
          @for (n of [3,4,5,6,7]; track n) {
            <div class="pill">
              <input type="radio" [id]="'days-'+n" name="days" [checked]="days === n" (change)="days = n">
              <label [for]="'days-'+n">{{ n }}j</label>
            </div>
          }
        </div>
      </div>

      <!-- Budget -->
      <div class="form-group">
        <label>\uD83D\uDCB0 Budget</label>
        <div class="pills">
          <div class="pill">
            <input type="radio" id="bud-1" name="budget" [checked]="maxBudget === 1" (change)="maxBudget = 1">
            <label for="bud-1">\uD83D\uDCB0</label>
          </div>
          <div class="pill">
            <input type="radio" id="bud-2" name="budget" [checked]="maxBudget === 2" (change)="maxBudget = 2">
            <label for="bud-2">\uD83D\uDCB0\uD83D\uDCB0</label>
          </div>
          <div class="pill">
            <input type="radio" id="bud-3" name="budget" [checked]="maxBudget === 3" (change)="maxBudget = 3">
            <label for="bud-3">\uD83D\uDCB0\uD83D\uDCB0\uD83D\uDCB0</label>
          </div>
          <div class="pill">
            <input type="radio" id="bud-all" name="budget" [checked]="maxBudget === 999" (change)="maxBudget = 999">
            <label for="bud-all">Tous</label>
          </div>
        </div>
      </div>

      <div class="form-row">
        <div class="form-group">
          <label>\uD83D\uDCC6 Jour de d\u00e9part</label>
          <select [(ngModel)]="startDay">
            @for (d of daysList; track d; let i = $index) {
              <option [ngValue]="i">{{ d }}</option>
            }
          </select>
        </div>
        <div class="form-group">
          <label>\uD83C\uDF31 Mois (saisonnalit\u00e9)</label>
          <select [(ngModel)]="month">
            <option [ngValue]="-1">Aucun</option>
            <option [ngValue]="0">Janvier</option>
            <option [ngValue]="1">F\u00e9vrier</option>
            <option [ngValue]="2">Mars</option>
            <option [ngValue]="3">Avril</option>
            <option [ngValue]="4">Mai</option>
            <option [ngValue]="5">Juin</option>
            <option [ngValue]="6">Juillet</option>
            <option [ngValue]="7">Ao\u00fbt</option>
            <option [ngValue]="8">Septembre</option>
            <option [ngValue]="9">Octobre</option>
            <option [ngValue]="10">Novembre</option>
            <option [ngValue]="11">D\u00e9cembre</option>
          </select>
        </div>
      </div>

      <!-- Diets -->
      <div class="form-group">
        <label>\uD83E\uDD57 R\u00e9gimes alimentaires</label>
        <div class="pills">
          @for (diet of dietOptions; track diet; let i = $index) {
            <div class="pill">
              <input type="checkbox" [id]="'diet-'+i" [checked]="diets.includes(diet)" (change)="toggleDiet(diet)">
              <label [for]="'diet-'+i">{{ diet }}</label>
            </div>
          }
        </div>
      </div>

      <!-- Allergies -->
      <div class="form-group">
        <label>\u26A0\uFE0F Allergies / intol\u00e9rances</label>
        <div class="checks">
          @for (al of allergenOptions; track al; let i = $index) {
            <div class="chk">
              <input type="checkbox" [id]="'al-'+i" [checked]="allergies.includes(al)" (change)="toggleAllergy(al)">
              <label [for]="'al-'+i">{{ al }}</label>
            </div>
          }
        </div>
      </div>

      <!-- Use stock -->
      @if (boutiqueLinked) {
        <div class="form-group">
          <div class="chk">
            <input type="checkbox" id="use-stock" [checked]="useStock" (change)="useStock = !useStock">
            <label for="use-stock">\uD83D\uDED2 Utiliser ce que j'ai en stock ({{ stockItems.length }} articles)</label>
          </div>
          <p class="hint">Priorise les recettes avec vos ingr\u00e9dients Shopping</p>
        </div>
      }

      <!-- Cuisines -->
      <div class="form-group">
        <label>\uD83C\uDF0D Cuisines</label>
        <div class="checks">
          @for (c of cuisinesList; track c.id; let i = $index) {
            <div class="chk">
              <input type="checkbox" [id]="'cuisine-'+i" [checked]="cuisines.includes(c.id)" (change)="toggleCuisine(c.id)">
              <label [for]="'cuisine-'+i">{{ c.label }}</label>
            </div>
          }
        </div>
      </div>

      <!-- Cook time & meal types -->
      <div class="form-row">
        <div class="form-group">
          <label>\u23F1\uFE0F Temps de pr\u00e9paration max</label>
          <select [(ngModel)]="maxTime">
            <option [ngValue]="30">30 min</option>
            <option [ngValue]="45">45 min</option>
            <option [ngValue]="60">1h</option>
            <option [ngValue]="90">1h30</option>
            <option [ngValue]="120">2h</option>
            <option [ngValue]="999">Illimit\u00e9</option>
          </select>
        </div>
        <div class="form-group">
          <label>\uD83C\uDF7D\uFE0F Repas par jour</label>
          <div class="checks">
            @for (m of mealOptions; track m; let i = $index) {
              <div class="chk">
                <input type="checkbox" [id]="'meal-'+i" [checked]="meals.includes(m)" (change)="toggleMeal(m)">
                <label [for]="'meal-'+i">{{ m }}</label>
              </div>
            }
          </div>
        </div>
        <div class="form-group">
          <label>\u2764\uFE0F Favoris uniquement</label>
          <div class="checks">
            <div class="chk">
              <input type="checkbox" id="favonly" [(ngModel)]="favOnly">
              <label for="favonly">Uniquement mes recettes aim\u00e9es</label>
            </div>
          </div>
        </div>
      </div>

      <!-- Generate button -->
      <button class="gen-btn" (click)="generateMenu()" [disabled]="generating || !recipesLoaded">
        {{ !recipesLoaded ? 'Chargement des recettes...' : generating ? 'G\u00e9n\u00e9ration en cours...' : '\uD83E\uDE84 G\u00e9n\u00e9rer mon menu' }}
      </button>

      <!-- Results -->
      @if (menuData) {
        <h3 class="section-title">\uD83D\uDCCB Menu g\u00e9n\u00e9r\u00e9</h3>
        @for (day of menuData.jours; track day.jour) {
          <div class="day-card">
            <div class="day-hdr" [class.open]="expandedDays.has(day.jour)" (click)="toggleDay(day.jour)">
              {{ getDayEmoji(day.jour) }} {{ day.jour }}
              <span class="arrow">{{ expandedDays.has(day.jour) ? '\u25B2' : '\u25BC' }}</span>
            </div>
            @if (expandedDays.has(day.jour)) {
              <div class="day-body open">
                @for (meal of day.repas; track meal._idx) {
                  <div class="meal-block">
                    <span class="meal-type">{{ meal.type }}</span>
                    <span class="meal-name">{{ meal.nom }}</span>
                    <span class="meal-desc">{{ meal.description }}</span>
                    <span>\u23F1\uFE0F {{ meal.temps }}</span>
                    <div class="meal-links">
                      <button class="meal-refresh" (click)="refreshMeal(day, meal)" title="Remplacer">\uD83D\uDD04</button>
                      <button class="meal-delete" (click)="deleteMeal(day, meal)" title="Supprimer">\uD83D\uDDD1\uFE0F</button>
                      <a [href]="getGoogleLink(meal.nom)" target="_blank" rel="noopener" class="exp-btn">Voir</a>
                    </div>
                  </div>
                }
              </div>
            }
          </div>
        }

        <!-- Shopping list -->
        @if (menuData.liste_courses) {
          <div class="shop-section">
            <h3 class="section-title">\uD83D\uDED2 Liste de courses</h3>
            @for (cat of getShoppingCategories(); track cat) {
              @if (menuData.liste_courses[cat] && menuData.liste_courses[cat].length > 0) {
                <div class="shop-cat">
                  <h4>{{ cat }}</h4>
                  @for (item of menuData.liste_courses[cat]; track item) {
                    <div class="shop-item" style="display:flex;align-items:center;gap:8px;padding:6px 0;flex-wrap:wrap">
                      <span style="flex:1">{{ item }}</span>
                      @if (isInStock(item)) {
                        <span style="color:var(--green);font-size:.82rem;font-weight:500;background:var(--green-light);padding:2px 8px;border-radius:12px">\uD83C\uDFEA En stock ({{ getStockMagasin(item) }})</span>
                      } @else if (boutiqueLinked) {
                        @if (addingItem === item) {
                          <select [(ngModel)]="selectedMagasinId" style="padding:4px 8px;border-radius:8px;border:1px solid var(--border);font-size:.82rem">
                            @for (m of magasins; track m.id) {
                              <option [ngValue]="m.id">{{ m.emoji }} {{ m.name }}</option>
                            }
                          </select>
                          <button (click)="confirmAddItem(item)" style="background:var(--green);color:#fff;border:none;border-radius:8px;padding:4px 10px;font-size:.82rem;cursor:pointer">\u2713</button>
                          <button (click)="addingItem = ''" style="background:var(--border);color:var(--text);border:none;border-radius:8px;padding:4px 10px;font-size:.82rem;cursor:pointer">\u2715</button>
                        } @else {
                          <button (click)="startAddItem(item)" style="background:var(--accent);color:#fff;border:none;border-radius:50%;width:26px;height:26px;font-size:.9rem;cursor:pointer;display:flex;align-items:center;justify-content:center" title="Ajouter \u00e0 la liste Shopping">+</button>
                        }
                      }
                    </div>
                  }
                </div>
              }
            }
          </div>
        }

        <!-- Save/Export menu -->
        <div class="export-bar">
          <button class="exp-btn" (click)="saveMenu()">\uD83D\uDCBE Sauvegarder le menu</button>
          <button class="exp-btn" (click)="exportMenu()">\uD83D\uDCE5 Exporter le menu</button>
        </div>
      }

      <!-- Saved menus -->
      @if (savedMenus.length > 0) {
        <div class="saved-menus">
          <h3 class="section-title">\uD83D\uDCDA Menus sauvegard\u00e9s</h3>
          @for (sm of savedMenus; track sm.name; let i = $index) {
            <div class="saved-menu-item">
              <div class="saved-menu-info">
                <strong>{{ sm.name }}</strong>
                <span>{{ sm.date }} \u2014 {{ sm.people }} pers.</span>
              </div>
              <button class="saved-menu-btn" (click)="loadMenu(sm)">\uD83D\uDCE5 Charger</button>
              <button class="saved-menu-btn" (click)="deleteSavedMenu(i)">\uD83D\uDDD1\uFE0F</button>
            </div>
          }
        </div>
      }
    </section>
  `
})
export class PlannerComponent implements OnInit, OnDestroy {
  private readonly recipeService = inject(RecipeService);
  private readonly storage = inject(StorageService);
  private readonly shoppingService = inject(ShoppingService);
  private readonly cdr = inject(ChangeDetectorRef);
  private sub!: Subscription;

  readonly daysList = DAYS;
  readonly cuisinesList = CUISINES_LIST;
  readonly dietOptions = ['Omnivore', 'V\u00e9g\u00e9tarien', 'V\u00e9gan', 'Sans gluten'];
  readonly mealOptions = ['D\u00eener', 'Souper', 'Go\u00fbter'];
  readonly allergenOptions = [
    'Lactose', 'Gluten', '\u0152ufs', 'Arachides', 'Fruits \u00e0 coque',
    'Soja', 'Poisson', 'Crustac\u00e9s', 'Mollusques', 'C\u00e9leri',
    'Moutarde', 'S\u00e9same', 'Lupin', 'Sulfites', 'Porc'
  ];
  readonly Math = Math;

  // Profile settings
  people = 2;
  days = 5;
  maxBudget = 3;
  startDay = 0;
  month = -1;
  maxTime = 60;
  favOnly = false;

  // Preferences
  diets: string[] = ['Omnivore'];
  allergies: string[] = [];
  cuisines: string[] = [];
  meals: string[] = ['D\u00eener', 'Souper'];

  // Inputs
  useStock = true;

  // Shopping integration
  boutiqueCode = '';
  boutiqueLinked = false;
  stockItems: StockItem[] = [];
  stockNames: string[] = [];
  magasins: Magasin[] = [];
  addingItem = '';
  selectedMagasinId: number | null = null;

  // State
  generating = false;
  recipesLoaded = false;
  menuData: MenuData | null = null;
  expandedDays = new Set<string>();
  savedMenus: SavedMenu[] = [];

  private route = inject(ActivatedRoute);

  ngOnInit(): void {
    this.savedMenus = this.storage.loadSavedMenus();
    this.sub = this.recipeService.recipes$.subscribe(recipes => {
      this.recipesLoaded = recipes.length > 0;
      this.cdr.detectChanges();
    });

    // Auto-connect if code passed via URL (?code=XXXXXX from portal)
    const urlCode = this.route.snapshot.queryParamMap.get('code');
    if (urlCode && urlCode.length === 6) {
      this.boutiqueCode = urlCode;
      this.shoppingService.setBoutiqueCode(urlCode);
      this.loadStock();
    } else {
      const code = this.shoppingService.getBoutiqueCode();
      if (code) {
        this.boutiqueCode = code;
        this.loadStock();
      }
    }
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }

  // Diet pills
  toggleDiet(diet: string): void {
    const idx = this.diets.indexOf(diet);
    if (idx >= 0) {
      this.diets.splice(idx, 1);
    } else {
      this.diets.push(diet);
    }
  }

  // Allergies
  toggleAllergy(al: string): void {
    const lower = al.toLowerCase();
    const idx = this.allergies.indexOf(lower);
    if (idx >= 0) {
      this.allergies.splice(idx, 1);
    } else {
      this.allergies.push(lower);
    }
  }

  // Available ingredients (from stock)
  private getAvailableIngredients(): string[] {
    return this.useStock ? this.stockNames : [];
  }

  // Cuisines
  toggleCuisine(id: string): void {
    const idx = this.cuisines.indexOf(id);
    if (idx >= 0) {
      this.cuisines.splice(idx, 1);
    } else {
      this.cuisines.push(id);
    }
  }

  // Meals
  toggleMeal(m: string): void {
    const idx = this.meals.indexOf(m);
    if (idx >= 0) {
      this.meals.splice(idx, 1);
    } else {
      this.meals.push(m);
    }
  }

  // Day toggle
  toggleDay(jour: string): void {
    const next = new Set(this.expandedDays);
    if (next.has(jour)) {
      next.delete(jour);
    } else {
      next.add(jour);
    }
    this.expandedDays = next;
  }

  getDayEmoji(jour: string): string {
    return EMOJIS[jour] || '';
  }

  // Shopping integration
  linkBoutique(): void {
    if (!this.boutiqueCode) return;
    this.shoppingService.setBoutiqueCode(this.boutiqueCode);
    this.loadStock();
  }

  unlinkBoutique(): void {
    this.shoppingService.clearBoutiqueCode();
    this.boutiqueCode = '';
    this.boutiqueLinked = false;
    this.stockItems = [];
    this.stockNames = [];
  }

  isInStock(item: string): boolean {
    const l = item.toLowerCase();
    return this.stockNames.some(s => l.includes(s) || s.includes(l));
  }

  getStockMagasin(item: string): string {
    const l = item.toLowerCase();
    const match = this.stockItems.find(s => l.includes(s.name.toLowerCase()) || s.name.toLowerCase().includes(l));
    return match ? match.magasin : '';
  }

  startAddItem(item: string): void {
    this.addingItem = item;
    // Pre-select first magasin
    if (this.magasins.length > 0 && !this.selectedMagasinId) {
      this.selectedMagasinId = this.magasins[0].id;
    }
  }

  confirmAddItem(item: string): void {
    if (!this.selectedMagasinId) return;
    this.shoppingService.addItem(this.selectedMagasinId, item).subscribe({
      next: () => {
        this.addingItem = '';
        // Refresh stock to reflect the new item
        this.loadStock();
      },
      error: () => {
        this.addingItem = '';
      }
    });
  }

  private loadStock(): void {
    this.shoppingService.fetchStock().subscribe({
      next: (items) => {
        this.stockItems = items;
        this.stockNames = items.map(i => i.name.toLowerCase());
        this.boutiqueLinked = true;
        this.cdr.detectChanges();
      },
      error: () => {
        this.stockItems = [];
        this.stockNames = [];
        this.boutiqueLinked = false;
        this.cdr.detectChanges();
      }
    });
    this.shoppingService.fetchMagasins().subscribe({
      next: (magasins) => {
        this.magasins = magasins;
        if (magasins.length > 0) this.selectedMagasinId = magasins[0].id;
        this.cdr.detectChanges();
      }
    });
  }

  // Generate menu
  generateMenu(): void {
    this.generating = true;
    this.recipeService.allergies = this.allergies;
    this.recipeService.availableIngredients = this.getAvailableIngredients();

    const cfg = {
      diets: this.diets,
      cuisines: this.cuisines,
      meals: this.meals,
      maxBudget: this.maxBudget,
      maxTime: this.maxTime,
      month: this.month,
      favOnly: this.favOnly
    };

    const usedSet = new Set<number>();
    const jours: DayMenu[] = [];

    for (let d = 0; d < this.days; d++) {
      const dayIdx = (this.startDay + d) % 7;
      const dayName = DAYS[dayIdx];
      const repas = [];

      for (const mealType of this.meals) {
        const meal = this.recipeService.pickRecipe(mealType, cfg, usedSet);
        if (meal) {
          usedSet.add(meal._idx);
          repas.push(meal);
        }
      }

      jours.push({ jour: dayName, repas });
    }

    const liste_courses = this.recipeService.buildShoppingList(jours, this.getAvailableIngredients());

    this.menuData = { jours, liste_courses };
    this.expandedDays = new Set(jours.map(j => j.jour));
    this.generating = false;
  }

  // Refresh a single meal
  refreshMeal(day: DayMenu, meal: any): void {
    if (!this.menuData) return;
    this.recipeService.allergies = this.allergies;
    this.recipeService.availableIngredients = this.getAvailableIngredients();

    const cfg = {
      diets: this.diets,
      cuisines: this.cuisines,
      meals: this.meals,
      maxBudget: this.maxBudget,
      maxTime: this.maxTime,
      month: this.month,
      favOnly: this.favOnly
    };

    const usedSet = new Set<number>();
    this.menuData.jours.forEach(j => j.repas.forEach(r => usedSet.add(r._idx)));

    const newMeal = this.recipeService.pickRecipe(meal.type, cfg, usedSet);
    if (newMeal) {
      const idx = day.repas.indexOf(meal);
      if (idx >= 0) {
        day.repas[idx] = newMeal;
        this.menuData.liste_courses = this.recipeService.buildShoppingList(this.menuData.jours, this.getAvailableIngredients());
      }
    }
  }

  // Delete a meal
  deleteMeal(day: DayMenu, meal: any): void {
    if (!this.menuData) return;
    day.repas = day.repas.filter(r => r !== meal);
    this.menuData.liste_courses = this.recipeService.buildShoppingList(this.menuData.jours, this.getAvailableIngredients());
  }

  getGoogleLink(name: string): string {
    return 'https://www.google.com/search?q=recette+' + encodeURIComponent(name);
  }

  getShoppingCategories(): string[] {
    if (!this.menuData?.liste_courses) return [];
    return Object.keys(this.menuData.liste_courses);
  }

  // Save menu
  saveMenu(): void {
    if (!this.menuData) return;
    const name = prompt('Nom du menu :') || 'Menu ' + new Date().toLocaleDateString('fr-FR');
    const saved: SavedMenu = {
      name,
      date: new Date().toLocaleDateString('fr-FR'),
      people: this.people,
      menu: this.menuData
    };
    this.savedMenus.push(saved);
    this.storage.saveSavedMenus(this.savedMenus);
  }

  // Load menu
  loadMenu(sm: SavedMenu): void {
    this.menuData = sm.menu;
    this.people = sm.people;
    this.expandedDays = new Set(sm.menu.jours.map(j => j.jour));
  }

  // Delete saved menu
  deleteSavedMenu(idx: number): void {
    this.savedMenus.splice(idx, 1);
    this.storage.saveSavedMenus(this.savedMenus);
  }

  // Export menu
  exportMenu(): void {
    if (!this.menuData) return;
    const data = JSON.stringify(this.menuData, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'popote-menu.json';
    a.click();
    URL.revokeObjectURL(url);
  }
}
