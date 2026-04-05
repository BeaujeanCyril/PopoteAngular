import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="app">
      <div style="display:flex;justify-content:center;gap:12px;margin-bottom:12px">
        <a href="https://cyriongames.fr" class="exp-btn" style="flex:0;white-space:nowrap;min-width:auto;padding:8px 16px;font-size:.82rem">\u2190 Portail</a>
        <a href="https://shopping.cyriongames.fr" class="exp-btn" style="flex:0;white-space:nowrap;min-width:auto;padding:8px 16px;font-size:.82rem">\uD83D\uDED2 Shopping</a>
      </div>
      <header class="header">
        <span class="header-icon">\uD83C\uDF7D\uFE0F</span>
        <h1>Popote</h1>
        <p>Votre assistant cuisine du quotidien — 547 recettes</p>
      </header>
      <nav class="nav">
        <a class="nav-btn" routerLink="/planner" routerLinkActive="active">\uD83E\uDE84 Planificateur</a>
        <a class="nav-btn" routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}">\uD83D\uDCD6 Catalogue</a>
        <a class="nav-btn" routerLink="/discovery" routerLinkActive="active">\u2728 D\u00e9couverte</a>
        <a class="nav-btn" routerLink="/guide" routerLinkActive="active">\u2753 Guide</a>
      </nav>
      <router-outlet></router-outlet>
    </div>
  `,
  styleUrl: './app.component.css'
})
export class AppComponent {}
