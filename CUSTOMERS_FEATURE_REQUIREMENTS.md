# Customers Feature — Requirements (archived for re-adding later)

This document describes the **Customers module** that previously existed in this repo and was removed on the `develop` branch. It is written as **feature requirements** so the module can be implemented again later.

---

## Goal
Provide a **Customers** area inside the dashboard that lets a user:
- Browse customers in a searchable, sortable, paginated table
- Select one/many customers for bulk delete
- Create a new customer
- Edit an existing customer
- Delete an existing customer with confirmation
- Persist data locally (demo mode) using `localStorage`, seeded from mock data on app start

---

## Navigation + routing requirements

### Sidebar navigation entry
- **Menu item**: Customers
- **Segment/route**: `customers`
- **Icon**: Contacts icon (`@mui/icons-material/Contacts`)
- **Placement**: Same level as Orders/Products/Blogs/Agents in the Toolpad navigation config (`src/App.tsx`)

### Routes
Under the dashboard layout:
- **List page**
  - **Path**: `/customers`
  - **Component**: `CustomerView`
- **Create form**
  - **Path**: `/customer-form`
  - **Component**: `CustomerForm` (create mode)
- **Edit form**
  - **Path**: `/edit-customer/:id`
  - **Component**: `CustomerForm` (edit mode)
  - **Loader**: `customerLoader` which loads the customer by id via the service
  - **Not found behavior**: if no matching customer, throw `new Response("/not-found", { status: 404 })`

---

## Data model requirements

### Customer entity
The module used a `Customer` type with the following fields (some were not actively used by the UI but existed in the model):

- **id**: `string` (primary key)
- **name**: `string` (display; derived from `firstName` + `lastName` on submit)
- **firstName**: `string`
- **lastName**: `string`
- **email**: `string`
- **mobile**: `string`
- **phone**: `string`
- **billingAddress**: `string` (present but not used in list UI)
- **shippingAddress**: `string` (present but not used in list UI)
- **city**: `string`
- **state**: `string`
- **country**: `string`
- **avatarUrl**: `string`
- **hasItemInShoppingCart**: `boolean`
- **membership**: `"vip" | "standard"` (stored as lowercase in data; rendered as uppercase)
- **credit**: `string` (present but not used)

---

## Persistence requirements (demo backend)

### Storage
- Customers are stored in `localStorage` under the key **`"customers"`**.
- If `localStorage["customers"]` is missing, the service initializes it to `[]` before reading/deleting.

### Seed/reset behavior
- On app load, `customerService.init()` **writes the seed list** to `localStorage["customers"]`.
- This means customer edits are effectively **reset on refresh** unless the seeding strategy is changed.

### Service API
Implement `src/services/customerService.ts` with:

- **Constants**
  - `KEYS.items = "customers"`
  - `KEYS.itemId = "customerId"` (declared but not used)
- **`init()`**
  - Writes `_customers` seed array to localStorage
- **`getAllItems()`**
  - Returns all customers from localStorage
- **`getItemById(id)`**
  - Returns first matching customer where `u.id === id`
- **`addItem(data)`**
  - Generates an id: `${_guid}${items.length + 1}`
  - Pushes into array and persists
- **`updateItem(data)`**
  - Finds index by id and replaces the entry
- **`deleteItemById(id)`**
  - Finds index by id, `splice`, persists
- **`getItemsByPageNumber(pageNumber, pageSize = 10)`**
  - Returns `items.slice((pageNumber - 1) * pageSize, start + pageSize)`
  - Note: the list page paginated in-memory; this method existed but wasn’t required by the list page.

---

## UI requirements — Customers list page (`CustomerView`)

### Header
- **Title**: Customers
- **Primary action**: “New customer”
  - Navigates to `/customer-form`
  - Uses `RouterLink` wrapper

### Table behavior
- Source data: `customerService.getAllItems()`
- Table utilities: shared `useTable()` hook + `applyFilter()` + `getComparator()`
- Supports:
  - Sorting by clicking column headers
  - Pagination with `rowsPerPageOptions = [5, 10, 25]`
  - Select rows via checkboxes
  - Select all via header checkbox (indeterminate state supported)
  - Bulk delete for selected rows
  - Search filter by `name` (case-insensitive substring match)
  - Empty rows filler and “no results” view when search returns nothing

### Columns (exact)
- **Name** (avatar + name)
- **Email**
- **Mobile**
- **Phone**
- **Cart Has Item** (center-aligned)
  - If true: show check icon (`solar:check-circle-bold`)
  - If false: show `-`
- **Membership**
  - Rendered as label with `membership.toUpperCase()`
  - Color: `vip` => warning, else info
- **Actions** (popover menu)

### Toolbar (`CustomerTableToolbar`) behavior
- When `numSelected === 0`:
  - Show search input with placeholder **“Search user...”**
  - Show filter icon button (“Filter list”) with no further behavior
- When `numSelected > 0`:
  - Show “{n} selected”
  - Show Delete icon button that triggers bulk delete

### Bulk delete flow
- On delete, show confirmation dialog (Toolpad dialogs) via the shared table hook.
- If confirmed:
  - Delete each selected id via the service.
  - Show transient success notice and navigate back to `/customers` after ~1 second.

### Feedback/notice
- Page displays a `SnapNotice` component controlled by local state.
- Deletes trigger the notice to open; then it auto-closes after navigation.

---

## UI requirements — Customer row actions (`CustomerTableRow`)

Each row had a “more” menu with:
- **Edit**
  - Navigates to `/edit-customer/{id}`
- **Delete**
  - Confirmation required
  - On confirm:
    - `customerService.deleteItemById(id)`
    - open notice
    - after ~1s navigate to `/customers` and close notice

---

## UI requirements — Customer form (`CustomerForm`)

### Mode detection
- Uses `useLoaderData()`:
  - If a customer is returned: **edit mode**
  - Otherwise: **create mode**

### Fields rendered (exact)
- First Name (required)
- Last Name (required)
- Email (required; `type="email"`)
- Mobile
- City (required)
- State (required)
- Country (required)
- Membership (implemented using a radio group)
  - Options: `vip`, `standard`
  - Note: label displayed as “Status”, and the component used `name="status"` while binding `value={values.membership}` (quirk to replicate or fix)
- Has item in shopping cart (checkbox)
- Phone field existed but was commented out (not rendered)

### Validation (on submit)
- firstName: required
- lastName: required
- email: must match `/$^|.+@.+..+/`
- mobile: length must be > 9
- city/state/country: required
- membership: required

### Submit behavior (create)
- Prevent default submit
- If valid:
  - Set `values.name = "${firstName} ${lastName}"`
  - Set `values.location = "${city} ${state}"` (even though not part of the declared `Customer` type)
  - Call `customerService.addItem(values)`
  - Navigate to `/customers` (replace)

### Update behavior (edit)
- Call `customerService.updateItem(values)`
- Show success snackbar (“Operation is done successfully!”)
- After ~1s navigate to `/customers` (replace)

### Buttons
- Create mode: **Submit**, **Reset**
- Edit mode: **Update**, **Back** (back uses `router.back()`)

---

## Mock data requirements (`_customers`)

Seed list characteristics:
- Size: 12 customers
- Generation:
  - id: `_id(index)`
  - name: `_fullName(20 - index)`
  - email: `_email(index)`
  - mobile: `_mobile(index)`
  - phone: `_mobile(12 - index)`
  - city/state/country: derived from `_location(20 - index).split(',')`
  - hasItemInShoppingCart: `index % 4 == 0`
  - avatarUrl: `/assets/images/customer/avatar-${index + 1}.png`
  - membership: `index % 4 ? 'vip' : 'standard'`

---

## Acceptance criteria (re-add checklist)
- Customers nav item appears and routes to `/customers`
- `/customers` shows list with:
  - search by name
  - sorting
  - pagination
  - select all + row selection
  - bulk delete with confirmation
  - per-row edit/delete menu with confirmation on delete
- `/customer-form` creates customer and returns to list
- `/edit-customer/:id` loads by id and updates customer
- Data persists to `localStorage["customers"]`
- Seed/reset behavior is explicitly chosen and implemented (reset-on-refresh vs durable)

