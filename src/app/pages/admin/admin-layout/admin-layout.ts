import { Component, HostListener, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, Router, NavigationEnd } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationsDropdown } from '../../../layout/notifaction-dropdown/notifications-dropdown/notifications-dropdown';
import { NotificationService } from '../../../core/services/notification.service';  // ← AJOUTER
import { Subscription } from 'rxjs';  // ← AJOUTER

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [
    CommonModule, 
    RouterOutlet, 
    RouterLink,
    NotificationsDropdown
  ],
  templateUrl: './admin-layout.html'
})
export class AdminLayoutComponent implements OnInit, OnDestroy {  // ← AJOUTER OnInit, OnDestroy
  currentPageTitle: string = '';
  currentDate: Date = new Date();
  isSidebarCollapsed = false;
  showNotifDropdown = false;
  unreadCount = 0;
  notificationsList: any[] = [];
  
  private subscriptions: Subscription[] = [];  // ← AJOUTER

  constructor(
    public authService: AuthService, 
    private router: Router,
    private notificationService: NotificationService  // ← AJOUTER
  ) {
    this.updatePageTitle();
    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        this.updatePageTitle();
      }
    });
    
    setInterval(() => {
      this.currentDate = new Date();
    }, 60000);
  }

  // ========== AJOUTER ngOnInit ==========
  ngOnInit() {
    console.log('🔵 AdminLayout initialisé');
    
    // S'abonner aux notifications
    this.subscriptions.push(
      this.notificationService.notifications$.subscribe(notifs => {
        console.log('📬 Notifications reçues:', notifs.length);
        this.notificationsList = notifs;
        this.updateUnreadCount();
      })
    );
    
    this.subscriptions.push(
      this.notificationService.unreadCount$.subscribe(count => {
        console.log('🔴 Compteur non lues:', count);
        this.unreadCount = count;
      })
    );
  }

  // ========== AJOUTER ngOnDestroy ==========
  ngOnDestroy() {
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }

  // ========== MODIFIER cette méthode ==========
  markAllNotificationsAsRead() {
    this.notificationService.markAllAsRead();  // ← Utiliser le service
  }

  // ========== MODIFIER cette méthode ==========
  onNotificationClick(notif: any) {
    console.log('Notification cliquée:', notif);
    if (!notif.estLue) {
      this.notificationService.markAsRead(notif.id);
    }
    this.showNotifDropdown = false;
    
    // Rediriger vers la commande si c'est une nouvelle commande
    if (notif.type === 'new_order' && notif.data?.commandeId) {
      this.router.navigate(['/admin/commandes']);
    }
  }

  // ========== AJOUTER cette méthode ==========
  private updateUnreadCount() {
    this.unreadCount = this.notificationsList.filter(n => !n.estLue).length;
  }

  toggleNotifDropdown() {
    this.showNotifDropdown = !this.showNotifDropdown;
  }

  closeNotifDropdown() {
    this.showNotifDropdown = false;
  }

  getRelativeTime(date: Date): string {
    const diff = Date.now() - new Date(date).getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (minutes < 1) return 'À l\'instant';
    if (minutes < 60) return `${minutes} min`;
    if (hours < 24) return `${hours} h`;
    if (days === 1) return 'Hier';
    return `${days} j`;
  }

  @HostListener('document:click', ['$event'])
  onClickOutside(event: Event) {
    const target = event.target as HTMLElement;
    const isClickInside = target.closest('.relative');
    if (!isClickInside) {
      this.showNotifDropdown = false;
    }
  }

  updatePageTitle() {
    const path = this.router.url;
    switch(true) {
      case path === '/admin' || path === '/admin/dashboard':
        this.currentPageTitle = 'Tableau de bord';
        break;
      case path.includes('/admin/produits'):
        this.currentPageTitle = 'Produits';
        break;
      case path.includes('/admin/commandes'):
        this.currentPageTitle = 'Commandes';
        break;
      case path.includes('/admin/categories'):
        this.currentPageTitle = 'Catégories';
        break;
      case path.includes('/admin/clients'):
        this.currentPageTitle = 'Clients';
        break;
      case path.includes('/admin/profile'):
        this.currentPageTitle = 'Mon profil';
        break;
      default:
        this.currentPageTitle = 'Administration';
    }
  }

  toggleSidebar() {
    this.isSidebarCollapsed = !this.isSidebarCollapsed;
  }

  menuItems = [
    { path: '/admin', label: 'Dashboard', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
    { path: '/admin/produits', label: 'Produits', icon: 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4' },
    { path: '/admin/commandes', label: 'Commandes', icon: 'M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z' },
    { path: '/admin/categories', label: 'Catégories', icon: 'M4 6h16M4 12h16M4 18h16' },
    { path: '/admin/clients', label: 'Clients', icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z' },
    { path: '/admin/profile', label: 'Profil', icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z' }
  ];
}