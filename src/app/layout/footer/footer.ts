import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './footer.html',
  styleUrl: './footer.scss'
})
export class Footer {

  constructor(private router: Router) {}

  navigateToCategories(): void {
    this.navigateToHomeSection('categories');
  }

  navigateToNotreHistoire(): void {
    this.navigateToHomeSection('notre-histoire');
  }

  private navigateToHomeSection(sectionId: string): void {
    const currentUrl = this.router.url;
    if (currentUrl !== '/') {
      this.router.navigate(['/']).then(() => {
        setTimeout(() => this.scrollToSection(sectionId), 120);
      });
    } else {
      this.scrollToSection(sectionId);
    }
  }

  private scrollToSection(sectionId: string): void {
    const el = document.getElementById(sectionId);
    if (el) {
      const offset = -90;
      const y = el.getBoundingClientRect().top + window.pageYOffset + offset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  }
}