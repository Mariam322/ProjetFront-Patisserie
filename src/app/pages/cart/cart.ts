// src/app/features/cart/cart.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CartService, CartItem } from '../../core/services/cart.service';
import { OrderService } from '../../core/services/order';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './cart.html',
  styleUrls: ['./cart.scss']
})
export class CartComponent implements OnInit {

  cartItems: CartItem[] = [];
  total: number = 0;
  isLoading = false;
// Ajoute ces propriétés dans la classe, juste après isLoading
guarantees = [
  { title: 'Paiement à la livraison', desc: 'Aucun paiement en ligne' },
  { title: 'Confirmation téléphonique', desc: 'Un conseiller vous contacte sous 24h' },
  { title: 'Livraison partout en Tunisie', desc: '48–72h ouvrables' },
];

policies = [
  'Paiement à la livraison uniquement',
  'Livraison 48–72h ouvrables',
  'Modifiable jusqu\'à confirmation',
];

currentStep = 1;
  client = {
    client_nom: '',
    client_email: '',
    client_telephone: ''
  };

  constructor(
    private cartService: CartService,
    private orderService: OrderService,
    private router: Router
  ) {}

  ngOnInit() {
    this.cartService.cart$.subscribe(items => {
      this.cartItems = [...items];   // copie pour éviter les problèmes de référence
      this.total = this.cartService.getTotal();
    });
  }

  increaseQuantity(item: CartItem) {
    const updated = this.cartItems.map(i => 
      i.id === item.id ? { ...i, quantite: i.quantite + 1 } : i
    );
    this.cartService.updateCart(updated);
    this.total = this.cartService.getTotal();
  }

  decreaseQuantity(item: CartItem) {
    if (item.quantite <= 1) return;
    
    const updated = this.cartItems.map(i => 
      i.id === item.id ? { ...i, quantite: i.quantite - 1 } : i
    );
    this.cartService.updateCart(updated);
    this.total = this.cartService.getTotal();
  }

  removeItem(id: number) {
    this.cartService.removeFromCart(id);
  }
async passerCommande() {
  if (this.cartItems.length === 0) {
    alert("Votre panier est vide !");
    return;
  }

  if (!this.client.client_nom?.trim() || !this.client.client_telephone?.trim()) {
    alert("Veuillez remplir votre nom et votre numéro de téléphone.");
    return;
  }

  this.isLoading = true;

  const orderData = {
    client_nom: this.client.client_nom.trim(),
    client_email: this.client.client_email?.trim() || null,
    client_telephone: this.client.client_telephone.trim(),
    total: Math.round(this.total * 100) / 100,
    items: this.cartItems.map(item => ({
      produit_id: item.id,
      quantite: item.quantite
    }))
  };

  try {
    const response = await this.orderService.createOrder(orderData).toPromise();

    alert(`🎉 Commande n°${response.id} enregistrée avec succès !\n\nMerci pour votre commande.`);

    this.cartService.clearCart();
    this.router.navigate(['/']);

  } catch (error: any) {
    console.error(error);
    
    if (error.status === 400 && error.error?.message?.includes('stock')) {
      alert("❌ Stock insuffisant pour un ou plusieurs produits. Veuillez vérifier votre panier.");
    } else {
      alert("❌ Une erreur est survenue lors de l'enregistrement de la commande.");
    }
  } finally {
    this.isLoading = false;
  }
}
}