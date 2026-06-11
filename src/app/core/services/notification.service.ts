// src/app/core/services/notification.service.ts
import { Injectable, NgZone } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { BehaviorSubject } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { AuthService } from './auth.service';

export interface Notification {
  id: number;
  type: 'new_order' | 'stock_alert' | 'payment' | 'system';
  titre: string;
  message: string;
  data?: {
    commandeId?: number;
    client?: string;
    total?: number;
    [key: string]: any;
  };
  estLue: boolean;
  date: Date;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private socket: Socket | null = null;
  private notificationsSubject = new BehaviorSubject<Notification[]>([]);
  public notifications$ = this.notificationsSubject.asObservable();
  
  private unreadCountSubject = new BehaviorSubject<number>(0);
  public unreadCount$ = this.unreadCountSubject.asObservable();

  constructor(
    private http: HttpClient,
    private authService: AuthService,
    private ngZone: NgZone
  ) {
    this.initSocket();
    this.loadNotifications();
  }

  private initSocket() {
    this.socket = io('http://localhost:3000', {
      transports: ['websocket', 'polling'],
      autoConnect: true
    });

    this.socket.on('connect', () => {
      console.log('✅ Connecté au serveur de notifications');
      
      // Vérifier si l'utilisateur est admin
      const token = localStorage.getItem('token');
      const isAdmin = this.authService.isAdmin?.() || false;
      
      if (token && isAdmin) {
        this.socket?.emit('admin-authenticate', token);
      }
    });

    this.socket.on('notification:new', (notification: Notification) => {
      this.ngZone.run(() => {
        const current = this.notificationsSubject.value;
        this.notificationsSubject.next([notification, ...current]);
        this.updateUnreadCount();
        this.playSound();
        this.showBrowserNotification(notification);
      });
    });

    this.socket.on('notifications:historique', (history: Notification[]) => {
      this.ngZone.run(() => {
        const current = this.notificationsSubject.value;
        const merged = [...history, ...current.filter(n => !history.find(h => h.id === n.id))];
        this.notificationsSubject.next(merged);
        this.updateUnreadCount();
      });
    });
 this.socket.on('notification:supprimer', (data: { commandeId: number }) => {
    console.log('🗑️ Notification supprimée pour commande:', data.commandeId);
    
    this.ngZone.run(() => {
      const current = this.notificationsSubject.value;
      // Filtrer pour enlever la notification de cette commande
      const updated = current.filter(n => n.data?.commandeId !== data.commandeId);
      this.notificationsSubject.next(updated);
      this.updateUnreadCount();
      
      console.log(`📊 Nouvelles notifications: ${updated.length}`);
    });
  });
    this.socket.on('disconnect', () => {
      console.log('🔌 Déconnecté du serveur de notifications');
    });
  }

  private loadNotifications() {
    const isAdmin = this.authService.isAdmin?.() || false;
    if (isAdmin) {
      this.http.get<Notification[]>('http://localhost:3000/api/notifications').subscribe({
        next: (notifs) => {
          this.notificationsSubject.next(notifs);
          this.updateUnreadCount();
        },
        error: (err) => console.error('Erreur chargement notifications:', err)
      });
    }
  }

  private updateUnreadCount() {
    const count = this.notificationsSubject.value.filter(n => !n.estLue).length;
    this.unreadCountSubject.next(count);
  }

  markAsRead(notificationId: number) {
    this.http.put(`http://localhost:3000/api/notifications/${notificationId}/read`, {}).subscribe({
      next: () => {
        const current = this.notificationsSubject.value;
        const updated = current.map(n => 
          n.id === notificationId ? { ...n, estLue: true } : n
        );
        this.notificationsSubject.next(updated);
        this.updateUnreadCount();
      },
      error: (err) => console.error('Erreur:', err)
    });
  }

  markAllAsRead() {
    this.http.put('http://localhost:3000/api/notifications/read-all', {}).subscribe({
      next: () => {
        const current = this.notificationsSubject.value;
        const updated = current.map(n => ({ ...n, estLue: true }));
        this.notificationsSubject.next(updated);
        this.updateUnreadCount();
      },
      error: (err) => console.error('Erreur:', err)
    });
  }

  private playSound() {
    const audio = new Audio('/assets/notification.mp3');
    audio.volume = 0.5;
    audio.play().catch(e => console.log('Son non joué:', e));
  }

  private showBrowserNotification(notification: Notification) {
    if (Notification.permission === 'granted') {
      new Notification(notification.titre, {
        body: notification.message,
        icon: '/assets/logo.png',
        tag: `notif-${notification.id}`
      });
    } else if (Notification.permission !== 'denied') {
      Notification.requestPermission();
    }
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }
}