export interface Recipe {
  n: string;       // name
  d: string;       // description
  t: string;       // time (e.g. "1h", "30 min")
  c: string;       // cuisine
  tags: string[];  // e.g. ["viande"], ["vegan","v\u00e9g\u00e9tarien"]
  ing: string[];   // ingredients
  tp: string[];    // meal types: "D\u00eener","Souper","Go\u00fbter"
  b: number;       // budget 1-3
}

export interface IndexedRecipe extends Recipe {
  _idx: number;
}

export interface Meal {
  type: string;     // "D\u00eener","Souper","Go\u00fbter"
  nom: string;
  description: string;
  temps: string;
  _idx: number;     // index in R[]
}

export interface DayMenu {
  jour: string;     // "Lundi","Mardi",...
  repas: Meal[];
}

export interface ShoppingList {
  [category: string]: string[];
}

export interface MenuData {
  jours: DayMenu[];
  liste_courses: ShoppingList;
  _customItems?: string[];
  _edits?: { [key: string]: string };
  _recipeExtras?: { [key: string]: string[] };
}

export interface SavedMenu {
  name: string;
  date: string;
  people: number;
  menu: MenuData;
}

export interface PlannerConfig {
  diets: string[];
  cuisines: string[];
  meals: string[];
  maxBudget: number;
  maxTime: number;
  month: number;
  favOnly: boolean;
}

export interface StockItem {
  name: string;
  currentQuantity: number;
  idealQuantity: number;
  magasin: string;
}

export interface Magasin {
  id: number;
  name: string;
  emoji: string;
}
