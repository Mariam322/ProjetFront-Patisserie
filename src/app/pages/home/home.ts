// src/app/pages/home/home.component.ts
import { Component, OnInit } from '@angular/core'; // ⚠️ Enlevez Input
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ProductService }  from '../../core/services/product.service';
import { CategoryService } from '../../core/services/category.service';
import { Product }  from '../../models/product.model';
import { Category } from '../../models/category.model';

import { ProductCardComponent }  from '../../shared/components/product-card/product-card';
import { CategoryCardComponent } from '../../shared/components/category-card/category-card';
import { CartService } from '../../core/services/cart.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    ProductCardComponent,
    CategoryCardComponent,
  ],
  templateUrl: './home.html',
  styleUrls: ['./home.scss'], // ⚠️ styleUrl -> styleUrls (pluriel)
})
export class HomeComponent implements OnInit {
  featuredProducts: Product[]  = [];
  categories:       Category[] = [];
  // ⚠️ Enlevez @Input() product!: Product;
  isLoading = true;

  constructor(
    private productService:  ProductService,
    private categoryService: CategoryService,
    private cartService: CartService
  ) {}

  ngOnInit(): void {
    this.loadFeaturedProducts();
    this.loadCategories();
  }

  loadFeaturedProducts(): void {
    this.isLoading = true;
    this.productService.getAll().subscribe({
      next: (products) => {
        this.featuredProducts = products.slice(0, 4); // ⚠️ Limiter à 4 produits
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Erreur chargement produits:', err);
        this.isLoading = false;
      }
    });
  }

  loadCategories(): void {
    this.categoryService.getAll().subscribe({
      next: (categories) => {
        this.categories = categories;
        console.log('Catégories chargées:', this.categories);
      },
      error: (err) => {
        console.error('Erreur chargement catégories:', err);
      }
    });
  }

  /** Ajoute le produit au panier - Version corrigée */
  addToCart(product: Product, event?: Event): void {
    if (!product) {
      console.error('Produit non défini');
      return;
    }

    this.cartService.addToCart(product);

    // Feedback visuel sur le bouton
    const button = event?.currentTarget as HTMLButtonElement;
    if (button) {
      const originalHTML = button.innerHTML;
      button.innerHTML = '✓ Ajouté !';
      button.disabled = true;

      setTimeout(() => {
        button.innerHTML = originalHTML;
        button.disabled = false;
      }, 1800);
    }
  }
}