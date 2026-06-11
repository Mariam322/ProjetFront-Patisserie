import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Product, CalculatedPrice } from '../../models/product.model';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private apiUrl = 'http://localhost:3000/api/produits';

  constructor(private http: HttpClient) {}

  getAll(): Observable<Product[]> {
    return this.http.get<Product[]>(this.apiUrl);
  }

  getById(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.apiUrl}/${id}`);
  }

  // ✅ NOUVEAU : Filtrer par type de prix (gros ou unité)
  getByPriceType(type: 'gros' | 'unite', min?: number, max?: number): Observable<Product[]> {
    let params = new HttpParams().set('type', type);
    if (min !== undefined) params = params.set('min', min.toString());
    if (max !== undefined) params = params.set('max', max.toString());
    
    return this.http.get<Product[]>(`${this.apiUrl}/filter/price`, { params });
  }

  // ✅ NOUVEAU : Calculer le prix selon la quantité
  calculatePrice(productId: number, quantity: number): Observable<CalculatedPrice> {
    return this.http.get<CalculatedPrice>(`${this.apiUrl}/${productId}/price/${quantity}`);
  }

  // ✅ NOUVEAU : Obtenir les produits avec prix en gros uniquement
  getWholesaleProducts(minPrice?: number, maxPrice?: number): Observable<Product[]> {
    return this.getByPriceType('gros', minPrice, maxPrice);
  }

  // ✅ NOUVEAU : Obtenir les produits avec prix à l'unité uniquement
  getRetailProducts(minPrice?: number, maxPrice?: number): Observable<Product[]> {
    return this.getByPriceType('unite', minPrice, maxPrice);
  }

  // Méthodes admin (protégées par interceptor)
  create(product: any): Observable<any> {
    return this.http.post(`${this.apiUrl}`, product);
  }

  update(id: number, product: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, product);
  }

  delete(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}