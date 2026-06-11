import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrls: ['./register.scss']
})
export class RegisterComponent {
  email: string = '';
  password: string = '';
  username: string = '';
  first_name: string = '';
  last_name: string = '';
  phone: string = '';
  address: string = '';
  errorMessage: string = '';
  successMessage: string = '';
  loading: boolean = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  onRegister() {
    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';

    const userData = {
      email: this.email,
      password: this.password,
      username: this.username || this.email.split('@')[0],
      first_name: this.first_name,
      last_name: this.last_name,
      phone: this.phone,
      address: this.address
    };

    this.authService.register(userData).subscribe({
      next: (response) => {
        this.successMessage = 'Inscription réussie ! Redirection vers le shop...';
        setTimeout(() => {
          this.router.navigate(['/boutique']);
        }, 2000);
      },
      error: (err) => {
        this.errorMessage = err.error?.message || 'Erreur lors de l\'inscription';
        this.loading = false;
      }
    });
  }
}