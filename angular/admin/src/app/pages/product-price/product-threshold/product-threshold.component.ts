import { Component } from '@angular/core';
import { ApiService } from 'src/app/service/api.service';
import { Apiconfig } from 'src/helpers/api-config';
import { NgSelectModule } from '@ng-select/ng-select';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NotificationService } from 'src/app/service/notification.service';
import { ChangeDetectorRef } from '@angular/core';
import { UserRoleService } from 'src/app/service/user-role.service';
import { Router } from '@angular/router';


@Component({
  selector: 'app-product-threshold',
  standalone: true,
  imports: [NgSelectModule, CommonModule, FormsModule],
  templateUrl: './product-threshold.component.html',
  styleUrl: './product-threshold.component.scss'
})
export class ProductThresholdComponent {
  editMode: boolean[] = [];

  gadgetList: any[] = []
  thresholdCatList: any[] = []
  thresholdSubCatList: any[] = []
  selectedGadget: any
  selectedthresholdCat: any
  selectedthresholdSubCat: any
  questions: any[] = []
  totalScore: any = 100

  thresHoldItems: any = [
    {
      gadget: 'phone',
      items: [{ name: 'Android', value: 'android' }, { name: 'Ios', value: 'ios' }]
    },
    {
      gadget: 'tablet',
      items: [{ name: 'Android', value: 'android' }, { name: 'Ios', value: 'ios' }]
    },
    {
      gadget: 'laptop',
      items: [{ name: 'Windows', value: 'windows' }, { name: 'Ios', value: 'ios' }]
    },
    {
      gadget: 'desktop',
      items: [{ name: 'Windows', value: 'windows' }, { name: 'Ios', value: 'ios' }]
    },
    {
      gadget: 'smartwatch',
      items: [{ name: 'Android', value: 'android' }, { name: 'Ios', value: 'ios' }]
    },
    {
      gadget: 'earbuds',
      items: [{ name: 'Android', value: 'android' }, { name: 'Ios', value: 'ios' }]
    },
    {
      gadget: 'tv',
      items: [{ name: 'Android', value: 'android' }, { name: 'Ios', value: 'ios' }]
    },
    {
      gadget: 'gaming_console',
      items: [{ name: 'MicroSoft', value: 'microsoft' }, { name: 'Orbis os', value: 'orbis' }]
    },

  ]
  thresHoldSubItems: any = [
    {
      gadget: 'phone',
      items: [{ name: 'LED', value: 'LED' }, { name: 'AMOLED', value: 'AMOLED' }]
    },
    {
      gadget: 'tablet',
      items: [{ name: 'LED', value: 'LED' }, { name: 'AMOLED', value: 'AMOLED' }]
    },
    {
      gadget: 'laptop',
      items: [{ name: 'LED', value: 'LED' }, { name: 'AMOLED', value: 'AMOLED' }]
    },
    {
      gadget: 'desktop',
      items: [{ name: 'LED', value: 'LED' }, { name: 'AMOLED', value: 'AMOLED' }]
    },
    {
      gadget: 'smartwatch',
      items: [{ name: 'LED', value: 'LED' }, { name: 'AMOLED', value: 'AMOLED' }]
    },
    {
      gadget: 'earbuds',
      items: [{ name: 'LED', value: 'LED' }, { name: 'AMOLED', value: 'AMOLED' }]
    },
    {
      gadget: 'gaming_console',
      items: [{ name: 'LED', value: 'LED' }, { name: 'AMOLED', value: 'AMOLED' }]
    },
    {
      gadget: 'tv',
      items: [{ name: 'LED', value: 'LED' }, { name: 'AMOLED', value: 'AMOLED' }]
    },

  ]
  userData: any;
  addButton: boolean = false;
  constructor(private apiService: ApiService,
    private notification: NotificationService,
    private cdr: ChangeDetectorRef,
    private UserRoleService: UserRoleService,
    private router: Router

  ) {

    this.UserRoleService.user$.subscribe(res => {
      this.userData = res

      if (res && res.role == 'subadmin') {
        res.privileges.forEach((c: any) => {
          if (c.name == 'Product Price') {
            if (c.status == true) {
              c.children.forEach((y: any) => {
                if (y.name == 'Prdouct Threshold') {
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


  ngOnInit() {

    this.getGadgets()
    this.editMode = this.questions.map(() => false);



  }


  getGadgets() {

    this.apiService.CommonApi(Apiconfig.gadgetLists.method, Apiconfig.gadgetLists.url, {}).subscribe(res => {

      if (res && res.status == 1) {
        this.gadgetList = res.result
      }

    })


  }

  getQuestions() {



    // console.log("this.selectedthresholdCat", this.selectedthresholdCat)


    // return

    this.questions = []

    let data = { gadgetSlug: this.selectedGadget } as any

    if (this.selectedthresholdCat) {
      data['thresholdCategory'] = this.selectedthresholdCat
    }
    if (this.selectedthresholdSubCat) {
      data['thresholdSubCategory'] = this.selectedthresholdSubCat
    }



    this.apiService.CommonApi(Apiconfig.thresholdList.method, Apiconfig.thresholdList.url, data).subscribe(res => {


      if (res && res.status == 1) {
        this.questions = res.result
        this.cdr.detectChanges();
      } else {
        this.questions = []
      }

      // console.log("response", this.questions)
    })
  }

  enableEdit(index: number) {
    this.editMode[index] = true;
  }

  updatedQuestion(i: any, questionCategoryTitle: any, options: any) {
    // console.log("i value", i, options)

    this.apiService.CommonApi(Apiconfig.updateThresHold.method, Apiconfig.updateThresHold.url, { document: options, questionCategoryTitle: questionCategoryTitle }).subscribe(res => {


      if (res && res.status == 1) {
        this.editMode[i] = false
        this.notification.showColoredNotification(
          res.message,
          'top-end',
          5000,
          true,
          'success'
        );
      }


    })

  }


  getthresHold(selectedOption: any) {


    if (selectedOption == 'gadget') {
      this.selectedthresholdCat = ''
      this.selectedthresholdSubCat = ''
    }
    if (selectedOption == 'category') {
      // this.selectedthresholdCat = ''
      this.selectedthresholdSubCat = ''
    }

    this.thresholdCatList = []
    let filterValue = this.thresHoldItems.filter((x: any) => x.gadget == this.selectedGadget)
    let filterValueSub = this.thresHoldSubItems.filter((x: any) => x.gadget == this.selectedGadget)

    setTimeout(() => {
      if (filterValue.length > 0) {

        this.thresholdCatList = filterValue[0].items
        this.thresholdSubCatList = []
        this.questions = []

        if (filterValueSub.length > 0) {

          this.thresholdSubCatList = filterValueSub[0].items
          this.questions = []

        }
      }
      else {
        this.getQuestions()
      }
    }, 500);


    // if (filterValueSub.length > 0) {

    //   this.thresholdSubCatList = filterValueSub[0].items
    //   this.questions = []

    // } else {
    //   this.getQuestions()
    // }

    // console.log("this.selectedGadget", this.thresholdCatList)

  }
}