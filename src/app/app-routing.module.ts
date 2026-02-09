/* src/app/app-routing.module.ts */
import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  {
    path: 'home',
    loadComponent: () => import('./home/home.page').then(m => m.HomePage)
  },
  {
    path: 'add-visit',
    loadComponent: () => import('./add-visit/add-visit.page').then(m => m.AddVisitPage)
  },
  {
    path: 'visit-detail/:id',
    loadComponent: () => import('./visit-detail/visit-detail.page').then(m => m.VisitDetailPage)
  },
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full'
  }
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules })
  ],
  exports: [RouterModule]
})
export class AppRoutingModule {}