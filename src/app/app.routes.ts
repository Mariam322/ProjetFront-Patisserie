// app.routes.ts
import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home';
import { BoutiqueComponent } from './pages/boutique/boutique';
import { AdminLoginComponent } from './pages/admin/login/login';
import { RegisterComponent } from './pages/register/register';
import { AdminLayoutComponent } from './pages/admin/admin-layout/admin-layout';
import { AdminGuard } from './core/guards/admin.guard';
import { AdminProductsComponent } from './pages/admin/admin-products/admin-products';
import { CartComponent } from './pages/cart/cart';
import { AdminOrdersComponent } from './pages/admin/orders/orders';
import { DashboardComponent } from './pages/admin/dashboard/dashboard';
import { ProfileComponent } from './pages/admin/profile/profile';
import { Order } from './models/order.model';
import { AuthGuard } from './core/guards/auth.guard';
import { ProfileComponenets } from './pages/profile-componenets/profile-componenets';
import { ClientOrdersComponent } from './pages/client-orders/client-orders';

export const routes: Routes = [
  // Routes publiques
  { path: '', component: HomeComponent },
  { path: 'boutique', component: BoutiqueComponent },
  { path: 'panier', component: CartComponent },
  { path: 'login', component: AdminLoginComponent },  // Page login client
  { path: 'register', component: RegisterComponent },
  
  // ⭐ ROUTES CLIENTS PROTÉGÉES
  { 
    path: 'profile', 
    component: ProfileComponenets,
    canActivate: [AuthGuard]  // Ajout du guard
  },
  { 
    path: 'my-orders', 
    component: ClientOrdersComponent, 
    canActivate: [AuthGuard]  // Changé de AdminGuard à AuthGuard car c'est une route client
  },
  
  // ⭐ ROUTES ADMIN (avec préfixe /admin)
  { 
    path: 'admin', 
    canActivate: [AdminGuard],
    component: AdminLayoutComponent,
    children: [
      { path: '', component: DashboardComponent },
      { path: 'dashboard', component: DashboardComponent },
      { path: 'produits', component: AdminProductsComponent },
      { path: 'commandes', component: AdminOrdersComponent },
      { path: 'profile', component: ProfileComponent },
    ]
  },
  
  // Redirection pour routes inconnues
  { path: '**', redirectTo: '' }
];