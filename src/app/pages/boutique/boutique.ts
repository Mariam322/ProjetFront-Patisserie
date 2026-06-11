// src/app/features/shop/shop.component.ts
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { ProductService } from '../../core/services/product.service';
import { CategoryService } from '../../core/services/category.service';
import { Product } from '../../models/product.model';
import { Category } from '../../models/category.model';
import { ProductCardComponent } from '../../shared/components/product-card/product-card';

@Component({
  selector: 'app-shop',
  standalone: true,
  imports: [CommonModule, FormsModule, ProductCardComponent],
  templateUrl: './boutique.html',
  styleUrls: ['./boutique.scss']
})
export class BoutiqueComponent implements OnInit, OnDestroy {
  products: Product[] = [];
  filteredProducts: Product[] = [];
  categories: Category[] = [];
  isLoading = true;

  searchTerm: string = '';
  selectedCategory: string = '';
  sortOption: string = 'default';
  priceType: string = '';
  venteType: 'kg' | 'piece' | '' = '';
  
  private querySub!: Subscription;
  private productsLoaded = false; // ✅ Pour éviter de recharger plusieurs fois

  constructor(
    private productService: ProductService,
    private categoryService: CategoryService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadCategories();
    
    // ✅ LIRE LE PARAMÈTRE category DANS L'URL
    this.querySub = this.route.queryParams.subscribe(params => {
      const categoryId = params['category'];
      console.log('Catégorie depuis URL:', categoryId);
      
      if (categoryId) {
        this.selectedCategory = String(categoryId);
      } else {
        this.selectedCategory = '';
      }
      
      // ✅ Si les produits sont déjà chargés, on applique juste les filtres
      if (this.productsLoaded) {
        this.applyFilters();
      } else {
        // Sinon on charge les produits
        this.loadProducts();
      }
    });
  }

  loadProducts(): void {
    this.isLoading = true;
    
    // Si on filtre par type de prix (gros ou unité)
    if (this.priceType === 'gros' || this.priceType === 'unite') {
      this.productService.getByPriceType(this.priceType as 'gros' | 'unite').subscribe({
        next: (products) => {
          this.products = products;
          this.isLoading = false;
          this.productsLoaded = true;
          this.applyFilters();
        },
        error: (err) => {
          console.error('Erreur chargement produits:', err);
          this.isLoading = false;
        }
      });
    } else {
      // Sinon charger tous les produits
      this.productService.getAll().subscribe({
        next: (products) => {
          this.products = products;
          this.isLoading = false;
          this.productsLoaded = true;
          this.applyFilters();
        },
        error: (err) => {
          console.error('Erreur chargement produits:', err);
          this.isLoading = false;
        }
      });
    }
  }

  loadCategories(): void {
    this.categoryService.getAll().subscribe({
      next: (cats) => this.categories = cats,
      error: (err) => console.error('Erreur chargement catégories:', err)
    });
  }

  applyFilters(): void {
    let result = [...this.products];

    // 1. Recherche texte
    if (this.searchTerm.trim()) {
      const term = this.searchTerm.toLowerCase().trim();
      result = result.filter(p =>
        p.nom.toLowerCase().includes(term) ||
        p.description?.toLowerCase().includes(term)
      );
    }

    // 2. Catégorie (✅ déjà remplie par l'URL)
    if (this.selectedCategory !== '') {
      result = result.filter(p =>
        String(p.categorie_id) === String(this.selectedCategory)
      );
    }

    // 3. Type de vente (kg ou pièce)
    if (this.venteType !== '') {
      result = result.filter(p => p.unite_vente === this.venteType);
    }

    // 4. Tri
    switch (this.sortOption) {
      case 'price-low':
        result.sort((a, b) => a.prix - b.prix);
        break;
      case 'price-high':
        result.sort((a, b) => b.prix - a.prix);
        break;
      case 'name':
        result.sort((a, b) => a.nom.localeCompare(b.nom));
        break;
    }

    this.filteredProducts = result;
    
    // ✅ Log pour déboguer
    console.log(`Filtres appliqués - Catégorie: ${this.selectedCategory}, Produits: ${this.filteredProducts.length}`);
  }

  onSearchChange(): void { 
    this.applyFilters(); 
  }
  
  onCategoryChange(): void {
    if (this.selectedCategory) {
      // Mettre à jour l'URL avec le paramètre category
      this.router.navigate(['/boutique'], { 
        queryParams: { category: this.selectedCategory },
        queryParamsHandling: 'merge' // ✅ Garde les autres paramètres si besoin
      });
    } else {
      // Enlever le paramètre de l'URL
      this.router.navigate(['/boutique']);
    }
    // ✅ Pas besoin d'appeler applyFilters ici car le changement d'URL
    // va déclencher le subscribe et reappliquer les filtres
  }
  
  onSortChange(): void { 
    this.applyFilters(); 
  }
  
  onPriceTypeChange(): void {
    this.loadProducts();
  }
  
  onVenteTypeChange(): void {
    this.applyFilters();
  }

  resetFilters(): void {
    this.searchTerm = '';
    this.selectedCategory = '';
    this.sortOption = 'default';
    this.priceType = '';
    this.venteType = '';
    
    // ✅ Enlever le paramètre de l'URL
    this.router.navigate(['/boutique']);
    // Le rechargement se fera via le subscribe
    this.loadProducts();
  }

  ngOnDestroy(): void {
    if (this.querySub) {
      this.querySub.unsubscribe();
    }
  }
}