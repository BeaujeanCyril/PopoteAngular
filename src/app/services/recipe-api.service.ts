import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ApiStep {
  id: number;
  number: number;
  description: string;
  duration: number | null;
  type: string | null;
  mode: string | null;
  equipment: string | null;
}

export interface ApiIngredient {
  id: number;
  name: string;
  quantity: string | null;
  unit: string | null;
}

export interface ApiRecipe {
  id: number;
  name: string;
  description: string;
  time: string;
  cuisine: string;
  budget: number;
  tags: string[];
  mealTypes: string[];
  source: string;
  imageUrl: string | null;
  servings: number | null;
  ingredients: ApiIngredient[];
  steps: ApiStep[];
}

export interface ApiRecipesResponse {
  recipes: ApiRecipe[];
  total: number;
}

export interface SearchParams {
  page?: number;
  limit?: number;
  search?: string;
  cuisine?: string;
  tag?: string;
}

@Injectable({ providedIn: 'root' })
export class RecipeApiService {
  private readonly http = inject(HttpClient);
  private readonly API = 'https://api-popote.cyriongames.fr/api';

  /** Search recipes in the API */
  searchRecipes(params: SearchParams = {}): Observable<ApiRecipesResponse> {
    let httpParams = new HttpParams();
    if (params.page != null) httpParams = httpParams.set('page', params.page);
    if (params.limit != null) httpParams = httpParams.set('limit', params.limit);
    if (params.search) httpParams = httpParams.set('search', params.search);
    if (params.cuisine) httpParams = httpParams.set('cuisine', params.cuisine);
    if (params.tag) httpParams = httpParams.set('tag', params.tag);
    return this.http.get<ApiRecipesResponse>(`${this.API}/recipes`, { params: httpParams });
  }

  /** Get a single recipe with full details (ingredients + steps) */
  getRecipe(id: number): Observable<ApiRecipe> {
    return this.http.get<ApiRecipe>(`${this.API}/recipes/${id}`);
  }

  /** Create a custom recipe */
  createRecipe(data: Partial<ApiRecipe>): Observable<ApiRecipe> {
    return this.http.post<ApiRecipe>(`${this.API}/recipes`, data);
  }

  /** Update an existing recipe */
  updateRecipe(id: number, data: Partial<ApiRecipe>): Observable<ApiRecipe> {
    return this.http.put<ApiRecipe>(`${this.API}/recipes/${id}`, data);
  }

  /** Delete a recipe */
  deleteRecipe(id: number): Observable<void> {
    return this.http.delete<void>(`${this.API}/recipes/${id}`);
  }

  /** Add a step to a recipe */
  addStep(recipeId: number, step: Omit<ApiStep, 'id'>): Observable<ApiStep> {
    return this.http.post<ApiStep>(`${this.API}/recipes/${recipeId}/steps`, step);
  }

  /** Update an existing step */
  updateStep(recipeId: number, stepId: number, data: Partial<ApiStep>): Observable<ApiStep> {
    return this.http.put<ApiStep>(`${this.API}/recipes/${recipeId}/steps/${stepId}`, data);
  }

  /** Delete a step from a recipe */
  deleteStep(recipeId: number, stepId: number): Observable<void> {
    return this.http.delete<void>(`${this.API}/recipes/${recipeId}/steps/${stepId}`);
  }

  /** Seed recipes into the API from the static JSON batch */
  seedRecipes(from: number, count: number): Observable<{ seeded: number }> {
    return this.http.post<{ seeded: number }>(`${this.API}/recipes/seed`, { from, count });
  }

  /** Search recipes on Spoonacular (preview, no import) */
  searchSpoonacular(query: string): Observable<any> {
    const params = new HttpParams().set('query', query);
    return this.http.get(`${this.API}/recipes/search-spoonacular`, { params });
  }

  /** Import a recipe from Spoonacular into the API */
  importSpoonacular(query: string): Observable<ApiRecipe> {
    return this.http.post<ApiRecipe>(`${this.API}/recipes/import-spoonacular`, { query });
  }
}
