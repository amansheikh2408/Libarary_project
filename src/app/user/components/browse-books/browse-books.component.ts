import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Book } from '../../../shared/models/book.model';
import { BookService } from '../../../shared/services/book.service';
import { ReservationService } from '../../../shared/services/reservation.service';
import { Router } from '@angular/router';
import { AuthService } from '../../../auth/Services/auth.service';

@Component({
  selector: 'app-browse-books',
  templateUrl: './browse-books.component.html',
  styleUrls: ['./browse-books.component.css'],
  standalone: true,
  imports: [CommonModule]
})
export class BrowseBooksComponent implements OnInit {
  books: Book[] = [];
  errorMessage: string = '';
  loading: boolean = true;
  borrowingInProgress: boolean = false;

  constructor(
    private bookService: BookService,
    private reservationService: ReservationService,
    private router: Router,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    // Check authentication state when component loads
    const authState = {
      isLoggedIn: this.authService.isLoggedIn(),
      token: this.authService.getToken(),
      role: this.authService.getUserRole()
    };
    
    console.log('Initial auth state:', authState);
    
    if (!authState.isLoggedIn || !authState.token) {
      console.log('User not authenticated on component load');
      this.router.navigate(['/login'], { 
        queryParams: { returnUrl: this.router.url } 
      });
      return;
    }
    
    this.loadBooks();
  }

  loadBooks(): void {
    this.loading = true;
    this.bookService.getAllBooks().subscribe({
      next: (books) => {
        this.books = books;
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage = 'Failed to load books. Please try again later.';
        this.loading = false;
        console.error('Error loading books:', error);
      }
    });
  }

  borrowBook(book: Book): void {
    if (this.borrowingInProgress) return;
    
    // Check authentication status
    const authState = {
      isLoggedIn: this.authService.isLoggedIn(),
      token: this.authService.getToken(),
      role: this.authService.getUserRole()
    };
    
    console.log('Auth state before borrow:', authState);
    
    if (!authState.isLoggedIn || !authState.token) {
      console.log('User not authenticated, redirecting to login');
      this.errorMessage = 'Please log in to borrow books';
      this.router.navigate(['/login'], { 
        queryParams: { returnUrl: this.router.url } 
      });
      return;
    }
    
    this.borrowingInProgress = true;
    this.errorMessage = '';
    
    this.reservationService.borrowBook(book.bookId).subscribe({
      next: () => {
        console.log('Successfully borrowed book:', book.bookId);
        // Update the book's available copies locally
        book.availbleCopies--;
        this.borrowingInProgress = false;
        // Navigate to reservations page to show the borrowed book
        this.router.navigate(['/user/reservations']);
      },
      error: (error) => {
        this.borrowingInProgress = false;
        console.log('Borrow error details:', error);
        
        if (error.status === 401 || error.message?.includes('log in')) {
          console.log('Auth error detected, redirecting to login');
          this.errorMessage = 'Please log in to borrow books';
          // Clear potentially invalid auth state
          this.authService.logout();
          this.router.navigate(['/login'], { 
            queryParams: { returnUrl: this.router.url }
          });
        } else {
          this.errorMessage = error.message || 'Failed to borrow book. Please try again later.';
        }
      }
    });
  }
}