import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.scss']
})
export class DashboardComponent implements OnInit {
  
  // Statistiques
  stats = {
    totalVentes: 0,
    totalCommandes: 0,
    totalProduits: 0,
    totalClients: 0,
    chiffreAffaire: 0,
    commandesEnAttente: 0
  };

  // Commandes récentes
  recentOrders: any[] = [];
  
  // Produits populaires
  topProducts: any[] = [];
  
  // Graphique données
  chartData = {
    labels: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'],
    values: [1250, 980, 2100, 1560, 2780, 1890, 890]
  };

  constructor() {}

  ngOnInit() {
    this.loadStats();
    this.loadRecentOrders();
    this.loadTopProducts();
  }

  loadStats() {
    this.stats = {
      totalVentes: 28450,
      totalCommandes: 156,
      totalProduits: 48,
      totalClients: 89,
      chiffreAffaire: 28450,
      commandesEnAttente: 12
    };
  }

  loadRecentOrders() {
    this.recentOrders = [
      { id: 1, client: 'Ahmed Ben Ali', total: 125.50, statut: 'en_attente', date: '2024-03-07' },
      { id: 2, client: 'Sara Mansouri', total: 89.00, statut: 'validee', date: '2024-03-07' },
      { id: 3, client: 'Mohamed Karray', total: 210.00, statut: 'terminee', date: '2024-03-06' },
      { id: 4, client: 'Leila Trabelsi', total: 45.50, statut: 'en_attente', date: '2024-03-06' },
      { id: 5, client: 'Karim Ben Salah', total: 167.00, statut: 'validee', date: '2024-03-05' }
    ];
  }

  loadTopProducts() {
    this.topProducts = [
      { nom: 'Makroud au Miel', ventes: 45, prix: 4.50 },
      { nom: 'Baklawa Pistaches', ventes: 38, prix: 6.80 },
      { nom: 'Ghribia Sfaxienne', ventes: 32, prix: 3.20 },
      { nom: 'Croissant Amandes', ventes: 28, prix: 2.80 }
    ];
  }

  getWeeklyTotal(): number {
    return this.chartData.values.reduce((a, b) => a + b, 0);
  }

  getTotalProductSales(): number {
    return this.topProducts.reduce((sum, p) => sum + p.ventes, 0);
  }

  getStatusLabel(status: string): string {
    const labels: { [key: string]: string } = {
      'en_attente': 'En attente',
      'validee': 'Validée',
      'terminee': 'Terminée',
      'annulee': 'Annulée'
    };
    return labels[status] || status;
  }

  getStatusClass(status: string): string {
    const classes: { [key: string]: string } = {
      'en_attente': 'bg-[#FEF3C7] text-[#D97706]',
      'validee': 'bg-[#D1FAE5] text-[#059669]',
      'terminee': 'bg-[#DBEAFE] text-[#2563EB]',
      'annulee': 'bg-[#FEE2E2] text-[#DC2626]'
    };
    return classes[status] || 'bg-gray-100 text-gray-600';
  }
}