import { CommonModule } from '@angular/common';
import { ApiService } from 'src/app/service/api.service';
import { Apiconfig } from 'src/helpers/api-config';
import { FormsModule } from '@angular/forms';
import { Component } from '@angular/core';
import { UserRoleService } from 'src/app/service/user-role.service';
import { Router } from '@angular/router';
@Component({
  selector: 'app-product-price-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './product-price-list.component.html',
  styleUrl: './product-price.component.scss'
})
export class ProductPriceListComponent {
  gadgets: any[] = [];
  brands: any[] = [];
  seriesList: any[] = [];
  variantList: any[] = [];
  models: any[] = [];

  selectedGadget = '';
  selectedBrand = '';
  selectedSeries = '';
  selectedModel = '';
  isModalOpen = false;
  editingVariant: any = {};
  editingModel: any;
  userData: any;
  addButton: boolean = false;
  constructor(private apiservice: ApiService, private UserRoleService: UserRoleService, private router: Router) {
    this.apiservice.CommonApi(Apiconfig.gadgetLists.method, Apiconfig.gadgetLists.url, {}).subscribe(res => {


      if (res && res.status == 1) {
        this.gadgets = res.result

        console.log("this.gadgets ", this.gadgets)
        // this.selectedBrand = '';
        // this.seriesList = [];
        // this.models = [];
      }
    })

    this.UserRoleService.user$.subscribe(res => {
      this.userData = res

      if (res && res.role == 'subadmin') {
        res.privileges.forEach((c: any) => {
          if (c.name == 'Product Price') {
            if (c.status == true) {
              c.children.forEach((y: any) => {
                if (y.name == 'Product Price List') {
                  if (y.status.view == true) {

                    this.addButton = false;



                    const isViewOnly = y.status.view && !y.status.add && !y.status.edit && !y.status.delete;

                    if (!isViewOnly) {
                      if (y.status.add) this.addButton = true;

                    }
                  } else {

                    this.router.navigate(['/']);
                  }
                }
              });
            } else {
              this.router.navigate(['/']);
            }
          }
        });
      }


      else {
        this.addButton = true


      }


    })
  }

  onGadgetChange() {
    this.variantList = []
    this.selectedModel = ''
    // console.log("selectedGadeget", this.selectedGadget)

    this.apiservice.CommonApi(Apiconfig.brandList.method, Apiconfig.brandList.url, { selectedGadget: this.selectedGadget }).subscribe(res => {


      if (res && res.status == 1) {
        this.brands = res.result
        this.selectedBrand = '';
        this.seriesList = [];
        this.models = [];
      }
    })
    // Load brands based on selected gadget

  }

  onBrandChange() {
    this.variantList = []
    this.selectedModel = ''
    this.apiservice.CommonApi(Apiconfig.seriesList.method, Apiconfig.seriesList.url, { gadgetId: this.selectedGadget, brandId: this.selectedBrand }).subscribe(res => {


      if (res && res.status == 1) {
        this.seriesList = res.result
        this.selectedSeries = '';
        this.models = [];
      }
    })
    // Load series based on selected brand

  }

  onSeriesChange() {
    this.variantList = []
    this.selectedModel = ''
    this.getVariantData()
    // Load models based on selected series
    // this.models = ['Model X', 'Model Y'];
    // this.selectedModel = '';
  }

  onModelChange() {
    this.variantList = []
    // console.log("this.selectedModel", this.selectedModel)
    this.getVariantData()

  }


  getVariantData() {

    console.log("seriesId", this.selectedSeries)

    this.apiservice.CommonApi(Apiconfig.variantList.method, Apiconfig.variantList.url, { gadgetId: this.selectedGadget, brandId: this.selectedBrand, seriesId: this.selectedSeries }).subscribe(res => {

      if (this.selectedModel && this.selectedModel != '') {
        if (res && res.status == 1) {
          this.variantList = res.result
          // this.models = this.variantList
          this.variantList = this.variantList.filter(x => x._id == this.selectedModel)

          console.log("comming 1", this.variantList)
          // this.selectedModel = ''
          // console.log("this.variantList", this.variantList)
          // this.selectedSeries = '';
          // this.models = [];
        }
      } else {
        if (res && res.status == 1) {
          console.log("comming 2")
          this.variantList = res.result
          this.models = this.variantList
          this.selectedModel = ''
          // console.log("this.variantList", this.variantList)
          // this.selectedSeries = '';
          // this.models = [];
        }
      }

    })

  }

  resetForm() {
    this.selectedGadget = '';
    this.selectedBrand = '';
    this.selectedSeries = '';
    this.selectedModel = '';
    this.brands = [];
    this.seriesList = [];
    this.models = [];
  }
  openEditModal(model: any): void {
    this.editingModel = {
      ...model,
      thresholdCategory: model.thresholdCategory || 'LED', // Default selection
      document: model.document.map((variant: any) => ({
        ...variant,
        isActive: variant.isActive !== undefined ? variant.isActive : true
      }))
    };
    this.isModalOpen = true;
    document.body.style.overflow = "hidden";
    document.body.style.overflow = "100vh";
  }

  toggleVariantStatus(variant: any): void {
    variant.isActive = !variant.isActive;
  }

  // saveChanges(): void {
  //   // Apply updated values to original list
  //   const index = this.variantList.findIndex(item => item._id === this.editingModel._id);
  //   if (index > -1) {
  //     this.variantList[index] = { ...this.editingModel };
  //   }


  //   this.closeModal();
  // }

  saveChanges(): void {
    console.log(this.editingModel.document, "doc");

    const payload = {
      modelId: this.editingModel._id,
      thresholdCategory: this.editingModel.thresholdCategory,
      document: this.editingModel.document.map((v: any) => ({

        variantName: v.variantName,
        variantId: v.variantId,
        variantmaxValue: v.variantmaxValue,
        variantminValue: v.variantminValue,
        isActive: v.isActive
      }))
    };

    this.apiservice.CommonApi(Apiconfig.updateVariant.method, Apiconfig.updateVariant.url, payload).subscribe({
      next: (response: any) => {
        if (response.status === 1) {
          alert('Variants updated successfully');
          const index = this.variantList.findIndex(item => item._id === this.editingModel._id);
          if (index > -1) {
            this.variantList[index] = { ...this.editingModel };
          }
          this.closeModal();
        } else {
          alert('Update failed: ' + response.message);
        }
      },
      error: (err) => {
        console.error('API Error:', err);
        alert('An error occurred while updating');
      }
    });
  }

  closeModal(): void {
    this.isModalOpen = false;
    document.body.style.overflow = "";
    document.body.style.height = "";
  }

}
