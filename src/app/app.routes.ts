import { Routes } from '@angular/router';
import { CatalogComponent } from './pages/catalog/catalog.component';
import { PlannerComponent } from './pages/planner/planner.component';
import { DiscoveryComponent } from './pages/discovery/discovery.component';
import { GuideComponent } from './pages/guide/guide.component';

export const routes: Routes = [
  { path: '', component: CatalogComponent },
  { path: 'planner', component: PlannerComponent },
  { path: 'discovery', component: DiscoveryComponent },
  { path: 'guide', component: GuideComponent }
];
