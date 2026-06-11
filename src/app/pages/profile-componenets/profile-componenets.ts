// profile-componenets.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-profile-componenets',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './profile-componenets.html',
  styleUrl: './profile-componenets.scss',
})
export class ProfileComponenets implements OnInit {
  isEditing = false;
  isLoading = false;
  isChangingPassword = false;
  formSubmitted = false;
  
  profileForm!: FormGroup;
  
  profile = {
    id: '',
    username: '',
    email: '',
    first_name: '',
    last_name: '',
    phone: '',
    role: '',
    address: '',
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
    this.initForm();
    this.loadProfile();
  }

  // ⭐ AJOUTER CETTE MÉTHODE ⭐
  getInitials(): string {
    if (!this.profile) return 'U';
    const first = this.profile.first_name?.charAt(0) || '';
    const last = this.profile.last_name?.charAt(0) || '';
    if (first || last) return (first + last).toUpperCase();
    return this.profile.username?.charAt(0)?.toUpperCase() || 
           this.profile.email?.charAt(0)?.toUpperCase() || 'U';
  }

  initForm() {
    this.profileForm = new FormGroup({
      username: new FormControl('', [Validators.required, Validators.minLength(3)]),
      first_name: new FormControl('', [Validators.minLength(2)]),
      last_name: new FormControl('', [Validators.minLength(2)]),
      phone: new FormControl('', [Validators.pattern('^[0-9+]{8,15}$')]),
      address: new FormControl('')
    });
  }

  loadProfile() {
    this.isLoading = true;
    
    console.log('Chargement du profil...');
    
    this.authService.getProfile().subscribe({
      next: (response: any) => {
        console.log('Réponse getProfile:', response);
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
            created_at: user.created_at ? new Date(user.created_at).toLocaleDateString() : 'Non renseigné',
            updated_at: user.updated_at ? new Date(user.updated_at).toLocaleString() : 'Non renseigné'
          };
          
          this.profileForm.patchValue({
            username: this.profile.username,
            first_name: this.profile.first_name,
            last_name: this.profile.last_name,
            phone: this.profile.phone,
            address: this.profile.address
          });
        } else {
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
              created_at: 'Non renseigné',
              updated_at: 'Non renseigné'
            };
            this.profileForm.patchValue({
              username: this.profile.username,
              first_name: this.profile.first_name,
              last_name: this.profile.last_name,
              phone: this.profile.phone,
              address: this.profile.address
            });
          }
        }
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Erreur chargement profil', err);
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
            created_at: 'Non renseigné',
            updated_at: 'Non renseigné'
          };
          this.profileForm.patchValue({
            username: this.profile.username,
            first_name: this.profile.first_name,
            last_name: this.profile.last_name,
            phone: this.profile.phone,
            address: this.profile.address
          });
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
    this.formSubmitted = false;
    if (!this.isEditing) {
      this.loadProfile();
    }
  }

  saveProfile() {
    this.formSubmitted = true;
    
    if (this.profileForm.invalid) {
      Object.keys(this.profileForm.controls).forEach(key => {
        const control = this.profileForm.get(key);
        control?.markAsTouched();
      });
      return;
    }
    
    this.isLoading = true;
    
    const updateData = this.profileForm.value;

    this.authService.updateProfile(updateData).subscribe({
      next: (response: any) => {
        if (response.success) {
          alert('Profil mis à jour avec succès !');
          this.isEditing = false;
          this.loadProfile();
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
    this.formSubmitted = false;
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
}