// profile.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './profile.html',
  styleUrls: ['./profile.scss']
})
export class ProfileComponent implements OnInit {

  isEditing = false;
  isLoading = false;
  isChangingPassword = false;
  
  profile = {
    id: '',
    username: '',
    email: '',
    first_name: '',  // Changé de 'prenom' à 'first_name' pour correspondre au backend
    last_name: '',   // Changé de 'nom' à 'last_name'
    phone: '',       // Changé de 'telephone' à 'phone'
    role: '',
    address: '',     // Nouveau champ
    created_at: '',
    updated_at: ''
  };

  passwordData = {
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  };

  constructor(private authService: AuthService) {}

  ngOnInit() {
    this.loadProfile();
  }

  loadProfile() {
    this.isLoading = true;
    
    // Appel API pour avoir les données à jour
    this.authService.getProfile().subscribe({
      next: (response: any) => {
        if (response.success && response.user) {
          const user = response.user;
          this.profile = {
            id: user.id || '',
            username: user.username || '',
            email: user.email || '',
            first_name: user.first_name || '',
            last_name: user.last_name || '',
            phone: user.phone || '',
            role: this.getRoleLabel(user.role || 'client'),
            address: user.address || '',
            created_at: user.created_at ? new Date(user.created_at).toLocaleDateString() : '',
            updated_at: user.updated_at ? new Date(user.updated_at).toLocaleString() : ''
          };
        }
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Erreur chargement profil', err);
        // Fallback sur localStorage
        const user = this.authService.getCurrentUser();
        if (user) {
          this.profile = {
            id: user.id || '',
            username: user.username || '',
            email: user.email || '',
            first_name: user.first_name || '',
            last_name: user.last_name || '',
            phone: user.phone || '',
            role: this.getRoleLabel(user.role || 'client'),
            address: user.address || '',
            created_at: '',
            updated_at: ''
          };
        }
        this.isLoading = false;
      }
    });
  }

  getRoleLabel(role: string): string {
    const roles: { [key: string]: string } = {
      'client': 'Client',
      'admin': 'Administrateur',
      'superadmin': 'Super Administrateur'
    };
    return roles[role] || role;
  }

  toggleEdit() {
    this.isEditing = !this.isEditing;
    if (!this.isEditing) {
      this.loadProfile(); // Recharger si on annule l'édition
    }
  }

  saveProfile() {
    this.isLoading = true;
    
    const updateData = {
      username: this.profile.username,
      first_name: this.profile.first_name,
      last_name: this.profile.last_name,
      phone: this.profile.phone,
      address: this.profile.address
    };

    this.authService.updateProfile(updateData).subscribe({
      next: (response: any) => {
        if (response.success) {
          alert('Profil mis à jour avec succès !');
          this.isEditing = false;
          this.loadProfile(); // Recharger les données
        } else {
          alert('Erreur lors de la mise à jour du profil');
        }
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Erreur lors de la mise à jour', err);
        alert(err.error?.message || 'Erreur lors de la mise à jour du profil');
        this.isLoading = false;
      }
    });
  }

  cancelEdit() {
    this.loadProfile();
    this.isEditing = false;
  }

  openChangePasswordModal() {
    this.isChangingPassword = true;
    this.passwordData = {
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    };
  }

  closeChangePasswordModal() {
    this.isChangingPassword = false;
    this.passwordData = {
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    };
  }

  changePassword() {
    if (!this.passwordData.currentPassword) {
      alert('Veuillez entrer votre mot de passe actuel');
      return;
    }

    if (this.passwordData.newPassword.length < 6) {
      alert('Le nouveau mot de passe doit contenir au moins 6 caractères');
      return;
    }

    if (this.passwordData.newPassword !== this.passwordData.confirmPassword) {
      alert('Les nouveaux mots de passe ne correspondent pas');
      return;
    }

    this.isLoading = true;

    this.authService.changePassword(
      this.passwordData.currentPassword,
      this.passwordData.newPassword
    ).subscribe({
      next: (response: any) => {
        if (response.success) {
          alert('Mot de passe changé avec succès ! Veuillez vous reconnecter.');
          this.closeChangePasswordModal();
          // Déconnecter l'utilisateur après changement de mot de passe
          setTimeout(() => {
            this.authService.logout();
          }, 2000);
        } else {
          alert('Erreur lors du changement de mot de passe');
        }
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Erreur changement mot de passe', err);
        alert(err.error?.message || 'Erreur lors du changement de mot de passe');
        this.isLoading = false;
      }
    });
  }

  formatDate(date: string): string {
    if (!date) return 'Non renseigné';
    return new Date(date).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}