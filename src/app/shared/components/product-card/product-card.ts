// src/app/shared/components/product-card/product-card.component.ts
import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CartService } from '../../../core/services/cart.service';
import { Product } from '../../../models/product.model';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './product-card.html',
  styleUrls: ['./product-card.scss']
})
export class ProductCardComponent {

  @Input() product!: Product;
  @Input() venteType: 'kg' | 'piece' | '' = ''; // Type d'affichage

  constructor(private cartService: CartService) {}

  // Afficher le prix selon le type de vente
  get displayPrice(): number {
    if (this.venteType === 'kg' && this.product.prix_gros) {
      return this.product.prix_gros;
    }
    return this.product.prix;
  }

  // Afficher l'unité du prix
  get priceUnit(): string {
    if (this.venteType === 'kg') {
      return '/kg';
    } else if (this.venteType === 'piece') {
      return '/pièce';
    }
    return '';
  }

  addToCart(): void {
    if (!this.product || this.product.stock === 0) return;

    this.cartService.addToCart(this.product);

    const btn = document.activeElement as HTMLButtonElement;
    if (btn?.classList.contains('add-btn')) {
      const span = btn.querySelector('span') ?? btn;
      const original = btn.innerHTML;
      btn.innerHTML = '✓ Ajouté !';
      btn.disabled = true;
      setTimeout(() => {
        btn.innerHTML = original;
        btn.disabled = false;
      }, 1800);
    }
  }
}