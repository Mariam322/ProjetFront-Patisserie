// src/app/models/product.model.ts
export interface Product {
  id: number;
  nom: string;
  description: string;
  prix: number;           // Prix unitaire
  prix_gros?: number;     // Prix en gros (au kilo ou par lot)
  categorie_id: number;
  image_url: string;
  stock: number;
  is_featured?: boolean;
  is_favorite?: boolean;
  categorie_nom?: string;
  quantite_gros_min?: number;  // Quantité minimum pour prix gros (ex: 1kg ou 10 pièces)
  unite_vente?: 'kg' | 'piece';  // Unité de vente
}

// Interface pour la réponse du calcul de prix
export interface CalculatedPrice {
  productId: number;
  quantity: number;
  price: number;
  total: number;
}