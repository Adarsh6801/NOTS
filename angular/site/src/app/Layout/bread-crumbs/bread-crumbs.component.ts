import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { BreadcrumbService, Breadcrumb } from '../../core/services/breadcrumb.service';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-bread-crumbs',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './bread-crumbs.component.html',
  styleUrl: './bread-crumbs.component.css'
})
export class BreadCrumbsComponent implements OnInit {
  breadcrumbs$!: Observable<Breadcrumb[]>;

  constructor(private breadcrumbService: BreadcrumbService) {}

  ngOnInit(): void {
    // Assign the observable from the service
    this.breadcrumbs$ = this.breadcrumbService.breadcrumbs$;
    
  }
}
