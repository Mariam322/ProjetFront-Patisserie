import { Component, OnInit, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { OrderService } from '../../core/services/order';
import { Order } from '../../models/order.model';


type StatusValue = 'all' | 'en_attente' | 'validee' | 'terminee' | 'annulee';
type SortDir = 'asc' | 'desc';

interface StatusConfig {
  value: StatusValue;
  label: string;
  color: string;
}

@Component({
  selector: 'app-client-orders',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './client-orders.html',
  styleUrls: ['./client-orders.scss']
})
export class ClientOrdersComponent implements OnInit {

  // ── Data ──────────────────────────────────────────────
  orders: Order[] = [];
  filteredOrders: Order[] = [];
  pagedOrders: Order[] = [];

  // ── State ─────────────────────────────────────────────
  loading = true;
  errorMessage = '';
  selectedOrder: Order | null = null;

  // ── Filters ───────────────────────────────────────────
  selectedStatus: StatusValue = 'all';
  searchTerm = '';

  // ── Sorting ───────────────────────────────────────────
  sortCol: 'id' | 'date_commande' | 'total' = 'date_commande';
  sortDir: SortDir = 'desc';

  // ── Pagination ────────────────────────────────────────
  currentPage = 1;
  pageSize = 10;
  totalPages = 1;
  pageNumbers: number[] = [];

  // ── Config ────────────────────────────────────────────
  readonly statuses: StatusConfig[] = [
    { value: 'all',        label: 'Toutes',   color: '#3A2E26' },
    { value: 'en_attente', label: 'Attente',  color: '#B8730A' },
    { value: 'validee',    label: 'Validée',  color: '#2D7A5F' },
    { value: 'terminee',   label: 'Terminée', color: '#1E5FA0' },
    { value: 'annulee',    label: 'Annulée',  color: '#A02828' },
  ];

  private readonly statusLabels: Record<string, string> = {
    en_attente: 'En attente',
    validee:    'En préparation',
    terminee:   'Prête',
    annulee:    'Annulée',
  };

  private readonly statusMessages: Record<string, string> = {
    en_attente: 'En attente de validation',
    validee:    'Votre commande est en cours de préparation',
    terminee:   'Votre commande est prête à être récupérée',
    annulee:    'Cette commande a été annulée',
  };

  private readonly statusColors: Record<string, string> = {
    en_attente: '#B8730A',
    validee:    '#2D7A5F',
    terminee:   '#1E5FA0',
    annulee:    '#A02828',
  };

  private readonly statusChipClasses: Record<string, string> = {
    en_attente: 'chip-wait',
    validee:    'chip-valid',
    terminee:   'chip-done',
    annulee:    'chip-cancel',
  };

  private readonly progressSteps: Record<string, number> = {
    en_attente: 25,
    validee:    60,
    terminee:   100,
    annulee:    0,
  };

  constructor(private orderService: OrderService) {}

  ngOnInit(): void {
    this.loadOrders();
  }

  // ── Close panel on Escape ─────────────────────────────
  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.closeDetail();
  }

  // ── Data loading ──────────────────────────────────────
  loadOrders(): void {
    this.loading = true;
    this.errorMessage = '';

    this.orderService.getMyOrders().subscribe({
      next: (response: any) => {
        if (response?.orders && Array.isArray(response.orders)) {
          this.orders = response.orders;
        } else if (Array.isArray(response)) {
          this.orders = response;
        } else {
          this.orders = [];
        }
        this.applyFilters();
        this.loading = false;
      },
      error: (err: any) => {
        this.errorMessage = err.error?.message || 'Erreur lors du chargement des commandes';
        this.orders = [];
        this.filteredOrders = [];
        this.pagedOrders = [];
        this.loading = false;
      }
    });
  }

  // ── Filters & Sorting ─────────────────────────────────
  selectStatus(value: StatusValue): void {
    this.selectedStatus = value;
    this.currentPage = 1;
    this.applyFilters();
  }

  onSearch(): void {
    this.currentPage = 1;
    this.applyFilters();
  }

  applyFilters(): void {
    let result = [...this.orders];

    // Filter by status
    if (this.selectedStatus !== 'all') {
      result = result.filter(o => o.statut === this.selectedStatus);
    }

    // Filter by search term
    if (this.searchTerm.trim()) {
      const term = this.searchTerm.toLowerCase().trim();
      result = result.filter(o =>
        o.id?.toString().includes(term) ||
        o.client_nom?.toLowerCase().includes(term) ||
        o.items?.some(i => i.name.toLowerCase().includes(term))
      );
    }

    // Sort
    result.sort((a, b) => {
      let valA: any, valB: any;

      switch (this.sortCol) {
        case 'id':
          valA = a.id; valB = b.id; break;
        case 'total':
          valA = a.total; valB = b.total; break;
        case 'date_commande':
        default:
          valA = new Date(a.date_commande).getTime();
          valB = new Date(b.date_commande).getTime();
      }

      return this.sortDir === 'asc' ? valA - valB : valB - valA;
    });

    this.filteredOrders = result;
    this.computePagination();
  }

  sortBy(col: 'id' | 'date_commande' | 'total'): void {
    if (this.sortCol === col) {
      this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortCol = col;
      this.sortDir = 'desc';
    }
    this.applyFilters();
  }

  clearFilters(): void {
    this.selectedStatus = 'all';
    this.searchTerm = '';
    this.currentPage = 1;
    this.applyFilters();
  }

  // ── Pagination ────────────────────────────────────────
  computePagination(): void {
    this.totalPages = Math.max(1, Math.ceil(this.filteredOrders.length / this.pageSize));
    if (this.currentPage > this.totalPages) {
      this.currentPage = this.totalPages;
    }
    this.buildPageNumbers();
    this.slicePage();
  }

  buildPageNumbers(): void {
    const total = this.totalPages;
    const cur = this.currentPage;
    const pages: number[] = [];

    if (total <= 7) {
      for (let i = 1; i <= total; i++) pages.push(i);
    } else {
      pages.push(1);
      if (cur > 3) pages.push(-1);
      const start = Math.max(2, cur - 1);
      const end   = Math.min(total - 1, cur + 1);
      for (let i = start; i <= end; i++) pages.push(i);
      if (cur < total - 2) pages.push(-1);
      pages.push(total);
    }

    this.pageNumbers = pages;
  }

  slicePage(): void {
    const start = (this.currentPage - 1) * this.pageSize;
    this.pagedOrders = this.filteredOrders.slice(start, start + this.pageSize);
  }

  goPage(page: number): void {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    this.slicePage();
    this.buildPageNumbers();
  }

  onPageSizeChange(): void {
    this.currentPage = 1;
    this.computePagination();
  }

  // ── Detail Panel ──────────────────────────────────────
  openDetail(order: Order): void {
    this.selectedOrder = order;
    document.body.style.overflow = 'hidden';
  }

  closeDetail(): void {
    this.selectedOrder = null;
    document.body.style.overflow = '';
  }

  // ── Helpers ───────────────────────────────────────────
  getStatusCount(status: StatusValue): number {
    return status === 'all'
      ? this.orders.length
      : this.orders.filter(o => o.statut === status).length;
  }

  getStatusLabel(status: string): string   { return this.statusLabels[status]     ?? status; }
  getStatusMessage(status: string): string  { return this.statusMessages[status]   ?? ''; }
  getStatusColor(status: string): string    { return this.statusColors[status]     ?? '#9E8E80'; }
  getChipClass(status: string): string      { return this.statusChipClasses[status] ?? ''; }
  getProgressPercentage(status: string): number { return this.progressSteps[status] ?? 0; }

  minVal(a: number, b: number): number { return Math.min(a, b); }

  formatDate(date: string): string {
    if (!date) return 'Date inconnue';
    return new Date(date).toLocaleDateString('fr-FR', {
      day: '2-digit', month: 'long', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  }
}