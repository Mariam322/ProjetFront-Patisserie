import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../../core/services/product.service';
import { CategoryService } from '../../../core/services/category.service';
import { Product } from '../../../models/product.model';
import { Category } from '../../../models/category.model';

@Component({
  selector: 'app-admin-products',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-products.html',
  styleUrls: ['./admin-products.scss']
})
export class AdminProductsComponent implements OnInit {
  
  products: Product[] = [];
  categories: Category[] = [];

  selectedProduct: Product | null = null;
  isModalOpen = false;

  // Formulaire
  formData: any = {
    nom: '',
    description: '',
    prix: 0,
    categorie_id: null,
    stock: 999,
    image_url: ''
  };

  // Pour l'upload
  selectedFile: File | null = null;
  imagePreview: string | null = null;
  oldImageUrl: string | null = null;

  constructor(
    private productService: ProductService,
    private categoryService: CategoryService
  ) {}

  ngOnInit() {
    this.loadProducts();
    this.loadCategories();
  }

  getCategoryName(categorie_id: number | null | undefined): string {
    if (!categorie_id) return 'Non classé';
    const category = this.categories.find(c => c.id === categorie_id);
    return category ? category.nom : 'Non classé';
  }

  loadProducts() {
    this.productService.getAll().subscribe({
      next: (data) => this.products = data,
      error: (err) => console.error(err)
    });
  }

  loadCategories() {
    this.categoryService.getAll().subscribe({
      next: (data) => this.categories = data,
      error: (err) => console.error('Erreur chargement catégories', err)
    });
  }

  // Upload image
  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;

      const reader = new FileReader();
      reader.onload = () => {
        this.imagePreview = reader.result as string;
      };
      reader.readAsDataURL(file);
    }
  }

  openCreateModal() {
    this.selectedProduct = null;
    this.selectedFile = null;
    this.imagePreview = null;
    this.oldImageUrl = null;
    this.formData = {
      nom: '',
      description: '',
      prix: 0,
      categorie_id: null,
      stock: 999,
      image_url: ''
    };
    this.isModalOpen = true;
  }

  editProduct(product: Product) {
    this.selectedProduct = product;
    this.selectedFile = null;
    this.imagePreview = product.image_url || null;
    this.oldImageUrl = product.image_url || null;
    this.formData = { ...product };
    this.isModalOpen = true;
  }

  saveProduct() {
    if (!this.formData.nom || !this.formData.prix || !this.formData.categorie_id) {
      alert("Veuillez remplir tous les champs obligatoires");
      return;
    }

    // TOUJOURS utiliser FormData, même sans nouvelle image
    const formToSend = new FormData();
    formToSend.append('nom', this.formData.nom);
    formToSend.append('description', this.formData.description || '');
    formToSend.append('prix', this.formData.prix.toString());
    formToSend.append('categorie_id', this.formData.categorie_id.toString());
    formToSend.append('stock', this.formData.stock.toString());

    // Gestion de l'image
    if (this.selectedFile) {
      // Cas 1: Nouvelle image sélectionnée
      formToSend.append('image', this.selectedFile);
    } else if (this.formData.image_url) {
      // Cas 2: Pas de nouvelle image, mais on a une image existante
      // On envoie l'URL pour que le backend la garde
      formToSend.append('image_url', this.formData.image_url);
    }
    // Cas 3: Pas d'image du tout → on n'ajoute rien

    // Mode création
    if (!this.selectedProduct) {
      this.productService.create(formToSend).subscribe({
        next: () => {
          alert('Produit créé avec succès');
          this.closeModal();
          this.loadProducts();
        },
        error: (err) => {
          console.error('Erreur lors de la création', err);
          alert('Erreur lors de la création du produit');
        }
      });
      return;
    }

    // Mode modification - TOUJOURS avec FormData
    this.productService.update(this.selectedProduct.id, formToSend).subscribe({
      next: () => {
        alert('Produit mis à jour avec succès');
        this.closeModal();
        this.loadProducts();
      },
      error: (err) => {
        console.error('Erreur lors de la mise à jour', err);
        alert('Erreur lors de la mise à jour du produit');
      }
    });
  }

  deleteProduct(id: number) {
    if (confirm('Voulez-vous vraiment supprimer ce produit ?')) {
      this.productService.delete(id).subscribe({
        next: () => {
          alert('Produit supprimé');
          this.loadProducts();
        },
        error: (err) => console.error(err)
      });
    }
  }

  closeModal() {
    this.isModalOpen = false;
    this.selectedProduct = null;
    this.selectedFile = null;
    this.imagePreview = null;
    this.oldImageUrl = null;
  }
}