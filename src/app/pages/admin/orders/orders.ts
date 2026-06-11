import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OrderService } from '../../../core/services/order';
import { OrderDetailModalComponent } from '../order-detail-modal/order-detail-modal';
import { Order } from '../../../models/order.model';

@Component({
  selector: 'app-admin-orders',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    OrderDetailModalComponent
  ],
  templateUrl: './orders.html',
  styleUrls: ['./orders.scss']
})
export class AdminOrdersComponent implements OnInit {

  // Propriétés de filtres et pagination
  searchTerm: string = '';
  dateFilter: string = 'all';
  priceFilter: string = 'all';
  sortField: string = 'date_commande';
  sortDirection: string = 'desc';
  currentPage: number = 1;
  pageSize: number = 10;
  
  // ⭐ CORRECTION 1 : Initialise orders comme un tableau VIDE
  orders: Order[] = [];  // ← AJOUTE = []
  filteredOrders: Order[] = [];
  selectedStatus: string = '';
  selectedOrder: Order | null = null;

  statuses = [
    { value: '', label: '📊 Toutes les commandes' },
    { value: 'en_attente', label: '📋 En attente' },
    { value: 'validee', label: '✅ Validée' },
    { value: 'terminee', label: '🏁 Terminée' },
    { value: 'annulee', label: '❌ Annulée' }
  ];

  constructor(private OrderService: OrderService) {}

  ngOnInit() {
    this.loadOrders();
  }

  loadOrders() {
    this.OrderService.getAllOrders().subscribe({
      next: (data: Order[]) => {
        // ⭐ CORRECTION 2 : Vérifie que data est bien un tableau
        this.orders = Array.isArray(data) ? data : [];
        this.applyFilters();
      },
      error: (err) => {
        console.error('Erreur chargement commandes', err);
        this.orders = [];
        this.filteredOrders = [];
      }
    });
  }

  // ⭐ CORRECTION 3 : Ajoute une vérification dans getStatusCount
  getStatusCount(status: string): number {
    if (!Array.isArray(this.orders)) {
      return 0;
    }
    if (status === '') {
      return this.orders.length;
    }
    return this.orders.filter(o => o.statut === status).length;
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

  // ⭐ CORRECTION 4 : Ajoute une vérification au début de applyFilters
  applyFilters() {
    if (!Array.isArray(this.orders)) {
      this.filteredOrders = [];
      return;
    }
    
    let filtered = [...this.orders];
    
    // Filtre par recherche
    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(order => 
        order.id?.toString().includes(term) ||
        order.client_nom?.toLowerCase().includes(term) ||
        order.client_telephone?.includes(term)
      );
    }
    
    // Filtre par statut
    if (this.selectedStatus) {
      filtered = filtered.filter(o => o.statut === this.selectedStatus);
    }
    
    // Filtre par date
    if (this.dateFilter === 'today') {
      const today = new Date().toDateString();
      filtered = filtered.filter(o => {
        if (!o.date_commande) return false;
        return new Date(o.date_commande).toDateString() === today;
      });
    } else if (this.dateFilter === 'week') {
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      filtered = filtered.filter(o => {
        if (!o.date_commande) return false;
        return new Date(o.date_commande) >= weekAgo;
      });
    } else if (this.dateFilter === 'month') {
      const monthAgo = new Date();
      monthAgo.setMonth(monthAgo.getMonth() - 1);
      filtered = filtered.filter(o => {
        if (!o.date_commande) return false;
        return new Date(o.date_commande) >= monthAgo;
      });
    }
    
    // Filtre par prix
    if (this.priceFilter === '<50') {
      filtered = filtered.filter(o => (o.total || 0) < 50);
    } else if (this.priceFilter === '50-100') {
      filtered = filtered.filter(o => (o.total || 0) >= 50 && (o.total || 0) <= 100);
    } else if (this.priceFilter === '>100') {
      filtered = filtered.filter(o => (o.total || 0) > 100);
    }
    
    // Tri
    filtered.sort((a, b) => {
      let aVal = a[this.sortField as keyof Order];
      let bVal = b[this.sortField as keyof Order];
      
      if (aVal === undefined && bVal === undefined) return 0;
      if (aVal === undefined) return 1;
      if (bVal === undefined) return -1;
      
      if (this.sortDirection === 'asc') {
        return aVal > bVal ? 1 : -1;
      } else {
        return aVal < bVal ? 1 : -1;
      }
    });
    
    this.filteredOrders = filtered;
    this.currentPage = 1;
  }

  // Le reste de ton code reste identique...
  sortBy(field: string) {
    if (this.sortField === field) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortField = field;
      this.sortDirection = 'asc';
    }
    this.applyFilters();
  }

  get paginatedOrders() {
    return this.filteredOrders.slice((this.currentPage - 1) * this.pageSize, this.currentPage * this.pageSize);
  }

  get totalPages() {
    return Math.ceil(this.filteredOrders.length / this.pageSize);
  }

  previousPage() {
    if (this.currentPage > 1) this.currentPage--;
  }

  nextPage() {
    if (this.currentPage < this.totalPages) this.currentPage++;
  }

  hasActiveFilters(): boolean {
    return !!(this.searchTerm || this.dateFilter !== 'all' || this.priceFilter !== 'all' || this.selectedStatus);
  }

  clearSearch() {
    this.searchTerm = '';
    this.applyFilters();
  }

  clearDateFilter() {
    this.dateFilter = 'all';
    this.applyFilters();
  }

  clearPriceFilter() {
    this.priceFilter = 'all';
    this.applyFilters();
  }

  clearAllFilters() {
    this.searchTerm = '';
    this.selectedStatus = '';
    this.dateFilter = 'all';
    this.priceFilter = 'all';
    this.applyFilters();
  }

  quickFilter(status: string) {
    this.selectedStatus = status === 'all' ? '' : status;
    this.applyFilters();
  }

  getDateFilterLabel(): string {
    const labels: {[key: string]: string} = {
      'today': 'Aujourd\'hui',
      'week': 'Cette semaine',
      'month': 'Ce mois'
    };
    return labels[this.dateFilter] || this.dateFilter;
  }

  getPriceFilterLabel(): string {
    const labels: {[key: string]: string} = {
      '<50': 'Moins de 50 TND',
      '50-100': 'Entre 50 et 100 TND',
      '>100': 'Plus de 100 TND'
    };
    return labels[this.priceFilter] || this.priceFilter;
  }

  exportToCSV() {
    const headers = ['ID', 'Client', 'Téléphone', 'Date', 'Total', 'Statut'];
    const rows = this.filteredOrders.map(o => [
      o.id || '',
      o.client_nom || '',
      o.client_telephone || '',
      o.date_commande ? new Date(o.date_commande).toLocaleString() : '',
      o.total || 0,
      this.getStatusLabel(o.statut || '')
    ]);
    
    const csvContent = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `commandes_${new Date().toISOString()}.csv`);
    link.click();
    URL.revokeObjectURL(url);
  }

  showOrderDetails(order: Order) {
    this.selectedOrder = { ...order };
    console.log('Commande sélectionnée:', this.selectedOrder);
  }

  closeModal() {
    this.selectedOrder = null;
  }

  changeStatus(orderId: number, newStatus: string) {
    if (!confirm(`Changer le statut de la commande #${orderId} en "${this.getStatusLabel(newStatus)}" ?`)) {
      this.loadOrders();
      return;
    }

    this.OrderService.updateStatus(orderId, newStatus).subscribe({
      next: () => {
        alert('Statut mis à jour avec succès !');
        this.loadOrders();
      },
      error: (err) => {
        console.error('Erreur', err);
        alert('Erreur lors du changement de statut');
        this.loadOrders();
      }
    });
  }
}