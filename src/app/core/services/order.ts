// src/app/core/services/order.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class OrderService {
  private apiUrl = 'http://localhost:3000/api/commandes';

  constructor(private http: HttpClient) {}

  // Créer une commande (client connecté)
  createOrder(orderData: any): Observable<any> {
    return this.http.post<any>(this.apiUrl, orderData);
  }

  // Obtenir MES commandes (client connecté)
  getMyOrders(): Observable<any> {
    return this.http.get(`${this.apiUrl}/my-orders`);
  }

  // Obtenir TOUTES les commandes (admin seulement)
  getAllOrders(): Observable<any> {
    return this.http.get(this.apiUrl);
  }

  // Obtenir une commande par ID
  getOrderById(id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/${id}`);
  }

  // Mettre à jour le statut (admin seulement)
  updateStatus(id: number, statut: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/status`, { statut });
  }

  // Supprimer une commande (admin seulement)
  deleteOrder(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}