import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import jsPDF from 'jspdf';
import { Order, OrderItem } from '../../../models/order.model';

@Component({
  selector: 'app-order-detail-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './order-detail-modal.html',
  styleUrls: ['./order-detail-modal.scss']
})
export class OrderDetailModalComponent {

  @Input() order!: Order;
  @Output() close = new EventEmitter<void>();

  closeModal() {
    this.close.emit();
  }

  downloadPDF() {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();

    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);
    doc.text("Commande #" + this.order.id, pageWidth/2, 20, { align: "center" });

    doc.setFontSize(12);
    
    // ✅ Correction : Vérifier si date_commande existe
    const orderDate = this.order.date_commande 
      ? new Date(this.order.date_commande).toLocaleDateString('fr-FR')
      : 'Date non spécifiée';
    doc.text("Date : " + orderDate, 20, 35);
    
    doc.text("Client : " + (this.order.client_nom || 'Non spécifié'), 20, 45);
    doc.text("Téléphone : " + (this.order.client_telephone || 'Non spécifié'), 20, 55);
    
    if (this.order.client_email) {
      doc.text("Email : " + this.order.client_email, 20, 65);
    }

    doc.text("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━", 20, 75);

    let y = 85;
    doc.setFont("helvetica", "bold");
    doc.text("Produits commandés", 20, y);
    y += 10;

    // ✅ Correction : Utiliser les bonnes propriétés (name, quantity, price)
    if (this.order.items && this.order.items.length > 0) {
      this.order.items.forEach((item, index) => {
        doc.setFont("helvetica", "normal");
        const itemName = item.name || item.name || 'Produit';
        const quantity = item.quantite || item.quantite || 0;
        const price = item.price || item.price || 0;
        const totalItem = price * quantity;
        
        doc.text(`${index+1}. ${itemName} ×${quantity}`, 20, y);
        doc.text(`${totalItem.toFixed(2)} TND`, pageWidth - 40, y, { align: "right" });
        y += 10;
        
        // Ajouter une nouvelle page si nécessaire
        if (y > 250) {
          doc.addPage();
          y = 20;
        }
      });
    } else {
      doc.text("Aucun produit dans cette commande", 20, y);
    }

    doc.setFont("helvetica", "bold");
    const total = this.order.total || 0;
    doc.text("Total : " + total.toFixed(2) + " TND", pageWidth - 40, y + 10, { align: "right" });

    // Sauvegarder le PDF
    doc.save(`Commande_${this.order.id}.pdf`);
  }
}