import { ChangeDetectorRef, Component } from '@angular/core';
import { CommonModule, ViewportScroller } from '@angular/common';
import { environment } from 'src/environments/environment';
import { ApiService } from 'src/app/service/api.service';
import { Apiconfig } from 'src/helpers/api-config';
import { NotificationService } from 'src/app/service/notification.service';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CdkAccordion, CdkAccordionItem } from '@angular/cdk/accordion';

import { ReactiveFormsModule } from '@angular/forms';
@Component({
  selector: 'app-place-order',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, CdkAccordion, CdkAccordionItem],
  templateUrl: './place-order.component.html',
  styleUrl: './place-order.component.scss'
})
export class PlaceOrderComponent {
  s3Url: any = environment.s3url
  addressForm!: FormGroup;

  activeTabIndex = 0;
  allAnswers: any[] = []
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
  evaluationSummary: any[] = [];
  orderDetails: any = {}
  _id: any   // order id
  userId!: any;
  isAllQuestionAnswered: Boolean = false
  // coupon!:any
  coupon: string = '';
  promoCode: string = '';
  // s3url: string = environment.s3url;
  promoApplied: boolean = false;
  varientData: any;

  isBooking: boolean = false;
  variantImage: string = '';
  finalPrice: number = 0
  evaluatedValue: number = 0
  discount: number = 0
  isPromoApplied: boolean = false
  addressList: any[] = [];
  pickupSlots: string[] = [
    '10:00 AM to 1:00 PM',
    '1:00 PM to 7:00 PM',
  ];
  selectedDate: string = '';
  selectedSlot: string = '';
  pickupDates: any[] = [];
  selectedAddressId: string = '';
  selectedAddress: any = null;
  accordionStep = {
    step1: true,
    step2: true,
    step3: false
  };
  // evaluationSummary: any[] = [];
  showSummaryModal: boolean = false;
  variantName: any;
  seriesModelName: any;
  answerData: any;
  couponName: any;
  constructor(
    private viewportScroller: ViewportScroller,
    private apiService: ApiService,
    private notificationService: NotificationService,
    private cdr: ChangeDetectorRef,
    private routes: ActivatedRoute,
    private router: Router,
    private fb: FormBuilder
  ) {
    this.routes.paramMap.subscribe((res: any) => {
      this._id = res.params.id
    })

    this.addressForm = this.fb.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      pincode: ['', [Validators.required, Validators.pattern(/^[0-9]{6}$/)]],
      locality: ['', Validators.required],
      street: ['', Validators.required],
      city: ['', Validators.required],
      state: ['', Validators.required],
      mobile: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]]
    });
  }

  get f() {
    return this.addressForm.controls;
  }


  ngOnInit(): void {

    this.getOrderDetails()
    this.generatePickupDates();
  }
  generatePickupDates(): void {
    const today = new Date();
    this.pickupDates = Array.from({ length: 7 }, (_, i) => {
      const date = new Date(today);
      date.setDate(today.getDate() + i + 1);
      return date; // Return date as a Date object for better formatting
    });
  }
  getOrderDetails() {

    this.apiService.CommonApi(Apiconfig.cartDeatial.method, Apiconfig.cartDeatial.url, { _id: this._id }).subscribe(res => {


      if (res && res.status == 1) {


        this.orderDetails = res.result
        this.gadgetSlug = this.orderDetails.model.gadgetData.slug
        this.variantSlug = this.orderDetails.variant.variantSlug
        this.seriesModelName = this.orderDetails.model.modelName
        this.variantName = this.orderDetails.variant.name
        this.userId = this.orderDetails.userId
        this.variantImage = this.s3Url + 'cashipe-2k25/' + this.orderDetails.model.modelImage

        // console.log(" this.orderDetails.model.seriesModelName", this.orderDetails.model.modelName)
        // if (this.orderDetails.hasRiderAssigned) {
        //   this.selectedRider = this.orderDetails.riderId
        // }


        // this.getRiders(this.orderDetails.pickUpAddress.pincode)
        this.getAnswers(this.gadgetSlug, this.variantSlug, this.userId)
      } else {

      }

    })
  }


  getAnswers(gadgetSlug: any, variantSlug: any, userId: any,) {

    this.apiService.CommonApi(Apiconfig.siteansweredList.method, Apiconfig.siteansweredList.url, { gadgetSlug, variantSlug, userId }).subscribe(res => {


      // console.log("answercheck", res.result)

      this.answerData = res.result


      this.answerId = res.result._id;
      this.isAllQuestionAnswered = res.result.isAllQuestionAnwered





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

      if (this.isAllQuestionAnswered) {
        this.checkExactPrice()
      }
      this.cdr.detectChanges();
      // }, 0);
      // this.applySelections()


    })


  }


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

  shouldShowWarrantyWarning(): boolean {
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

    // ✅ Show message only if damaged AND not already marked "no" in screening
    return isDamaged && !hasValidNoAnswer;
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
  scrollToTop(): void {
    this.viewportScroller.scrollToPosition([0, 0]);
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

      console.log("selectedKeys.includes(optionKey) accessories", selectedKeys.includes(optionKey))
      // Normal logic — selected = selected
      return selectedKeys.includes(optionKey);


    }
    console.log("selectedKeys.includes(optionKey) other", selectedKeys.includes(optionKey))

    // ✅ For other categories
    return selectedKeys.includes(optionKey);
  }

  submitCategoryAnswers() {
    const completed = this.currentCategoryIndex + 1;
    const isLast = completed === this.answeredList.length;
    const payloadAnswered: any = {};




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
            // this.orderDetails.evaluatedValue = res.evaluatedValue
            // this.showRequiote = false
            this.evaluatedValue = res.evaluatedValue
            // this.currentCategoryIndex = 0
            // this.currentCategory = 1
            this.notificationService.showColoredNotification(
              'Order completed successfully',
              'top-end',
              5000,
              true,
              'success'
            );
          }

          this.isAllQuestionAnswered = true
          // console.log("evaluatedValue",)
          // this.router.navigate(['/brands/evaluation'], { queryParams: { answerId: this.answerId } });
        } else {
          this.currentCategoryIndex++;
          this.currentCategory = this.answeredList[this.currentCategoryIndex];
          this.scrollToTop();
        }
      });
  }

  applyPromo() {
    const code = this.coupon?.trim(); // Remove leading/trailing spaces

    if (!code) {
      // this.notificationService.error('Enter the coupon code', 'Error');
      return; // Prevent further execution
    }
    this.promoCode = code
    const data = { code };

    this.apiService.CommonApi(Apiconfig.appalyCoupon.method, Apiconfig.appalyCoupon.url, data)
      .subscribe((res: any) => {
        if (!res.result) {
          // this.notificationService.showNotification(res.message || 'Invalid coupon', 'Error');
          return;
        }

        // console.log("coupon value", res.result)

        this.discount = res.result.amount
        this.couponName = res.result.name
        // this.notification.showNotification('Coupon applied successfully', 'Success');
        // this.discount = res.result.amount || 0;
        // this.finalPrice = this.evaluatedValue + this.discount;
        this.promoApplied = true;
        // localStorage.setItem('evaluationCoupon', JSON.stringify({
        //   coupon: this.coupon,
        //   promoApplied: true,
        //   // discount: this.discount,
        //   // finalPrice: this.finalPrice
        // }));
      });
  }


  removePromo() {
    this.promoApplied = false;
    this.discount = 0;
    this.couponName = ''
    // this.finalPrice = this.evaluatedValue;
    this.coupon = '';
  }


  onSubmit() {
    if (this.addressForm.valid) {
      console.log("Form Data: ", this.addressForm.value);
      alert("Address Added Successfully!");
      this.addressForm.reset();
    } else {
      this.addressForm.markAllAsTouched(); // show all errors
    }
  }
  // getEvaluateSummary() {
  //   this.apiService.CommonApi(
  //     Apiconfig.getEvalutionSummary.method,
  //     Apiconfig.getEvalutionSummary.url,
  //     { answerId: this.answerId }
  //     // { answerId: "6825c06f9f1a689bd02b4a1c" }
  //   ).subscribe((res: any) => {
  //     this.evaluationSummary = res?.summary || [];
  //   });
  // }

  bookOrder() {

    // console.log("this.addressform", this.addressForm.value)
    if (this.isBooking) return; // prevent multiple clicks
    this.isBooking = true;

    // if (!this.selectedAddress) {
    //   // this.notification.error("Please add address to continue");
    //   this.isBooking = false; // reset on validation fail
    //   return;
    // }

    if (!this.addressForm.valid) {
      this.addressForm.markAllAsTouched();
      this.isBooking = false
      console.log("addressform is not valid")
      return
    }

    const data = {
      userId: this.userId,
      seriesId: '',
      variant: this.orderDetails.variant,
      pickUpAddress: {
        city: this.addressForm.value.city,
        firstName: this.addressForm.value.firstName,
        lastName: this.addressForm.value.lastName,
        locality: this.addressForm.value.locality,
        mobNumber: {
          code: '+91',
          number: this.addressForm.value.mobile
        },
        pincode: this.addressForm.value.pincode,
        state: this.addressForm.value.state,
        addressArea: this.addressForm.value.street,
      },
      pickUpDate: this.selectedDate,
      pickUpSlot: this.selectedSlot,
      answeredId: this.answerId,
      evaluatedValue: this.evaluatedValue + this.discount,
      isCouponApplied: this.isPromoApplied,
      couponName: this.couponName,
      couponCode: this.promoCode,
      couponAmount: this.discount
    };










    this.apiService.CommonApi(Apiconfig.bookOrder.method, Apiconfig.bookOrder.url, data)
      .subscribe({
        next: (res: any) => {
          if (res?.status == 1) {
            this.router.navigate(['app/orders/order-list/open-orders'])
            // this.router.navigateByUrl('/success', { state: { bookingData: res.result } });

            // if (this.isBrowser) {
            //   localStorage.removeItem('evaluationCoupon');
            // }
          } else {
            // this.notification.error(res.message || "Something went wrong");
          }

          this.isBooking = false; // re-enable after API response
        },
        error: () => {
          // this.notification.error("Something went wrong");
          this.isBooking = false; // reset on error
        }
      });
  }
  selectPickupDate(date: string) {
    this.selectedDate = date;
    this.selectedSlot = ''; // Reset previous slot
  }
  selectSlot(slot: string) {
    this.selectedSlot = slot;
  }
  formatDate(date: Date): string {
    const options: Intl.DateTimeFormatOptions = {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    };
    return date.toLocaleDateString('en-GB', options);
  }


  checkExactPrice() {


    console.log("answerData", this.answerData)



    const payloadAnswered: any = {};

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
      completedQuestionCategories: this.answerData.completedQuestionCategories,
      gadgetSlug: this.gadgetSlug,
      variantSlug: this.variantSlug,
      isAllQuestionAnwered: true,
      totalValueToReduce: this.calculateValueReduction()
    };




    this.apiService.CommonApi(Apiconfig.updateAnswers.method, Apiconfig.updateAnswers.url, payload)
      .subscribe((res) => {


        if (res && res.status == 1) {

          this.evaluatedValue = res.evaluatedValue
        }
        // this.getEvaluateSummary();
        // console.log("isLast,isLast", isLast, res.evaluatedValue)
        // if (isLast) {

        // if (res.evaluatedValue || res.evaluatedValue === 0) {
        //   // this.orderDetails.evaluatedValue = res.evaluatedValue
        //   // this.showRequiote = false
        //   this.notificationService.showColoredNotification(
        //     'Requote completed successfully',
        //     'top-end',
        //     5000,
        //     true,
        //     'success'
        //   );
        // }

        // this.isAllQuestionAnswered = true
        // console.log("evaluatedValue",)
        // this.router.navigate(['/brands/evaluation'], { queryParams: { answerId: this.answerId } });
        // } else {
        //   this.currentCategoryIndex++;
        //   this.currentCategory = this.answeredList[this.currentCategoryIndex];
        //   this.scrollToTop();
        // }
      });
  }
}
