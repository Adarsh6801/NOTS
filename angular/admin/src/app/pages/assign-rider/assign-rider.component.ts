import { ApplicationModule, TemplateRef, Component } from '@angular/core';
import { CommonModule, ViewportScroller } from '@angular/common';
import { ApiService } from 'src/app/service/api.service';
import { Apiconfig } from 'src/helpers/api-config';
import { ActivatedRoute, Router } from '@angular/router';
import { NgSelectModule } from '@ng-select/ng-select';
import { TabsModule } from 'ngx-bootstrap/tabs';
import { FormsModule } from '@angular/forms';
import { environment } from 'src/environments/environment';
import { NotificationService } from 'src/app/service/notification.service';
import { HttpClient } from '@angular/common/http';
import { HttpParams } from '@angular/common/http';
import { ChangeDetectorRef } from '@angular/core';
import { ViewChild, ElementRef } from '@angular/core';
import { ImageCroppedEvent, ImageCropperModule } from 'ngx-image-cropper';
import { BsModalService, BsModalRef } from 'ngx-bootstrap/modal';
// import SignaturePad from "signature_pad";

@Component({
  selector: 'app-assign-rider',
  standalone: true,
  imports: [CommonModule, TabsModule, NgSelectModule, ImageCropperModule, FormsModule],
  templateUrl: './assign-rider.component.html',
  styleUrls: ['./assign-rider.component.scss'],
})
export class AssignRiderComponent {
  @ViewChild('idFront') idFrontInput!: ElementRef<HTMLInputElement>;
  @ViewChild('idBack') idBackInput!: ElementRef<HTMLInputElement>;
  @ViewChild('idFrontOptional') idFrontOptionalInput!: ElementRef<HTMLInputElement>;
  @ViewChild('idBackOptional') idBackOptionalInput!: ElementRef<HTMLInputElement>;
  @ViewChild('bill') billInput!: ElementRef<HTMLInputElement>;
  @ViewChild('top') topInput!: ElementRef<HTMLInputElement>;
  @ViewChild('bottom') bottomInput!: ElementRef<HTMLInputElement>;
  @ViewChild('front') frontInput!: ElementRef<HTMLInputElement>;
  @ViewChild('back') backInput!: ElementRef<HTMLInputElement>;
  @ViewChild('right') rightInput!: ElementRef<HTMLInputElement>;
  @ViewChild('left') leftInput!: ElementRef<HTMLInputElement>;
  // @ViewChild('device3') device3Input!: ElementRef<HTMLInputElement>;
  @ViewChild("canvas", { static: true }) canvas!: ElementRef;
  // sig!: SignaturePad;
  modalRef?: BsModalRef;
  imeiNumber: any
  imeiNumber2: any
  sellingPrice: number = 0;
  adjustment: number = 0;
  fileNames: { [key: string]: string } = {
    idFront: '',
    idFrontOptional: '',
    idBackOptional: '',
    top: '',
    bottom: '',
    left: '',
    right: '',
    front: '',
    back: '',
    idBack: '',
    bill: '',

    device2: ''
  };
  selectedImage: File | null = null;
  imagePreview: string | null = null;
  fileData: { [key: string]: File | null } = {
    idFront: null,
    idBack: null,
    idFrontOptional: null,
    idBackOptional: null,
    bill: null,
    top: null,
    bottom: null,
    left: null,
    right: null,
    front: null,
    back: null

  };
  _id: any   // order id
  orderDetails: any = {}
  activeTabIndex = 0;
  isShowCompleteOrder: Boolean = false
  riders: any = []
  selectedRider: any
  riderData: any = {}
  s3Url: any = environment.s3url
  allAnswers: any[] = []
  adminData: any;
  retunDesc: any
  showRequiote: Boolean = false
  showCropper: boolean = false;
  imageToCrop: string | undefined = undefined;
  croppedImage: string | null = null;
  amountPaid!: number;
  evaluationSummary: any[] = [];
  answerId = '';
  selectedVariant: any = null;
  answeredList: any[] = [];
  answeredListBackup: any[] = [];
  modelImage: string = ''
  currentQuestionCategoryIndex = 0;
  currentCategory: any = null;
  currentAnswers: any = {}; // categoryId -> questionId -> answer[]
  currentCategoryIndex = 0;
  answers: any = {};
  originalDocuments: { [key: string]: any[] } = {};
  modelSlug = '';
  variantSlug = '';
  gadgetSlug = '';
  selectedEnlargedImage: any;
  constructor(
    private apiService: ApiService,
    private routes: ActivatedRoute,
    private router: Router,
    private notificationService: NotificationService,
    private http: HttpClient,
    private cdr: ChangeDetectorRef,
    private modalService: BsModalService,
    private viewportScroller: ViewportScroller,

  ) {
    let adminDetails: any = localStorage.getItem('admin')
    this.adminData = JSON.parse(adminDetails)
    this.routes.paramMap.subscribe((res: any) => {
      this._id = res.params.id
    })


    // this._id = res['id']

  }
  // items = [
  //   {
  //     id: 1,
  //     title: 'Calendar App Customization',
  //     quantity: 1,
  //     price: '120',
  //     amount: '120',
  //   },
  //   {
  //     id: 2,
  //     title: 'Chat App Customization',
  //     quantity: 1,
  //     price: '230',
  //     amount: '230',
  //   },
  //   {
  //     id: 3,
  //     title: 'Laravel Integration',
  //     quantity: 1,
  //     price: '405',
  //     amount: '405',
  //   },
  //   {
  //     id: 4,
  //     title: 'Backend UI Design',
  //     quantity: 1,
  //     price: '2500',
  //     amount: '2500',
  //   },
  // ];
  previewUrls: { [key: string]: string } = {
    idFront: '',
    idBack: '',
    idFrontOptional: '',
    idBackOptional: '',
    top: '',
    bottom: '',
    left: '',
    right: '',
    front: '',
    back: '',
    bill: '',

  };
  columns = [
    {
      key: 'id',
      label: 'S.NO',
    },
    {
      key: 'gadgetName',
      label: 'Gadget',
    },
    {
      key: 'title',
      label: 'Name',
    },
    {
      key: 'variant',
      label: 'Variant',
    },
    {
      key: 'couponName',
      label: 'Coupon Name',
      class: 'ltr:text-right rtl:text-left',
    },
    {
      key: 'couponCode',
      label: 'Coupon Code',
      class: 'ltr:text-right rtl:text-left',
    },
    {
      key: 'couponAmount',
      label: 'Coupon Amount',
      class: 'ltr:text-right rtl:text-left',
    },
    {
      key: 'price',
      label: 'PRICE',
      class: 'ltr:text-right rtl:text-left',
    },

    // {
    //   key: 'amount',
    //   label: 'AMOUNT',
    //   class: 'ltr:text-right rtl:text-left',
    // },
  ];


  ngOnInit() {
    // this.sig = new SignaturePad(this.canvas?.nativeElement);

    this.getOrderDetails()

  }


  // ngAfterViewInit() {
  //   this.getOrderDetails()
  // }

  print = () => {
    window.print();
  };



  getOrderDetails() {

    this.apiService.CommonApi(Apiconfig.orderDetails.method, Apiconfig.orderDetails.url, { _id: this._id }).subscribe(res => {


      if (res && res.status == 1) {


        this.orderDetails = res.result

        this.gadgetSlug = this.orderDetails.gadgetSlug
        this.variantSlug = this.orderDetails.variantSlug

        console.log("this.orderDetails this.orderDetails", this.orderDetails)

        if (this.orderDetails.hasRiderAssigned) {
          this.selectedRider = this.orderDetails.riderId
        }


        this.getRiders(this.orderDetails.pickUpAddress.pincode)
        this.getAnswers(this.orderDetails.answeredId)
      } else {

      }

    })
  }


  getRiders(pincode: any) {

    this.apiService.CommonApi(Apiconfig.getPincodeRiders.method, Apiconfig.getPincodeRiders.url, { pincode: pincode.toString() }).subscribe(res => {
      this.riders = res.result

      console.log("this.riders", this.riders)
    })

  }


  selectRider(event: Event) {

    this.riderData = event
    console.log("event", event)

  }


  assignRider() {



    if (!this.orderDetails.riderId && !this.riderData._id) {


      return
    }

    // if (this.)

    let assignData = {

      _id: this._id,
      riderId: this.riderData._id ? this.riderData._id : this.orderDetails.riderId,
      riderName: this.riderData.riderName

    }

    this.apiService.CommonApi(Apiconfig.assgnRider.method, Apiconfig.assgnRider.url, assignData).subscribe(res => {
      console.log("res from assign data", res)

      if (res && res.status == 1) {
        this.notificationService.showColoredNotification(
          'Rider Assigned Successfully',
          'top-end',
          5000,
          true,
          'success'
        );
        this.router.navigate(['/app/orders/order-list/all'])
      }
    })

  }

  downloadInvoice(orderId: any) {

    let params = new HttpParams().set('orderId', `${orderId}`)
    params = new HttpParams().set('id', `${this._id}`)
    this.http.get(`${environment.apiUrl}mobile/order/getInvoice`, {
      params,
      responseType: 'blob'
    }).subscribe((blob) => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `invoice_${orderId}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);

    });

  }

  returnOrder() {




    let data = {
      returnReason: this.retunDesc ? this.retunDesc : '',
      returnedByName: this.adminData.firstName,
      returnedById: this.adminData._id,
      _id: this._id,

    }

    this.apiService.CommonApi(Apiconfig.returnOrder.method, Apiconfig.returnOrder.url, data).subscribe(res => {

      if (res && res.status == 1) {
        this.notificationService.showColoredNotification(
          'Order Returned Successfully',
          'top-end',
          4500,
          true,
          'success'
        );
        this.router.navigate(['/app/orders/order-list/completed'])
      } else {
        this.notificationService.showColoredNotification(
          'something went wrong',
          'top-end',
          4500,
          true,
          'danger'
        );
      }

    })

  }
  showRequote() {
    this.showRequiote = !this.showRequiote
  }



  getAnswers(answeredId: any) {

    this.apiService.CommonApi(Apiconfig.answeredList.method, Apiconfig.answeredList.url, { answeredId }).subscribe(res => {


      // console.log("answercheck", res.result)


      this.answerId = res.result._id;
      this.answeredList = res.result.answered || [];
      this.answeredListBackup = JSON.parse(JSON.stringify(this.answeredList));

      this.answers = {}; // Reset stored answers
      this.originalDocuments = {}; // Clear old backup

      // Fill answer state and backup documents
      this.answeredList.forEach(category => {
        const categoryId = category._id;
        if (!this.answers[categoryId]) this.answers[categoryId] = {};
        if (!this.originalDocuments[categoryId]) this.originalDocuments[categoryId] = [...(category.document || [])];

        category.document.forEach((question: any) => {
          this.answers[categoryId][question._id] = (question.selectedOptions || []).map((o: any) => o.key);
        });
      });

      // 🔍 Find the first incomplete category
      let firstIncompleteIndex = 0;
      // for (let i = 0; i < this.answeredList.length; i++) {
      //   const category = this.answeredList[i];
      //   const questions = category.document || [];

      //   const hasUnanswered = questions.some((q: any) => {
      //     return !q.selectedOptions || q.selectedOptions.length === 0;
      //   });

      //   if (hasUnanswered) {
      //     firstIncompleteIndex = i;
      //     break;
      //   } else {
      //     firstIncompleteIndex = i + 1;
      //   }
      // }

      this.currentCategoryIndex = Math.min(firstIncompleteIndex, this.answeredList.length - 1);
      this.currentCategory = this.answeredList[this.currentCategoryIndex];

      // 💡 Only show Evaluate Summary if all questions are truly answered
      const allAnswered = this.answeredList.every(cat =>
        cat.document.every((q: any) => q.selectedOptions && q.selectedOptions.length)
      );

      if (allAnswered) {
        const backupDoc = this.answeredListBackup[this.currentCategoryIndex]?.document || [];
        const selectedKeys = this.answers[this.currentCategory._id];
        this.currentCategory.document = backupDoc.filter((q: any) =>
          selectedKeys?.[q._id]?.length
        );

        // this.getEvaluateSummary();
      }




      // console.log("res", res.result)

      // if (res && res.status == 1) {

      //   this.allAnswers = res.result.answered
      // }


      // // console.log("answered data", this.allAnswers)
      // // setTimeout(() => {
      // this.applySelections();
      this.cdr.detectChanges();
      // }, 0);
      // this.applySelections()


    })


  }


  applySelections() {
    this.allAnswers.forEach(category => {
      category.document.forEach((subquest: any) => {
        if (Array.isArray(subquest.selectedOptions)) {
          subquest.options.forEach((option: any) => {
            const isSelected = subquest.selectedOptions.find((sel: any) => sel.key === option.key);

            // console.log("isSelected", isSelected)

            if (isSelected) {
              if (subquest.selectionType === 'Single') {
                subquest.selected = option.name;
              } else if (subquest.selectionType === 'Multiple') {

                option.selected = true;
              }
            }
          });
        }
      });
    });
  }
  // onTabChange(tab: any) {
  //   console.log("selectedCategory", tab)

  // }
  // applySelectionsForCategory(category: any) {
  //   category.document.forEach((subquest: any) => {
  //     if (Array.isArray(subquest.selectedOptions)) {
  //       subquest.options.forEach((option: any) => {
  //         const isSelected = subquest.selectedOptions.some(
  //           (sel: any) => sel.key === option.name
  //         );

  //         if (subquest.selectionType === 'Single' && isSelected) {
  //           subquest.selected = option.name;
  //         }

  //         if (subquest.selectionType === 'Multiple') {
  //           option.selected = isSelected;
  //         }
  //       });
  //     }
  //   });
  // }


  nextTab() {
    if (this.activeTabIndex < this.allAnswers.length - 1) {
      this.activeTabIndex++;
    }
  }

  prevTab() {
    if (this.activeTabIndex > 0) {
      this.activeTabIndex--;
    }
  }

  // finishForm() {
  //   // Perform validation or submission
  //   // finishForm() {
  //   const formatted: any = {};
  //   let totalScore = 0; // to accumulate total score

  //   this.allAnswers.forEach((category: any) => {
  //     const categoryId = category._id;
  //     formatted[categoryId] = {};

  //     category.document.forEach((subquest: any) => {
  //       const questionId = subquest._id;
  //       let selectedValues: any;

  //       if (subquest.selectionType === 'Multiple') {
  //         const selectedOptions = subquest.options.filter((opt: any) => opt.selected);
  //         selectedValues = selectedOptions.map((opt: any) => opt.key);

  //         // Add score for each selected option
  //         selectedOptions.forEach((opt: any) => {
  //           totalScore += opt.score || 0;
  //         });

  //       } else {
  //         console.log(subquest.options);
  //         selectedValues = subquest.selected
  //           ? [(subquest.selected).toLowerCase().replace(/ /g, '_')]
  //           : [];

  //         // Match selected option to calculate score
  //         const matched = subquest.options.find((opt: any) => {
  //           return (
  //             opt.name?.toLowerCase().replace(/ /g, '_') === selectedValues[0]
  //           );
  //         });

  //         if (matched) {
  //           totalScore += matched.score || 0;
  //         }
  //       }

  //       // Only add if there's any selected value
  //       if (selectedValues.length > 0) {
  //         formatted[categoryId][questionId] = selectedValues;
  //       }
  //     });
  //   });

  //   console.log('Total Score:', totalScore);

  //   // let totalScore;

  //   // formatted;

  //   let requoteAnswers = {
  //     userId: this.orderDetails.userId,
  //     answerId: this.orderDetails.answeredId,
  //     answered: formatted,
  //     totalValueToReduce: totalScore ? totalScore : this.orderDetails.totalValueToReduce,
  //     gadgetSlug: this.orderDetails.gadgetSlug,
  //     variantSlug: this.orderDetails.variantSlug,
  //     isAllQuestionAnwered: true
  //   }

  //   console.log('Formatted Result:', requoteAnswers);

  //   this.apiService.CommonApi(Apiconfig.updateAnswers.method, Apiconfig.updateAnswers.url, requoteAnswers).subscribe(res => {



  //     if (res && res.status == 1) {
  //       this.notificationService.showColoredNotification(
  //         'Requote Completed Successfully Successfully',
  //         'top-end',
  //         5000,
  //         true,
  //         'success'
  //       );
  //       this.activeTabIndex = 0
  //       //   this.orderDetails.evaluatedValue = res.result.evaluatedValue
  //     }
  //     // this.allAnswers = res.result.answered

  //     // // console.log("answered data", this.allAnswers)
  //     // // setTimeout(() => {
  //     // this.applySelections();
  //     // this.cdr.detectChanges();
  //     // }, 0);
  //     // this.applySelections()


  //   })

  // }

  showCompleteOrder() {

    this.isShowCompleteOrder = !this.isShowCompleteOrder
  }


  triggerFileInput(refName: string) {
    const fileInputMap: any = {
      idFront: this.idFrontInput,
      idBack: this.idBackInput,
      idFrontOptional: this.idFrontOptionalInput,
      idBackOptional: this.idBackOptionalInput,
      bill: this.billInput,
      top: this.topInput,
      bottom: this.bottomInput,
      front: this.frontInput,
      back: this.backInput,
      right: this.rightInput,
      left: this.leftInput,
      // device2: this.device2Input
    };
    fileInputMap[refName]?.nativeElement.click();
  }

  onFileSelected(event: Event, key: string) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.fileData[key] = input.files[0];
      this.fileNames[key] = input.files[0].name;
    }
  }


  onImageSelected(event: Event, key: string) {
    const input = event.target as HTMLInputElement;

    if (input.files && input.files[0]) {
      const file = input.files[0];

      if (file.size > 2 * 1024 * 1024) {
        alert('Image is too large. Please select a smaller image (under 2MB).');
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        this.previewUrls[key] = reader.result as string;
        this.fileData[key] = file;
        this.cdr.markForCheck(); // Ensure change detection
      };
      reader.readAsDataURL(file);
    }
  }

  // imageCropped(event: ImageCroppedEvent) {
  //   console.log(event, 'eventttttt');
  //   console.log(event.base64, 'event.base64event.base64');


  //   this.croppedImage = event.base64 || null;
  //   // Convert base64 to File
  //   if (this.croppedImage) {
  //     fetch(this.croppedImage)
  //       .then(res => res.blob())
  //       .then(blob => {
  //         this.selectedImage = new File([blob], 'cropped-image.jpg', { type: 'image/jpeg' });
  //       });
  //   }
  // }

  // imageLoaded() {
  //   // Image loaded successfully
  // }

  // cropperReady() {
  //   // Cropper is ready
  // }

  // loadImageFailed() {
  //   // this.notification.showColoredNotification(
  //   //   'Failed to load image',
  //   //   'top-end',
  //   //   5000,
  //   //   true,
  //   //   'danger'
  //   // );
  // }
  // saveCroppedImage() {
  //   console.log(this.croppedImage, 'kkkkkkkkkkkkkk');

  //   if (this.croppedImage) {
  //     this.imagePreview = this.croppedImage;
  //     this.showCropper = false;
  //     this.cdr.markForCheck();
  //   }
  // }

  cancelCrop() {
    this.showCropper = false;
    this.imageToCrop = undefined;
    this.croppedImage = null;
    this.selectedImage = null;
    this.cdr.markForCheck();
  }
  calculatePaidAmount() {

    this.adjustment = this.sellingPrice - this.orderDetails.evaluatedValue
  }

  completeOrder() {
    // let data = {
    //   _id: this._id,

    //   // signature,
    //   customerDetails: {
    //     idProofFront: this.fileData,
    //     idProofBack: this.fileData,
    //     idProofFrontOptional: this.fileData,
    //     idProofBackOptional: this.fileData,
    //     bill: this.fileData,
    //   },
    //   //  this.fileData,
    //   //  {


    //   // },
    //   // deviceDetails: {
    //   //   device1: this.device1Input,
    //   //   device2: this.device2Input
    //   // },

    //   IMEI_Number: this.imeiNumber,
    //   paidAmount: this.sellingPrice,
    //   adjustment: this.adjustment
    // }


    if (!this.fileData['idFront']) {

      this.notificationService.showColoredNotification(
        'Id Front Required',
        'top-end',
        5000,
        true,
        'error'
      );
      return

    }
    if (!this.fileData['idBack']) {

      this.notificationService.showColoredNotification(
        'Id Back Required',
        'top-end',
        5000,
        true,
        'error'
      );
      return

    }
    if (!this.fileData['top']) {

      this.notificationService.showColoredNotification(
        'Top Device Detail is required',
        'top-end',
        5000,
        true,
        'error'
      );
      return

    }
    if (!this.fileData['bottom']) {

      this.notificationService.showColoredNotification(
        'Bottom Device Detail is required',
        'top-end',
        5000,
        true,
        'error'
      );
      return

    }
    if (!this.fileData['right']) {

      this.notificationService.showColoredNotification(
        'Right Device Detail is required',
        'top-end',
        5000,
        true,
        'error'
      );
      return

    }
    if (!this.fileData['left']) {

      this.notificationService.showColoredNotification(
        'Left Device Detail is required',
        'top-end',
        5000,
        true,
        'error'
      );
      return

    }
    if (!this.fileData['front']) {

      this.notificationService.showColoredNotification(
        'Front Device Detail is required',
        'top-end',
        5000,
        true,
        'error'
      );
      return

    }
    if (!this.fileData['back']) {

      this.notificationService.showColoredNotification(
        'Back Device Detail is required',
        'top-end',
        5000,
        true,
        'error'
      );
      return

    }


    let formData = new FormData()
    // console.log("data found in", data)

    formData.append('_id', this._id)
    formData.append('idFront', this.fileData['idFront'] as any)
    formData.append('idBack', this.fileData['idBack'] as any)
    formData.append('idFrontOptional', this.fileData['idFrontOptional'] as any)
    formData.append('idBackOptional', this.fileData['idBackOptional'] as any)
    formData.append('bill', this.fileData['bill'] as any)
    formData.append('top', this.fileData['top'] as any)
    formData.append('bottom', this.fileData['bottom'] as any)
    formData.append('right', this.fileData['right'] as any)
    formData.append('left', this.fileData['left'] as any)
    formData.append('front', this.fileData['front'] as any)
    formData.append('back', this.fileData['back'] as any)
    formData.append('adjustment', this.adjustment as any)
    formData.append('sellingPrice', this.sellingPrice as any)
    formData.append('IMEI_Number[first]', this.imeiNumber as any)
    formData.append('IMEI_Number[second]', this.imeiNumber2 as any)





    this.apiService.CommonApi(Apiconfig.completePickUp.method, Apiconfig.completePickUp.url, formData).subscribe(res => {

      if (res && res.status == 1) {
        this.notificationService.showColoredNotification(
          'Order Completed successfully',
          'top-end',
          5000,
          true,
          'sucess'
        );
        this.router.navigate(['app/orders/order-list/completed'])
      }


    })


  }

  submitCategoryAnswers() {
    const completed = this.currentCategoryIndex + 1;
    const isLast = completed === this.answeredList.length;
    const payloadAnswered: any = {};

    // for (const categoryId in this.originalDocuments) {
    //   const category = this.originalDocuments[categoryId];
    //   payloadAnswered[categoryId] = {};

    //   for (const question of category) {
    //     const qId = question._id;
    //     const selectedKeys = this.answers?.[categoryId]?.[qId] || [];

    //     const categoryTitle = this.answeredList.find(c => c._id === categoryId)?.questionCategoryTitle?.trim().toLowerCase() || '';

    //     payloadAnswered[categoryId][qId] = selectedKeys;

    //     // if (categoryTitle === 'accessories') {
    //     //   // Send unselected options for accessories
    //     //   if (selectedKeys.length === 0) {
    //     //     payloadAnswered[categoryId][qId] = [];
    //     //   } else {
    //     //     const unselectedKeys = question.options
    //     //       .filter((opt: any) => !selectedKeys.includes(opt.key))
    //     //       .map((opt: any) => opt.key);
    //     //     payloadAnswered[categoryId][qId] = unselectedKeys;
    //     //   }
    //     // } else {
    //     //   payloadAnswered[categoryId][qId] = selectedKeys;
    //     // }
    //   }
    // }


    for (const categoryId in this.originalDocuments) {
      const category = this.originalDocuments[categoryId];
      const categoryTitle = this.answeredList.find(c => c._id === categoryId)?.questionCategoryTitle?.toLowerCase() || '';

      // ✅ Skip saving warranty answers if device is damaged
      if (categoryTitle === 'warranty' && this.shouldShowWarrantyWarning()) {
        continue;
      }

      payloadAnswered[categoryId] = {};

      for (const question of category) {
        const qId = question._id;
        const selectedKeys = this.answers?.[categoryId]?.[qId] || [];
        payloadAnswered[categoryId][qId] = selectedKeys;
      }
    }

    const payload = {
      // userId: this.user?._id,
      // tempUserKey: this.tempUser?._id,
      answerId: this.answerId,
      answered: payloadAnswered,
      completedQuestionCategories: completed,
      gadgetSlug: this.gadgetSlug,
      variantSlug: this.variantSlug,
      isAllQuestionAnwered: isLast,
      totalValueToReduce: this.calculateValueReduction()
    };




    this.apiService.CommonApi(Apiconfig.updateAnswers.method, Apiconfig.updateAnswers.url, payload)
      .subscribe((res) => {
        // this.getEvaluateSummary();
        console.log("isLast,isLast", isLast, res.evaluatedValue)
        if (isLast) {

          if (res.evaluatedValue || res.evaluatedValue === 0) {
            this.orderDetails.evaluatedValue = res.evaluatedValue
            this.showRequiote = false
            this.notificationService.showColoredNotification(
              'Requote completed successfully',
              'top-end',
              5000,
              true,
              'success'
            );
          }
          this.getOrderDetails()
          // console.log("evaluatedValue",)
          // this.router.navigate(['/brands/evaluation'], { queryParams: { answerId: this.answerId } });
        } else {
          this.currentCategoryIndex++;
          this.currentCategory = this.answeredList[this.currentCategoryIndex];
          this.scrollToTop();
        }
      });
  }


  scrollToTop(): void {
    this.viewportScroller.scrollToPosition([0, 0]);
  }

  isOptionSelected(category: any, question: any, optionKey: string): boolean {
    const categoryTitle = category.questionCategoryTitle?.trim().toLowerCase() || '';
    const categoryId = category._id;
    const questionId = question._id;
    const selectedKeys = this.answers?.[categoryId]?.[questionId] || [];

    if (categoryTitle === 'accessories') {
      if (!selectedKeys || selectedKeys.length === 0) return false;

      const totalOptions = question.options.map((opt: any) => opt.key);
      const allSelected = totalOptions.every((key: any) => selectedKeys.includes(key));

      if (allSelected) {
        return true; // ✅ Visually show all as selected
      }

      // Normal logic — selected = selected
      return selectedKeys.includes(optionKey);
    }

    // ✅ For other categories
    return selectedKeys.includes(optionKey);
  }




  getEvaluateSummary() {
    this.apiService.CommonApi(
      Apiconfig.getEvalutionSummary.method,
      Apiconfig.getEvalutionSummary.url,
      { answerId: this.answerId }
      // { answerId: "6825c06f9f1a689bd02b4a1c" }
    ).subscribe((res: any) => {
      this.evaluationSummary = res?.summary || [];
    });
  }


  // shouldShowWarrantyWarning(): boolean {
  //   const damageKeys = [
  //     'touchglass_broken',
  //     'back_panel_broken',
  //     'center_panel_broken_or_cracked_or_bend',
  //     'screen_cracked_or_glass_broken',
  //     'display_broken',
  //     'body_broken',
  //   ];

  //   let isDamaged = false;

  //   // 🔍 Check if "Screen" has any damaged options selected
  //   const screenCategory = this.answeredList.find(cat =>
  //     cat.questionCategoryTitle?.toLowerCase() === 'screen'
  //   );

  //   if (screenCategory) {
  //     const screenCatId = screenCategory._id;
  //     for (const question of screenCategory.document || []) {
  //       const selected = this.answers?.[screenCatId]?.[question._id] || [];
  //       if (selected.some((key: any) => damageKeys.includes(key))) {
  //         isDamaged = true;
  //         break;
  //       }
  //     }
  //   }

  //   // 🔍 Check if "Screening Question" has warranty slug answered with "no"
  //   const screeningCategory = this.answeredList.find(cat =>
  //     cat.questionCategoryTitle?.toLowerCase() === 'screening question'
  //   );

  //   let hasValidNoAnswer = false;

  //   if (screeningCategory) {
  //     const screeningCatId = screeningCategory._id;

  //     for (const question of screeningCategory.document || []) {
  //       // if (question.slug === 'is_your_phone__have_a_valid_warranty__ios_amoled') {
  //       //   const selected = this.answers?.[screeningCatId]?.[question._id] || [];
  //       //   if (selected.includes('no')) {
  //       if (!this.shouldHideQuestion(screeningCategory._id, question)) {

  //         hasValidNoAnswer = true;
  //       }
  //       // }
  //     }
  //   }

  //   // ✅ Show message only if damaged AND not already marked "no" in screening
  //   return isDamaged && !hasValidNoAnswer;
  // }
  shouldShowWarrantyWarning(): boolean {
    // const damageKeys = [
    //   'touchglass_broken',
    //   'back_panel_broken',
    //   'center_panel_broken_or_cracked_or_bend',
    //   'screen_cracked_or_glass_broken',
    //   'display_broken',
    //   'body_broken',
    // ];
    const damageKeys = [
      'touchglass_broken',
      'back_panel_broken',
      'center_panel_broken_or_cracked_or_bend',
      'screen_cracked_or_glass_broken',
      'display_broken',
      'body_broken',
    ];
    let isDamaged = false;

    // 🔍 Check if "Screen" has any damaged options selected
    const screenCategory = this.answeredList.find(cat =>
      cat.questionCategoryTitle?.toLowerCase() === 'screen'
    );

    if (screenCategory) {
      const screenCatId = screenCategory._id;
      for (const question of screenCategory.document || []) {
        const selected = this.answers?.[screenCatId]?.[question._id] || [];
        if (selected.some((key: any) => damageKeys.includes(key))) {
          isDamaged = true;
          break;
        }
      }
    }

    // 🔍 Check if "Screening Question" has warranty slug answered with "no"
    const screeningCategory = this.answeredList.find(cat =>
      cat.questionCategoryTitle?.toLowerCase() === 'screening question'
    );

    let hasValidNoAnswer = false;

    if (screeningCategory) {
      const screeningCatId = screeningCategory._id;

      for (const question of screeningCategory.document || []) {
        // if (question.slug === 'is_your_phone__have_a_valid_warranty__ios_amoled') {
        //   const selected = this.answers?.[screeningCatId]?.[question._id] || [];
        //   if (selected.includes('no')) {
        if (!this.shouldHideQuestion(screeningCategory._id, question)) {

          hasValidNoAnswer = true;
        }
        // }
      }
    }
    // console.log("check damage", isDamaged, hasValidNoAnswer)
    // ✅ Show message only if damaged AND not already marked "no" in screening
    return isDamaged && hasValidNoAnswer;
  }

  shouldHideQuestion(categoryId: string, question: any): boolean {
    if (!question.hasParentDependency) return false;  // No dependency → show question

    const parentSlugs: string[] = question.parentQuestionSlugs || [];
    const requiredParentOption: string = question.parentOption;

    for (const parentSlug of parentSlugs) {
      for (const category of this.answeredList) {
        for (const q of category.document) {
          if (q.slug === parentSlug) {
            const selectedKeys = this.answers?.[category._id]?.[q._id] || [];
            if (selectedKeys.includes(requiredParentOption)) {
              return true; // Found matching parent answer → hide this question
            }
          }
        }
      }
    }

    return false; // No match found → show question
  }

  isQuestionActive(index: number): boolean {
    if (!this.currentCategory) return false;

    const categoryId = this.currentCategory._id;
    const questions = this.currentCategory.document;

    // Build list of visible (non-hidden) questions
    const visibleQuestions = questions.filter((q: any) => !this.shouldHideQuestion(categoryId, q));

    if (!visibleQuestions.length) return false;

    const currentQuestion = questions[index];


    if (this.shouldHideQuestion(categoryId, currentQuestion)) return false;

    const selectedOptions = this.answers?.[categoryId]?.[currentQuestion._id];

    if (selectedOptions && selectedOptions.length > 0) return true;

    const isCompletedSelected = visibleQuestions.some((q: any) => {
      const selected = this.answers?.[categoryId]?.[q._id];
      const selectedOpt = q.options.find((o: any) => o.key === selected?.[0]);
      return selectedOpt?.isCompleted;
    });

    if (isCompletedSelected) {
      const selected = this.answers?.[categoryId]?.[currentQuestion._id];
      const selectedOpt = currentQuestion.options.find((o: any) => o.key === selected?.[0]);
      return selectedOpt?.isCompleted || false;
    }

    const firstUnansweredIndex = visibleQuestions.findIndex((q: any) => {
      const selected = this.answers?.[categoryId]?.[q._id];
      return !selected || selected.length === 0;
    });

    const indexToActivate = firstUnansweredIndex !== -1 ? firstUnansweredIndex : visibleQuestions.length - 1;

    return currentQuestion._id === visibleQuestions[indexToActivate]?._id;
  }

  selectOption(categoryId: string, questionId: string, optionKey: string, selectionType: string = 'Single') {
    if (!this.answers[categoryId]) this.answers[categoryId] = {};

    // Backup original document if not already saved
    if (!this.originalDocuments[categoryId]) {
      const fullCategory = this.answeredList.find(c => c._id === categoryId);
      this.originalDocuments[categoryId] = [...(fullCategory?.document || [])];
    }

    const question = this.originalDocuments[categoryId].find(q => q._id === questionId);
    const category = this.answeredList.find(c => c._id === categoryId);
    const categoryTitle = category?.questionCategoryTitle?.trim().toLowerCase() || '';

    // ✅ Handle Accessories logic separately
    if (categoryTitle === 'accessories') {
      const totalOptions = question.options.map((opt: any) => opt.key);

      // Initialize answer if not present
      const currentSelected = this.answers[categoryId][questionId] || [];

      if (!currentSelected.length) {
        // On first click, assume everything selected and then remove the clicked one
        this.answers[categoryId][questionId] = [optionKey];

        // this.answers[categoryId][questionId] = totalOptions.filter((k: any) => k !== optionKey);
      } else {
        // Toggle like before: if included, remove; else, add
        if (currentSelected.includes(optionKey)) {
          this.answers[categoryId][questionId] = currentSelected.filter((k: any) => k !== optionKey);
        } else {
          this.answers[categoryId][questionId] = [...currentSelected, optionKey];
        }
      }
    }
    // ✅ Normal flow for Single/Multiple questions
    else if (selectionType === 'Multiple') {
      const selected = this.answers[categoryId][questionId] || [];
      if (selected.includes(optionKey)) {
        this.answers[categoryId][questionId] = selected.filter((k: any) => k !== optionKey);
      } else {
        this.answers[categoryId][questionId] = [...selected, optionKey];
      }
    } else {
      this.answers[categoryId][questionId] = [optionKey];
    }

    const selectedOption = question?.options.find((opt: any) => opt.key === optionKey);
    const isFirstCategory = this.currentCategoryIndex === 0;
    const isFirstQuestion = this.originalDocuments[categoryId][0]?._id === questionId;

    if (selectedOption?.isCompleted) {
      if (isFirstCategory && isFirstQuestion) {
        this.currentCategory.document = [question];
        this.currentCategoryIndex = 0;
        this.answeredList = [this.currentCategory];
        this.clearFutureAnswers(0, 0);
        this.evaluationSummary = [];
      } else {
        const doc = this.originalDocuments[categoryId];
        const currentIndex = doc.findIndex(q => q._id === questionId);
        this.currentCategory.document = doc.slice(0, currentIndex + 1);
        this.clearFutureAnswers(this.currentCategoryIndex, currentIndex);
      }
    } else {
      this.currentCategory.document = [...this.originalDocuments[categoryId]];

      if (this.answeredList.length < this.answeredListBackup.length) {
        this.answeredList = JSON.parse(JSON.stringify(this.answeredListBackup));
      }
    }
  }

  isCurrentCategoryComplete(): boolean {
    if (!this.currentCategory) return false;

    const categoryId = this.currentCategory._id;
    const categoryTitle = this.currentCategory.questionCategoryTitle?.toLowerCase() || '';

    // ✅ Optional categories: skip validation
    if (categoryTitle === 'functional' || categoryTitle === 'accessories') {
      return true;
    }

    // ✅ Skip warranty validation if warning is active
    if (categoryTitle === 'warranty' && this.shouldShowWarrantyWarning()) {
      return true;
    }

    const questions = this.currentCategory.document || [];

    for (const q of questions) {
      if (this.shouldHideQuestion(categoryId, q)) continue;

      const selected = this.answers?.[categoryId]?.[q._id];

      if (!selected || selected.length === 0) {
        return false;
      }

      const selectedOption = q.options.find((opt: any) => opt.key === selected[0]);
      if (selectedOption?.isCompleted) {
        return true;  // Early completion based on a flag
      }
    }

    return true; // All visible questions answered
  }
  goBack(): void {
    if (this.currentCategoryIndex > 0) {
      this.currentCategoryIndex--;
      const prev = this.answeredList[this.currentCategoryIndex];
      this.currentCategory = {
        ...prev,
        document: [...(this.originalDocuments?.[prev._id] || prev.document)]
      };

      // this.clearFutureAnswers(this.currentCategoryIndex, -1);
      this.scrollToTop()
    }
  }

  calculateValueReduction(): number {
    let total = 0;
    let skipConfiguration = false;
    let warrantyMaxScore = 0;
    let hasAddedWarrantyBonus = false;

    // Step 1: Precompute the max score from screening category (for warranty bonus)
    const screeningCategory = this.answeredList.find(cat =>
      cat.questionCategoryTitle?.toLowerCase() === 'screening question'
    );

    if (screeningCategory) {
      for (const question of screeningCategory.document || []) {
        if (question.slug.includes('warranty')) { // only focus on warranty-type questions
          for (const opt of question.options) {
            if (opt.score > warrantyMaxScore) {
              warrantyMaxScore = opt.score;
            }
          }
        }
      }
    }

    // Step 2: Loop through all answered categories
    for (const category of this.answeredList) {
      const categoryId = category._id;
      const categoryTitle = category.questionCategoryTitle?.toLowerCase() || '';

      // 💡 Skip configuration category if valid warranty exists
      if ((this.gadgetSlug === 'laptop' || this.gadgetSlug === 'desktop') && categoryTitle === 'screening question') {
        for (const question of category.document) {
          const slug = question.slug;
          if (
            slug === 'is_your_desktop_have_a_valid_warranty' ||
            slug === 'is_your_laptop_have_a_valid_warrenty'
          ) {
            const selectedKeys = this.answers?.[categoryId]?.[question._id] ?? [];
            if (selectedKeys.includes('yes')) {
              skipConfiguration = true;
            }
          }
        }
      }

      if (skipConfiguration && categoryTitle === 'configuration') {
        continue;
      }

      // 💥 Warranty bonus logic — add bonus but DON'T skip original processing
      if (this.shouldAddWarrantyBonusForCalculation()) {
        if (!hasAddedWarrantyBonus && warrantyMaxScore > 0) {
          total += warrantyMaxScore;
          hasAddedWarrantyBonus = true;
        }
      }

      // 🚪 Process all questions in the category
      for (const question of category.document) {
        const selectedKeys = this.answers?.[categoryId]?.[question._id] ?? [];

        if (
          categoryTitle === 'accessories' &&
          !(this.gadgetSlug === 'gaming_console' && question.slug === 'games_cds_possesed')
        ) {
          // ➖ Add scores for unselected accessory options
          const unselectedKeys = question.options
            .filter((opt: any) => !selectedKeys.includes(opt.key))
            .map((opt: any) => opt.key);

          for (const key of unselectedKeys) {
            const matchedOpt = question.options.find((opt: any) => opt.key === key);
            if (matchedOpt?.score) {
              total += matchedOpt.score;
            }
          }
        } else {
          // ✅ Add scores for selected options
          for (const key of selectedKeys) {
            const matchedOpt = question.options.find((opt: any) => opt.key === key);

            // 🛑 Skip if this is the warranty option and we already used it as a bonus
            if (
              hasAddedWarrantyBonus &&
              screeningCategory &&
              category._id === screeningCategory._id &&
              matchedOpt?.score === warrantyMaxScore
            ) {
              continue;
            }

            if (matchedOpt?.score) {
              total += matchedOpt.score;
            }
          }

        }
      }
    }

    return total;
  }
  shouldAddWarrantyBonusForCalculation(): boolean {
    const damageKeys = [
      'touchglass_broken',
      'back_panel_broken',
      'center_panel_broken_or_cracked_or_bend',
      'screen_cracked_or_glass_broken',
      'display_broken',
      'body_broken',
    ];

    let isDamaged = false;

    // 🔍 Check if "Screen" has any damaged options selected
    const screenCategory = this.answeredList.find(cat =>
      cat.questionCategoryTitle?.toLowerCase() === 'screen'
    );

    if (screenCategory) {
      const screenCatId = screenCategory._id;
      for (const question of screenCategory.document || []) {
        const selected = this.answers?.[screenCatId]?.[question._id] || [];
        if (selected.some((key: any) => damageKeys.includes(key))) {
          isDamaged = true;
          break;
        }
      }
    }

    // 🔍 Check if "Screening Question" has warranty slug answered with "no"
    const screeningCategory = this.answeredList.find(cat =>
      cat.questionCategoryTitle?.toLowerCase() === 'screening question'
    );

    let hasValidNoAnswer = false;

    if (screeningCategory) {
      const screeningCatId = screeningCategory._id;

      for (const question of screeningCategory.document || []) {
        if (question.slug === 'is_your_phone__have_a_valid_warranty__ios_amoled') {
          const selected = this.answers?.[screeningCatId]?.[question._id] || [];
          if (selected.includes('no')) {
            hasValidNoAnswer = true;
          }
        }
      }
    }

    // ✅ Show message only if damaged AND not already marked "no" in screening
    return isDamaged;
  }

  clearFutureAnswers(categoryIndex: number, questionIndex: number) {
    for (let i = categoryIndex; i < this.answeredList.length; i++) {
      const category = this.answeredList[i];
      const categoryId = category._id;
      const questions = this.originalDocuments[categoryId];

      if (!questions || !questions.length) continue;

      // Initialize if missing
      if (!this.answers[categoryId]) this.answers[categoryId] = {};

      for (let j = 0; j < questions.length; j++) {
        // Skip all questions up to the one we are editing
        if (i === categoryIndex && j <= questionIndex) continue;

        const qId = questions[j]._id;

        // ✅ Explicitly set as empty array (not delete)
        this.answers[categoryId][qId] = [];
      }
    }

  }

  openModal(template: TemplateRef<any>, imageUrl: any) {


    this.selectedEnlargedImage = imageUrl;

    this.modalRef = this.modalService.show(template, {
      class: 'modal-dialog-centered modal-lg proof_images',
      backdrop: 'static'
    });
  }
  closeModal() {
    this.modalRef?.hide();
  }
}
