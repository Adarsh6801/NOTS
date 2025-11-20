import { Component, Input, Output, EventEmitter, SimpleChanges } from '@angular/core';
import { DataTableModule } from '@bhplugin/ng-datatable';
import { IconModule } from "../icon/icon.module";
import { NgxTippyModule } from 'ngx-tippy-wrapper';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CommonModalComponent } from '../common-modal/common-modal.component';
import { NavigationExtras, Router } from '@angular/router';
import { NgMultiSelectDropDownModule } from 'ng-multiselect-dropdown';

// Define interface for serverChange event
interface ServerChangeEvent {
  current_page: number;
  pagesize: number;
  sort_column: string;
  sort_direction: string;
  change_type: string;
  column_filters: Array<{
    field: string;
    title: string;
    isUnique?: boolean;
    sort?: boolean;
    type: string;
    hide: boolean;
    filter: boolean;
    search: boolean;
    html: boolean;
    condition: string;
  }>;
}

interface Action {
  label: string;
  type: 'navigation' | 'act';
  callback?: (row: any) => void;
  url?: string;
  popup?: boolean;
  title?: string;
  question?: string;
  icon?: string;
  params?: boolean;
}

interface FilterConfig {
  type: 'text' | 'date' | 'select' | 'multi-select';
  field: string;
  label: string;
  placeholder?: string;
  options?: { value: string | number; label: string }[]; // Keep as optional for text/date
  multi?: boolean;
}

@Component({
  selector: 'app-common-table',
  standalone: true,
  imports: [DataTableModule, IconModule, NgxTippyModule, CommonModule, FormsModule, CommonModalComponent, NgMultiSelectDropDownModule],
  templateUrl: './common-table.component.html',
  styleUrls: ['./common-table.component.scss']
})
export class CommonTableComponent {
  constructor(private router: Router) {
    this.filters.forEach(filter => {
      if (filter.type === 'multi-select' || (filter.type === 'select' && filter.multi)) {
        this.filterValues[filter.field] = this.filterValues[filter.field] || [];
        // Ensure options is always an array
        filter.options = filter.options || [];
      }
    });
  }
  dropdownSettings = {
    singleSelection: false,
    idField: 'value',
    textField: 'label',
    selectAllText: 'Select All',
    unSelectAllText: 'Unselect All',
    itemsShowLimit: 3,
    allowSearchFilter: true,
    enableCheckAll: true
  };
  @Input() rows: any[] = [];
  @Input() columns: { field: string; title: string; isUnique?: boolean; sort?: boolean }[] = [];
  @Input() actions: Action[] = [];
  @Input() hasCheckbox: boolean = false;
  @Input() sortable: boolean = true;
  @Input() sortColumn: string = '';
  @Input() sortDirection: string = 'asc';
  @Input() skin: string = 'whitespace-nowrap table-hover table-striped';
  @Input() search: string = '';
  @Input() totalCount: number = 0;
  @Input() pageSize: number = 10;
  @Input() currentPage: number = 1;
  @Input() pageSizeOptions: number[] = [5, 10, 25, 50];
  @Input() hasCsvExport: boolean = false;
  @Input() hasTxtExport: boolean = false;
  @Input() hasPrintExport: boolean = false;
  @Input() filters: FilterConfig[] = [];
  @Input() isAction: boolean = false;
  @Input() addButton: boolean = false;
  @Input() addButtonName: string = "";
  @Input() addButtonUrl: string = "";



  @Output() pageChange = new EventEmitter<{ page: number; pageSize: number }>();
  @Output() searchChange = new EventEmitter<string>();
  @Output() rowSelect = new EventEmitter<any[]>();
  @Output() pageSizeChange = new EventEmitter<number>();
  @Output() filterChange = new EventEmitter<{ field: string; value: any }>();
  @Output() sortChange = new EventEmitter<{ column: string; direction: string }>();

  selectedRows: any[] = [];
  filterValues: { [key: string]: any } = {};
  showConfirmModal: boolean = false;
  confirmModalTitle: string = 'Confirm Action';
  confirmModalMessage: string = '';
  confirmModalRow: any = null;
  confirmModalAction: Action | null = null;

  get totalPages(): number {
    return Math.ceil(this.totalCount / this.pageSize) || 1;
  }

  ngOnChanges(changes: SimpleChanges): void {
    console.log('ngOnChanges triggered:', changes);
    if (changes['rows']) {
      this.selectedRows = this.selectedRows.filter(row => this.rows.includes(row));
      console.log('Rows updated, selectedRows:', this.selectedRows);
    }
    if (changes['totalCount'] || changes['pageSize']) {
      if (this.currentPage > this.totalPages) {
        this.currentPage = 1;
        console.log(`Page reset to 1: pageSize=${this.pageSize}, totalCount=${this.totalCount}`);
        this.pageChange.emit({ page: this.currentPage, pageSize: this.pageSize });
      }
    }
  }

  onServerChange(event: any) {
    console.log('onServerChange triggered:', event);
    // Validate event structure
    if (!event || typeof event !== 'object') {
      console.error('Invalid serverChange event:', event);
      return;
    }

    const serverEvent = event as ServerChangeEvent;
    const { current_page, pagesize, change_type, sort_column, sort_direction } = serverEvent;

    // Check required properties
    if (typeof current_page !== 'number' || typeof pagesize !== 'number' || !change_type) {
      console.error('serverChange event missing required properties:', serverEvent);
      return;
    }

    if (change_type === 'pagesize') {
      console.log(`Page size change: newSize=${pagesize}`);
      this.pageSize = pagesize;
      this.currentPage = 1;
      this.pageSizeChange.emit(pagesize);
      this.pageChange.emit({ page: this.currentPage, pageSize: this.pageSize });
    } else if (change_type === 'page') {
      console.log(`Page change: page=${current_page}`);
      if (current_page >= 1 && current_page <= this.totalPages && current_page !== this.currentPage) {
        this.currentPage = current_page;
        this.pageChange.emit({ page: this.currentPage, pageSize: this.pageSize });
      }
    }

    // Handle sorting
    if (sort_column && sort_direction && (sort_column !== this.sortColumn || sort_direction !== this.sortDirection)) {
      console.log(`Sort change: column=${sort_column}, direction=${sort_direction}`);
      this.sortColumn = sort_column;
      this.sortDirection = sort_direction;
      this.sortChange.emit({ column: sort_column, direction: sort_direction });
    }
  }

  onPageSizeChange(e: any) {
    console.log(e, 'dddd');

  }

  onTablePageChange(e: any) {
    console.log(e, 'ffffffff');

  }

  onSortChange(event: { column: string; direction: string }): void {
    console.log('onSortChange triggered:', event);
    this.sortColumn = event.column;
    this.sortDirection = event.direction;
    this.sortChange.emit(event);
  }

  onSearchChange(searchValue: string): void {
    console.log('Search changed:', searchValue);
    this.currentPage = 1;
    this.searchChange.emit(searchValue);
    this.pageChange.emit({ page: this.currentPage, pageSize: this.pageSize });
  }

  onRowSelect(row: any, event: Event): void {
    const checkbox = event.target as HTMLInputElement;
    console.log('Row select triggered:', row, 'Checked:', checkbox.checked);
    if (checkbox.checked) {
      if (!this.selectedRows.includes(row)) {
        this.selectedRows.push(row);
      }
    } else {
      this.selectedRows = this.selectedRows.filter(r => r !== row);
    }
    console.log('Selected rows:', this.selectedRows);
    this.rowSelect.emit(this.selectedRows);
  }

  executeAction(action: Action, row: any): void {
    // console.log('Executing action:', action.label, 'for row:', row);
    if (!row) {
      console.error('Row is undefined or null in executeAction');
      return;
    }
    if (action.popup) {
      this.confirmModalTitle = action.title || 'Confirm Action';
      this.confirmModalMessage = action.question || 'Are you sure you want to proceed?';
      this.confirmModalRow = row;
      this.confirmModalAction = action;
      this.showConfirmModal = true;
    } else {
      this.performAction(action, row);
    }
  }

  performAction(action: Action, row: any): void {
    console.log('Performing action:', action.label, 'for row:', row);
    if (!row) {
      console.error('Row is undefined or null in performAction');
      return;
    }
    if (action.type === 'navigation' && action.url && action.params) {
      if (!row._id) {
        console.error('Row ID is undefined or null', row);
        return;
      }
      const url = action.url.replace('{id}', row._id.toString());
      console.log('Navigating to:', url);
      const navigationExtras: NavigationExtras = {
        state: {
          rowData: row, // Pass the entire row object
          context: 'edit' // Additional context
        }
      };
      this.router.navigateByUrl(url, navigationExtras).catch(err => {
        console.error('Navigation error:', err);
      });
    } else if (action.type === 'navigation' && action.url && !action.params) {
      if (!row._id) {
        console.error('Row ID is undefined or null', row);
        return;
      }
      const url = action.url
      console.log('Navigating to:', url);
      const navigationExtras: NavigationExtras = {
        state: {
          rowData: row, // Pass the entire row object
          context: 'edit' // Additional context
        }
      };
      this.router.navigateByUrl(url, navigationExtras).catch(err => {
        console.error('Navigation error:', err);
      });
    } else if (action.type === 'act' && action.callback) {
      console.log('Executing callback for row:', row);
      action.callback(row);
    } else {
      console.warn('Invalid action or missing URL/callback', action);
    }
  }

  onConfirmAction(): void {
    console.log('Confirm action triggered:', this.confirmModalAction, this.confirmModalRow);
    if (this.confirmModalAction && this.confirmModalRow) {
      this.performAction(this.confirmModalAction, this.confirmModalRow);
    } else {
      console.error('Confirm action failed: Action or row is null', {
        action: this.confirmModalAction,
        row: this.confirmModalRow
      });
    }
    this.closeConfirmModal();
  }

  closeConfirmModal(): void {
    console.log('Closing confirmation modal');
    this.showConfirmModal = false;
    this.confirmModalRow = null;
    this.confirmModalAction = null;
    this.confirmModalTitle = 'Confirm Action';
    this.confirmModalMessage = '';
  }

  onFilterChange(field: string, value: any): void {
    console.log(`Filter changed: ${field} = ${value}`);
    this.filterValues[field] = value;
    this.currentPage = 1;
    this.pageChange.emit({ page: this.currentPage, pageSize: this.pageSize });
    this.filterChange.emit({ field, value });
  }

  capitalize(text: string) {
    return text
      .replace('_', ' ')
      .replace('-', ' ')
      .toLowerCase()
      .split(' ')
      .map((s: string) => s.charAt(0).toUpperCase() + s.substring(1))
      .join(' ');
  }

  exportTable(type: string) {
    let columns: any = this.columns.map((d: { field: any }) => d.field);
    let records = this.rows;
    let filename = 'table';
    let newVariable: any = window.navigator;

    if (type === 'csv') {
      let coldelimiter = ';';
      let linedelimiter = '\n';
      let result = columns
        .map((d: any) => this.capitalize(d))
        .join(coldelimiter);
      result += linedelimiter;
      records.map((item: { [x: string]: any }) => {
        columns.map((d: any, index: number) => {
          if (index > 0) {
            result += coldelimiter;
          }
          let val = item[d] ? item[d] : '';
          result += val;
        });
        result += linedelimiter;
      });

      if (result == null) return;
      if (!result.match(/^data:text\/csv/i) && !newVariable.msSaveOrOpenBlob) {
        var data = 'data:application/csv;charset=utf-8,' + encodeURIComponent(result);
        var link = document.createElement('a');
        link.setAttribute('href', data);
        link.setAttribute('download', filename + '.csv');
        link.click();
      } else {
        var blob = new Blob([result]);
        if (newVariable.msSaveOrOpenBlob) {
          newVariable.msSaveBlob(blob, filename + '.csv');
        }
      }
    } else if (type === 'print') {
      var rowhtml = '<p>' + filename + '</p>';
      rowhtml +=
        '<table style="width: 100%; " cellpadding="0" cellcpacing="0"><thead><tr style="color: #515365; background: #eff5ff; -webkit-print-color-adjust: exact; print-color-adjust: exact; "> ';
      columns.map((d: any) => {
        rowhtml += '<th>' + this.capitalize(d) + '</th>';
      });
      rowhtml += '</tr></thead>';
      rowhtml += '<tbody>';
      records.map((item: { [x: string]: any }) => {
        rowhtml += '<tr>';
        columns.map((d: any) => {
          let val = item[d] ? item[d] : '';
          rowhtml += '<td>' + val + '</td>';
        });
        rowhtml += '</tr>';
      });
      rowhtml +=
        '<style>body {font-family:Arial; color:#495057;}p{text-align:center;font-size:18px;font-weight:bold;margin:15px;}table{ border-collapse: collapse; border-spacing: 0; }th,td{font-size:12px;text-align:left;padding: 4px;}th{padding:8px 4px;}tr:nth-child(2n-1){background:#f7f7f7; }</style>';
      rowhtml += '</tbody></table>';
      var winPrint: any = window.open('', '', 'left=0,top=0,width=1000,height=600,toolbar=0,scrollbars=0,status=0');
      winPrint.document.write('<title>' + filename + '</title>' + rowhtml);
      winPrint.document.close();
      winPrint.focus();
      winPrint.onafterprint = () => {
        winPrint.close();
      };
      winPrint.print();
    } else if (type === 'txt') {
      let coldelimiter = ',';
      let linedelimiter = '\n';
      let result = columns
        .map((d: any) => this.capitalize(d))
        .join(coldelimiter);
      result += linedelimiter;
      records.map((item: { [x: string]: any }) => {
        columns.map((d: any, index: number) => {
          if (index > 0) {
            result += coldelimiter;
          }
          let val = item[d] ? item[d] : '';
          result += val;
        });
        result += linedelimiter;
      });

      if (result == null) return;
      if (!result.match(/^data:text\/txt/i) && !newVariable.msSaveOrOpenBlob) {
        var data = 'data:application/txt;charset=utf-8,' + encodeURIComponent(result);
        var link = document.createElement('a');
        link.setAttribute('href', data);
        link.setAttribute('download', filename + '.txt');
        link.click();
      } else {
        var blob = new Blob([result]);
        if (newVariable.msSaveOrOpenBlob) {
          newVariable.msSaveBlob(blob, filename + '.txt');
        }
      }
    }
  }

  addButtonNavigate() {
    this.router.navigateByUrl(this.addButtonUrl)
  }
}