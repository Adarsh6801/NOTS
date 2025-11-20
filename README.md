# Cashepe


# user status

status     Description
 1          active 
 2          In active
 7         Not signed yet need to register



# common table readme

## inputs
rows: any[] – Array of row data to display in the table.

columns: { field: string; title: string; ... }[] – Table column configuration.

actions: Action[] – Defines available actions (e.g. edit, delete, navigate) for each row.

hasCheckbox: boolean – Enables row selection checkboxes.

sortable: boolean – Enables sorting functionality.

sortColumn: string – Default column to sort by.

sortDirection: string – Default sort direction ('asc' or 'desc').

skin: string – Custom CSS classes for table appearance.

search: string – Search keyword to filter the table.

totalCount: number – Total number of items (used for pagination).

pageSize: number – Items per page.

currentPage: number – Current page number.

pageSizeOptions: number[] – Page size options for the dropdown.

hasCsvExport: boolean – Enables CSV export button.

hasTxtExport: boolean – Enables TXT export button.

hasPrintExport: boolean – Enables Print option.

filters: FilterConfig[] – Filter options to be displayed above the table.

isAction: boolean – Toggles the "Actions" column.

addButton: boolean – Shows the "Add New" button.

addButtonName: string – Label for the add button.

addButtonUrl: string – Navigation URL for the add button.

## outputs

pageChange: EventEmitter<{ page: number; pageSize: number }> – Emits on page number change.

searchChange: EventEmitter<string> – Emits on search keyword change.

rowSelect: EventEmitter<any[]> – Emits selected rows.

pageSizeChange: EventEmitter<number> – Emits when page size changes.

filterChange: EventEmitter<{ field: string; value: any }> – Emits on filter value changes.

sortChange: EventEmitter<{ column: string; direction: string }> – Emits on sort column/direction changes.