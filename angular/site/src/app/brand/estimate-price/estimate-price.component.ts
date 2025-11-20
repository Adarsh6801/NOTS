import { Component, OnInit } from '@angular/core';
import { CdkAccordionModule } from '@angular/cdk/accordion';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { Apiconfig } from '../../core/helpers/apiConfig';
import { UserService } from '../../core/services/user.service';
import { environment } from '../../../environments/environment';
import { CommonModule, ViewportScroller } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BreadcrumbService } from '../../core/services/breadcrumb.service';

@Component({
  selector: 'app-estimate-price',
  standalone: true,
  imports: [CdkAccordionModule, CommonModule, FormsModule],
  templateUrl: './estimate-price.component.html',
  styleUrl: './estimate-price.component.scss'
})
export class EstimatePriceComponent implements OnInit {
  modelSlug = '';
  variantSlug = '';
  gadgetSlug = '';
  s3url = environment.s3url;
  modelImage: string = ''
  user: any;
  answeredList: any[] = [];
  currentQuestionCategoryIndex = 0;
  currentCategory: any = null;
  currentAnswers: any = {}; // categoryId -> questionId -> answer[]
  currentCategoryIndex = 0;
  userId: string = '';
  answers: any = {};
  answerId = '';
  evaluationSummary: any[] = [];
  selectedVariant: any = null;
  originalDocuments: { [key: string]: any[] } = {};
  answeredListBackup: any[] = [];
  tempUser: any;
  lastVisibleIndex:number = -1;
  readonly damagedOptionKeys = [
    "touchglass_broken",
    "back_panel_broken",
    "center_panel_broken_or_cracked_or_bend",
    "screen_cracked_or_glass_broken",
    "display_broken",
    "body_broken",
  ];
  constructor(
    private router: Router,
    private activeRoute: ActivatedRoute,
    private apiService: ApiService,
    private userService: UserService,
    private viewportScroller: ViewportScroller,
    private breadcrumbService: BreadcrumbService
  ) { }

  ngOnInit(): void {
    // this.lastVisibleIndex = this.getLastVisibleQuestionIndex();
    this.addBreadCrums()

    this.userService.user$.subscribe(user => {
      this.user = user;

      this.userService.tempUser$.subscribe(tempUser => {
        this.tempUser = tempUser;

        if (this.user || this.tempUser) {
          this.activeRoute.queryParamMap.subscribe(query => {
            this.modelSlug = query.get('model') || '';
            this.variantSlug = query.get('variant') || '';
            this.gadgetSlug = query.get('gadget') || '';

            this.getAnswer();
            this.getVariant();
          });
        }
      });
    });
  }

  // getAnswer() {

  //   const payload = {
  //     gadgetSlug: this.gadgetSlug,
  //     variantSlug: this.variantSlug,
  //     userId: this.user?._id,
  //     tempUserKey: this.tempUser?._id,
  //     answeredId: ''
  //   };

  //   this.apiService.commonApi(Apiconfig.getAnsweredList.method, Apiconfig.getAnsweredList.url, payload)
  //     .subscribe((res: any) => {
  //       this.answerId = res.result._id;
  //       this.answeredList = res.result.answered || [];
  //       this.answeredListBackup = JSON.parse(JSON.stringify(this.answeredList));

  //       const isAllAnswered = res.result.isAllQuestionAnwered;

  //       this.answeredList.forEach(category => {
  //         const categoryId = category._id;
  //         if (!this.answers[categoryId]) this.answers[categoryId] = {};

  //         category.document.forEach((question: any) => {
  //           this.answers[categoryId][question._id] = (question.selectedOptions || []).map((o: any) => o.key);
  //         });
  //       });

  //       if (isAllAnswered) {
  //         this.currentCategoryIndex = this.answeredList.length - 1;
  //         this.currentCategory = this.answeredList[this.currentCategoryIndex];

  //         const backupDoc = this.answeredListBackup[this.currentCategoryIndex]?.document || [];
  //         const selectedKeys = this.answers[this.currentCategory._id];
  //         this.currentCategory.document = backupDoc.filter((q: any) =>
  //           selectedKeys?.[q._id]?.length
  //         );

  //         this.getEvaluateSummary();
  //       } else {
  //         this.currentCategoryIndex = res.result.completedQuestionCategories || 0;
  //         this.currentCategory = this.answeredList[this.currentCategoryIndex];
  //       }
  //     });
  // }

  getAnswer() {
    const payload = {
      gadgetSlug: this.gadgetSlug,
      variantSlug: this.variantSlug,
      userId: this.user?._id,
      tempUserKey: this.tempUser?._id,
      answeredId: ''
    };

    this.apiService.commonApi(Apiconfig.getAnsweredList.method, Apiconfig.getAnsweredList.url, payload)
      .subscribe((res: any) => {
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
        for (let i = 0; i < this.answeredList.length; i++) {
          const category = this.answeredList[i];
          const questions = category.document || [];

          const hasUnanswered = questions.some((q: any) => {
            return !q.selectedOptions || q.selectedOptions.length === 0;
          });

          if (hasUnanswered) {
            firstIncompleteIndex = i;
            break;
          } else {
            firstIncompleteIndex = i + 1;
          }
        }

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


        }
        this.getEvaluateSummary();
      });

  }




  buildAnswerPayload() {
    const formatted: any = {};
    const currentCatId = this.currentCategory._id;

    formatted[currentCatId] = {};
    for (const question of this.currentCategory.questions) {
      formatted[currentCatId][question._id] = question.selectedOptions || [];
    }

    return formatted;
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
      userId: this.user?._id,
      tempUserKey: this.tempUser?._id,
      answerId: this.answerId,
      answered: payloadAnswered,
      completedQuestionCategories: completed,
      gadgetSlug: this.gadgetSlug,
      variantSlug: this.variantSlug,
      isAllQuestionAnwered: isLast,
      totalValueToReduce: this.calculateValueReduction()
    };



    this.apiService.commonApi(Apiconfig.updateAnswer.method, Apiconfig.updateAnswer.url, payload)
      .subscribe(() => {
        this.getEvaluateSummary();

        if (isLast) {
          this.router.navigate(['/brands/evaluation'], { queryParams: { answerId: this.answerId } });
        } else {
          this.currentCategoryIndex++;
          this.currentCategory = this.answeredList[this.currentCategoryIndex];
          this.scrollToTop();
        }
      });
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
    this.apiService.commonApi(
      Apiconfig.getEvalutionSummary.method,
      Apiconfig.getEvalutionSummary.url,
      { answerId: this.answerId }
      // { answerId: "6825c06f9f1a689bd02b4a1c" }
    ).subscribe((res: any) => {
      this.evaluationSummary = res?.summary || [];
      this.updateProgress();

    });
  }

  getVariant() {
    const data = { modelSlug: this.modelSlug };
    this.apiService.commonApi(Apiconfig.getVarientList.method, Apiconfig.getVarientList.url, data)
      .subscribe((res: any) => {
        if (res?.status && res.result?.length) {
          this.selectedVariant = res.result.find(
            (v: any) => v.variantSlug === this.variantSlug
          );
          this.modelImage = this.s3url + this.selectedVariant.modelImage
        }
      });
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



  // calculateValueReduction(): number {
  //   let total = 0;

  //   for (const category of this.answeredList) {
  //     const categoryId = category._id;
  //     const categoryTitle = category.questionCategoryTitle?.toLowerCase() || '';

  //     for (const question of category.document) {
  //       const selectedKeys = this.answers?.[categoryId]?.[question._id] || [];

  //       if (categoryTitle === 'accessories' &&
  //         !(this.gadgetSlug === 'gaming_console' && question.slug === 'games_cds_possesed')) {

  //         // Calculate using UNSELECTED options for accessories
  //         const unselectedKeys = question.options
  //           .filter((opt: any) => !selectedKeys.includes(opt.key))
  //           .map((opt: any) => opt.key);

  //         for (const key of unselectedKeys) {
  //           const matchedOpt = question.options.find((opt: any) => opt.key === key);
  //           if (matchedOpt?.score) {
  //             total += matchedOpt.score;
  //           }
  //         }

  //       } else {
  //         // Normal category calculation
  //         for (const key of selectedKeys) {
  //           const matchedOpt = question.options.find((opt: any) => opt.key === key);
  //           if (matchedOpt?.score) {
  //             total += matchedOpt.score;
  //           }
  //         }
  //       }
  //     }
  //   }

  //   return total;
  // }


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


  scrollToTop(): void {
    this.viewportScroller.scrollToPosition([0, 0]);
  }

  addBreadCrums() {
    const snapshot = this.activeRoute.snapshot;

    this.breadcrumbService.addBreadcrumbFromRoute(snapshot);
  }

  // shouldShowWarrantyWarning(): boolean {
  //   const screenCategory = this.answeredList.find(cat =>
  //     cat.questionCategoryTitle?.trim().toLowerCase() === 'screen'
  //   );
  //   console.log(screenCategory, "scrrrreen");

  //   if (!screenCategory) return false;

  //   for (const q of screenCategory.document || []) {
  //     const selectedKeys = this.answers?.[screenCategory._id]?.[q._id] || [];
  //     if (selectedKeys.some((key: any) => this.damagedOptionKeys.includes(key))) {
  //       return true;
  //     }
  //   }

  //   return false;
  // }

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
        hasValidNoAnswer = this.shouldHideQuestion(screeningCategory._id, question);

        // }
      }
    }

    // ✅ Show message only if damaged AND not already marked "no" in screening
    return isDamaged && !hasValidNoAnswer;
  }





  progressPercentage = 0;

  updateProgress() {
    if (!this.answeredList?.length || !this.evaluationSummary?.length) {
      this.progressPercentage = 0;
      return;
    }

    // Count total questions
    let totalQuestions = 0;
    for (const category of this.answeredList) {
      totalQuestions += category.document?.length || 0;
    }

    // Count answered questions
    let answeredQuestions = 0;
    for (const category of this.evaluationSummary) {
      answeredQuestions += category.summary?.length || 0;
    }

    // Calculate percentage
    this.progressPercentage = totalQuestions
      ? (answeredQuestions / totalQuestions) * 100
      : 0;
  }


  getLastVisibleQuestionIndex(): number {
    const questions = this.currentCategory || [];
    if(this.currentCategory){
       for (let i = questions.length - 1; i >= 0; i--) {
      if (!this.shouldHideQuestion(this.currentCategory._id, questions[i])) {
        return i;
      }
    }
    }
    return -1; // all hidden (edge-case)
  }


  


}


