export interface OrderItem {
  produit_id: number;
  quantite: number;
  name: string;   
  price: number;       
  total?: number; 
  image_url: string;
}

export interface Order {
  id: number;
  client_nom: string;
  client_email?: string;
  client_telephone: string;
  total: number;
  items?: OrderItem[];  // ← AJOUTE LE ? ICI (rend optionnel)
  statut: string;
  date_commande: string;
}