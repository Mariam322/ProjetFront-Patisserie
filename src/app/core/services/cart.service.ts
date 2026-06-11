// src/app/core/services/cart.service.ts
import { Injectable } from '@angular/core';
import { BehaviorSubject, map } from 'rxjs';
import { Product } from '../../models/product.model';

export interface CartItem extends Product {
  quantite: number;
}

@Injectable({ providedIn: 'root' })
export class CartService {

  private cartItems = new BehaviorSubject<CartItem[]>([]);
  private readonly CART_STORAGE_KEY = 'shopping_cart';

  cart$ = this.cartItems.asObservable();

  cartItemCount$ = this.cartItems.pipe(
    map(items => items.reduce((total, item) => total + item.quantite, 0))
  );

  constructor() {
    this.loadCartFromStorage();
  }

  private loadCartFromStorage(): void {
    const savedCart = localStorage.getItem(this.CART_STORAGE_KEY);
    if (savedCart) {
      try {
        const parsedCart = JSON.parse(savedCart);
        this.cartItems.next(parsedCart);
      } catch (e) {
        console.error('Erreur lors du chargement du panier:', e);
        this.cartItems.next([]);
      }
    }
  }

  private saveCartToStorage(): void {
    localStorage.setItem(this.CART_STORAGE_KEY, JSON.stringify(this.cartItems.value));
  }

  addToCart(product: Product): void {
    const current = [...this.cartItems.value];
    const existingIndex = current.findIndex(item => item.id === product.id);

    if (existingIndex !== -1) {
      current[existingIndex].quantite++;
    } else {
      current.push({ ...product, quantite: 1 });
    }
    this.cartItems.next(current);
    this.saveCartToStorage();
  }

  removeFromCart(id: number): void {
    const filtered = this.cartItems.value.filter(item => item.id !== id);
    this.cartItems.next(filtered);
    this.saveCartToStorage();
  }

  updateCart(items: CartItem[]): void {
    this.cartItems.next([...items]);
    this.saveCartToStorage();
  }

  getTotal(): number {
    return this.cartItems.value.reduce((sum, item) => sum + (item.prix * item.quantite), 0);
  }

  clearCart(): void {
    this.cartItems.next([]);
    this.saveCartToStorage();
  }

  getCartItems(): CartItem[] {
    return [...this.cartItems.value];
  }
}