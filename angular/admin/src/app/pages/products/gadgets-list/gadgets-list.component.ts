
import { CommonModule } from '@angular/common';
import { ApiService } from 'src/app/service/api.service';
import { Apiconfig } from 'src/helpers/api-config';
import { FormsModule } from '@angular/forms';
import { Component } from '@angular/core';
import { UserRoleService } from 'src/app/service/user-role.service';
import { Router } from '@angular/router'

@Component({
  selector: 'app-gadgets-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './gadgets-list.component.html',
  styleUrl: './gadgets-list.component.css'
})
export class GadgetsListComponent {


  userData: any;
  addButton: boolean = false;
  gadgets: any[] = [];
  search: string = '';
  skip: number = 0;
  limit: number = 10;
  total: number = 0;
  loading: boolean = false;

  constructor(
    private apiservice: ApiService,
    private UserRoleService: UserRoleService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.checkUserAccess();
  }

  removeSellPrefix(name: string): string {
    return name ? name.replace(/^sell\s+/i, '') : '';
  }
  redirectAddGadget() {

    this.router.navigate(['/app/product/add-gadget'])
  }
  editGadget(gadget: any) {
    this.router.navigate(['/app/product/edit-gadget', gadget._id]);
  }


  deleteGadget(gadget: any) {
    // if (confirm(`Are you sure you want to delete "${this.removeSellPrefix(gadget.gadgetName)}"?`)) {
    //   const payload = { id: gadget._id };

    //   this.apiservice.CommonApi(Apiconfig.deleteGadget.method, Apiconfig.deleteGadget.url, payload)
    //     .subscribe(res => {
    //       if (res && res.status === 1) {
    //         alert('Gadget deleted successfully!');
    //         this.getGadgets(); 
    //       } else {
    //         alert('Failed to delete gadget.');
    //       }
    //     }, err => {
    //       console.error('Delete error:', err);
    //       alert('Something went wrong.');
    //     });
    // }
  }
  checkUserAccess() {
    this.UserRoleService.user$.subscribe(res => {
      this.userData = res;

      if (res && res.role === 'subadmin') {
        res.privileges.forEach((c: any) => {
          if (c.name === 'Products') {
            if (c.status === true) {
              c.children.forEach((y: any) => {
                if (y.name === 'Products') {
                  if (y.status.view === true) {

                    this.addButton = false;
                    const isViewOnly = y.status.view && !y.status.add && !y.status.edit && !y.status.delete;

                    if (!isViewOnly) {
                      if (y.status.add) this.addButton = true;
                    }

                    this.getGadgets();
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
      } else {
        this.addButton = true;
        this.getGadgets();
      }
    });
  }

  getGadgets() {
    this.loading = true;

    const payload = {
      search: this.search,
      skip: this.skip,
      limit: this.limit
    };

    this.apiservice.CommonApi(Apiconfig.progadgetList.method, Apiconfig.progadgetList.url, payload)
      .subscribe(res => {
        this.loading = false;

        if (res && res.status === 1) {
          this.gadgets = res.result || [];
          this.total = res.total || this.gadgets.length;
        } else {
          this.gadgets = [];
          this.total = 0;
        }
      }, err => {
        this.loading = false;
        console.error('Error loading gadgets:', err);
      });
  }

  onSearch() {
    this.skip = 0; // reset pagination
    this.getGadgets();
  }

  nextPage() {
    if (this.skip + this.limit < this.total) {
      this.skip += this.limit;
      this.getGadgets();
    }
  }

  prevPage() {
    if (this.skip > 0) {
      this.skip -= this.limit;
      this.getGadgets();
    }
  }


}
