// header.component.ts
import { Component, HostListener, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, Router, NavigationEnd } from '@angular/router';
import { filter, Observable, Subscription } from 'rxjs';
import { CartService } from '../../core/services/cart.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './header.html',
  styleUrl: './header.scss'
})
export class HeaderComponent implements OnInit, OnDestroy {

  cartItemCount$: Observable<number>;
  isScrolled = false;
  isMenuOpen = false;
  isUserMenuOpen = false;
  currentUser: any = null;
   lightTheme = false; 
  private userSubscription!: Subscription;
  private routerSubscription: Subscription | null = null;

  constructor(
    private cartService: CartService,
    private router: Router,
    public authService: AuthService
  ) {
    this.cartItemCount$ = this.cartService.cartItemCount$;
  }

   ngOnInit(): void {
    // ✅ Souscrire au currentUser$
    this.userSubscription = this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
      console.log('Utilisateur connecté:', this.currentUser);
    });
    
    // ✅ Souscrire aux événements de route
    this.routerSubscription = this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe(() => {
      this.checkTheme();
    });
    
    // ✅ Vérifier le thème au chargement
    this.checkTheme();
  }
  

  ngOnDestroy(): void {
    if (this.userSubscription) {
      this.userSubscription.unsubscribe();
    }
  }

  @HostListener('window:scroll')
  onScroll(): void {
    this.isScrolled = window.scrollY > 60;
  }
checkTheme() {
    // Pages avec fond clair qui nécessitent une navbar sombre
    const lightThemePages = ['/login', '/register', '/panier', '/profile', '/my-orders','/boutique'];
    const currentUrl = this.router.url;
    
    this.lightTheme = lightThemePages.some(page => currentUrl.includes(page));
  }
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (!target.closest('.user-menu-container') && !target.closest('.user-menu-trigger')) {
      this.isUserMenuOpen = false;
    }
    if (!target.closest('.mobile-menu-btn') && !target.closest('.header-nav')) {
      this.isMenuOpen = false;
    }
  }

  toggleMenu(): void {
    this.isMenuOpen = !this.isMenuOpen;
    if (this.isMenuOpen) {
      this.isUserMenuOpen = false;
    }
  }

  toggleUserMenu(): void {
    this.isUserMenuOpen = !this.isUserMenuOpen;
    if (this.isUserMenuOpen) {
      this.isMenuOpen = false;
    }
  }

  navigateToHomeSection(sectionId: string): void {
    this.closeMenus();
    const currentUrl = this.router.url;
    if (currentUrl !== '/') {
      this.router.navigate(['/']).then(() => {
        setTimeout(() => this.scrollToSection(sectionId), 120);
      });
    } else {
      this.scrollToSection(sectionId);
    }
  }

  navigateToContact(): void {
    this.closeMenus();
    const currentUrl = this.router.url;
    if (currentUrl !== '/') {
      this.router.navigate(['/']).then(() => {
        setTimeout(() => this.scrollToFooter(), 120);
      });
    } else {
      this.scrollToFooter();
    }
  }

  private scrollToSection(sectionId: string): void {
    const el = document.getElementById(sectionId);
    if (el) {
      const offset = -90;
      const y = el.getBoundingClientRect().top + window.pageYOffset + offset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  }

  private scrollToFooter(): void {
    const footer = document.querySelector('footer');
    if (footer) {
      footer.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  public closeMenus(): void {
    this.isMenuOpen = false;
    this.isUserMenuOpen = false;
  }

  logout(): void {
    this.closeMenus();
    this.authService.logout();
  }

  getInitials(): string {
    if (!this.currentUser) return 'U';
    const first = this.currentUser.first_name?.charAt(0) || '';
    const last = this.currentUser.last_name?.charAt(0) || '';
    if (first || last) return (first + last).toUpperCase();
    return this.currentUser.username?.charAt(0)?.toUpperCase() || 
           this.currentUser.email?.charAt(0)?.toUpperCase() || 'U';
  }
  

  getDisplayName(): string {
    if (!this.currentUser) return 'Mon compte';
    if (this.currentUser.first_name && this.currentUser.last_name) {
      return `${this.currentUser.first_name} ${this.currentUser.last_name}`;
    }
    if (this.currentUser.username) return this.currentUser.username;
    return this.currentUser.email?.split('@')[0] || 'Mon compte';
  }
  
}