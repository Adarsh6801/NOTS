import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './pagination.component.html',
  styleUrl: './pagination.component.scss'
})
export class PaginationComponent {

  @Input() totalItems: number = 0;           // Total number of records
  @Input() itemsPerPage: number = 50;        // Items per page
  @Input() currentPage: number = 1;          // Active page
  @Output() pageChange = new EventEmitter<number>(); // Emit when page changes
  windowSize: number = 5;
  startPage: number = 1;

  get totalPages(): number {
    return Math.ceil(this.totalItems / this.itemsPerPage);
  }

  // get pages(): number[] {
  //   const pages: number[] = [];
  //   for (let i = 1; i <= this.totalPages; i++) {
  //     pages.push(i);
  //   }
  //   return pages;
  // }

  // changePage(page: number) {
  //   if (page < 1 || page > this.totalPages || page === this.currentPage) return;
  //   this.currentPage = page;
  //   this.pageChange.emit(this.currentPage);
  // }


  get pages(): number[] {
    const pages: number[] = [];
    const endPage = Math.min(this.startPage + this.windowSize - 1, this.totalPages);
    for (let i = this.startPage; i <= endPage; i++) {
      pages.push(i);
    }
    return pages;
  }
  changePage(page: number) {
    if (page < 1 || page > this.totalPages || page === this.currentPage) return;

    this.currentPage = page;

    // Adjust startPage to shift window if needed
    if (page < this.startPage) {
      this.startPage = page;
    } else if (page > this.startPage + this.windowSize - 1) {
      this.startPage = page - this.windowSize + 5;
    }

    this.pageChange.emit(this.currentPage);
  }
  nextPage() {
    if (this.currentPage < this.totalPages) {
      this.changePage(this.currentPage + 1);
    }
  }


  prevPage() {
    if (this.currentPage > 1) {
      // If the current page is the first page of the current set (e.g., 6, 11, 16),
      // shift the window backward by one set of pages
      if (this.currentPage === this.startPage) {
        // Calculate the new start page for the previous set
        this.startPage = Math.max(1, this.startPage - this.windowSize);
        // Select the last page of the previous set
        const previousSetLastPage = this.startPage + this.windowSize - 1;
        this.changePage(previousSetLastPage); // Go to the last page of the previous set
      } else {
        // Otherwise, just go to the previous page within the same set
        this.changePage(this.currentPage - 1);
      }
    }
  }



}
