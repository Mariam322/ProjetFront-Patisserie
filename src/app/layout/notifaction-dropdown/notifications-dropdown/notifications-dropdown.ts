import { Component, OnDestroy, OnInit } from '@angular/core';
import { NotificationService ,Notification} from '../../../core/services/notification.service';
import { Subscription } from 'rxjs';
import { Router } from '@angular/router';

@Component({
  selector: 'app-notifications-dropdown',
  imports: [],
  templateUrl: './notifications-dropdown.html',
  styleUrl: './notifications-dropdown.scss',
})
export class NotificationsDropdown  implements OnInit, OnDestroy {
  isOpen = false;
  notifications ?: Notification[] = [];
  unreadCount = 0;
  private subscriptions: Subscription[] = [];

  constructor(
    private notificationService: NotificationService,
    private router: Router
  ) {}

  ngOnInit() {
    this.subscriptions.push(
      this.notificationService.notifications$.subscribe(n => {
        this.notifications = n;
      })
    );
    this.subscriptions.push(
      this.notificationService.unreadCount$.subscribe(c => {
        this.unreadCount = c;
      })
    );
      document.addEventListener('click', this.handleClickOutside.bind(this));

  }

  ngOnDestroy() {
    this.subscriptions.forEach(sub => sub.unsubscribe());
    document.removeEventListener('click', this.handleClickOutside.bind(this));
  }
  closeDropdown() {
  this.isOpen = false;
}


  toggleDropdown() {
    this.isOpen = !this.isOpen;
  }

  markAllAsRead() {
    this.notificationService.markAllAsRead();
  }

  onNotificationClick(notification: Notification) {
    if (!notification.estLue) {
      this.notificationService.markAsRead(notification.id);
    }
    
    if (notification.type === 'new_order' && notification.data?.commandeId) {
      this.router.navigate(['/admin/commandes']);
    }
    
    this.isOpen = false;
  }

  viewOrder(orderId: number, event: Event) {
    event.stopPropagation();
    this.router.navigate(['/admin/commandes']);
    this.isOpen = false;
  }

  goToAllNotifications() {
    this.router.navigate(['/admin/notifications']);
    this.isOpen = false;
  }

  getIconClass(type: string): string {
    const icons: Record<string, string> = {
      'new_order': 'bg-green-100 text-green-600',
      'stock_alert': 'bg-red-100 text-red-600',
      'payment': 'bg-blue-100 text-blue-600',
      'system': 'bg-purple-100 text-purple-600'
    };
    return icons[type] || icons['system'];
  }

  getIconPath(type: string): string {
    const paths: Record<string, string> = {
      'new_order': 'M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z',
      'stock_alert': 'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z',
      'payment': 'M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z',
      'system': 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z'
    };
    return paths[type] || paths['system'];
  }

  getRelativeTime(date: Date): string {
    const now = new Date();
    const diff = now.getTime() - new Date(date).getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (minutes < 1) return 'À l\'instant';
    if (minutes < 60) return `${minutes} min`;
    if (hours < 24) return `${hours} h`;
    if (days === 1) return 'Hier';
    return `${days} j`;
  }
  handleClickOutside(event: MouseEvent) {
  const target = event.target as HTMLElement;
  const dropdown = document.querySelector('app-notifications-dropdown');
  if (dropdown && !dropdown.contains(target)) {
    this.isOpen = false;
  }
  }
}
