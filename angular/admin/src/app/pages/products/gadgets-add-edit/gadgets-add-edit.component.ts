import { CommonModule } from '@angular/common';
import { ApiService } from 'src/app/service/api.service';
import { Apiconfig } from 'src/helpers/api-config';
import { FormsModule } from '@angular/forms';
import { Component } from '@angular/core';
import { UserRoleService } from 'src/app/service/user-role.service';
import { ActivatedRoute, Router } from '@angular/router'
import { NotificationService } from 'src/app/service/notification.service';
@Component({
  selector: 'app-gadgets-add-edit',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './gadgets-add-edit.component.html',
  styleUrl: './gadgets-add-edit.component.css'
})
export class GadgetsAddEditComponent {



  gadgetId: string | null = null;
  gadgetName: string = '';
  selectedFile: File | null = null;
  brands: any[] = [];
  selectedBrands: string[] = [];
  loading: boolean = false;
  editMode: boolean = false;
  existingImage: string = '';
  brandSearch: any;
  filteredBrands: any[] = [];
  constructor(private apiservice: ApiService, private router: Router, private route: ActivatedRoute, private notification: NotificationService) { }

  ngOnInit(): void {
    this.gadgetId = this.route.snapshot.paramMap.get('id');
    this.editMode = !!this.gadgetId;


    if (this.editMode) {
      this.loadGadgetDetails();
      this.loadBrands();
    }
  }



  loadBrands() {
    this.loading = true;
    this.apiservice.CommonApi(Apiconfig.probrandList.method, Apiconfig.probrandList.url, {})
      .subscribe(res => {
        this.loading = false;
        if (res?.status == 1) {
          this.brands = res.result || [];
          this.filteredBrands = [...this.brands]
          this.filteredBrands.forEach(b => {
            b.checked = this.selectedBrands.includes(b._id);
          });
          console.log(this.filteredBrands, 'this.filteredBrands')
        } else {
          this.brands = [];
          this.filteredBrands = [];
        }
      }, err => {
        this.loading = false;
        console.error('Error fetching brand list:', err);
      });
  }

  filterBrands() {

    const term = this.brandSearch?.trim().toLowerCase();

    if (term) {
      this.filteredBrands = this.brands.filter(b =>
        b.brandName.toLowerCase().includes(term)
      );

    } else {
      this.filteredBrands = [...this.brands];
    }
  }

  loadGadgetDetails() {
    this.loading = true;
    this.apiservice.CommonApi(Apiconfig.getOneGadget.method, Apiconfig.getOneGadget.url, { _id: this.gadgetId })
      .subscribe(res => {
        this.loading = false;
        if (res?.status == 1) {
          const gadget = res.result;
          this.gadgetName = gadget.gadgetName;
          this.existingImage = gadget.gadgetImage;
          this.selectedBrands = (gadget.brands || []).map((b: any) => b);

        } else {
          this.notification.showColoredNotification(
            'Failed to load gadget details.',
            'top-end',
            4000,
            true,
            'failed'
          );
          this.router.navigate(['/app/product/gadget-list']);
        }
      }, err => {
        this.loading = false;
        console.error('Error loading gadget details:', err);
      });
  }

  onFileChange(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
    }
  }

  toggleBrandSelection(brandId: string, event: Event) {
    const input = event.target as HTMLInputElement;
    const isChecked = input.checked;

    if (isChecked) {

      if (!this.selectedBrands.includes(brandId)) {
        this.selectedBrands.push(brandId);
      }
    } else {

      this.selectedBrands = this.selectedBrands.filter(id => id != brandId);
    }

    this.selectedBrands = [...new Set(this.selectedBrands)];

    console.log(this.selectedBrands, 'updated selectedBrands');
  }

  submitGadget() {
    if (!this.gadgetName.trim()) {
      this.notification.showColoredNotification(
        'Please enter a gadget name.',
        'top-end',
        4000,
        true,
        'warning'
      );
      return;
    }

    if (!this.editMode && !this.selectedFile) {
      this.notification.showColoredNotification(
        'Please select an image.',
        'top-end',
        4000,
        true,
        'warning'
      );
      return;
    }

    if (this.selectedBrands.length == 0) {
      this.notification.showColoredNotification(
        'Please select at least one brand.',
        'top-end',
        4000,
        true,
        'warning'
      );
      return;
    }

    const formData = new FormData();
    formData.append('gadgetName', this.gadgetName);
    formData.append('brands', JSON.stringify(this.selectedBrands));
    if (this.selectedFile) formData.append('image', this.selectedFile);
    if (this.editMode) formData.append('id', this.gadgetId!);

    const apiConfig = this.editMode ? Apiconfig.editGadget : Apiconfig.addGadget;

    this.loading = true;

    this.apiservice.CommonApi(apiConfig.method, apiConfig.url, formData)
      .subscribe(res => {
        this.loading = false;
        if (res?.status === 1) {
          const message = this.editMode
            ? 'Gadget updated successfully!'
            : 'Gadget added successfully!';

          this.notification.showColoredNotification(
            message,
            'top-end',
            5000,
            true,
            'success'
          );
          this.router.navigate(['/app/product/gadget-list']);
        } else {
          this.notification.showColoredNotification(
            'Failed to save gadget. Please try again.',
            'top-end',
            5000,
            true,
            'failed'
          );
        }
      }, err => {
        this.loading = false;
        console.error('Error submitting gadget:', err);

        this.notification.showColoredNotification(
          'An error occurred while saving. Please try again.',
          'top-end',
          5000,
          true,
          'failed'
        );
      });
  }

  redirectList() {
    this.router.navigate(['/app/product/gadget-list']);
  }




}
