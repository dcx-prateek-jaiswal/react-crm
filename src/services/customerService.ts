import { _customers, _guid } from '../_mock';

const KEYS = {
  items: 'customers',
  itemId: 'customerId', // declared but not used (kept for parity with requirements)
};

export function init() {
  localStorage.setItem(KEYS.items, JSON.stringify(_customers));
}

export function getAllItems(): Customer[] {
  if (localStorage.getItem(KEYS.items) === null) {
    localStorage.setItem(KEYS.items, JSON.stringify([]));
  }
  const raw = localStorage.getItem(KEYS.items);
  return JSON.parse(raw ? raw : '[]') as Customer[];
}

export function getItemById(id: string | number): Customer | undefined {
  const items = getAllItems();
  return items.find((u) => u.id === id);
}

export function generateItemId(totalCount: number) {
  return `${_guid}${totalCount + 1}`;
}

export function addItem(data: TODO) {
  const items = getAllItems() as TODO[];
  data['id'] = generateItemId(items.length);
  items.push(data);
  localStorage.setItem(KEYS.items, JSON.stringify(items));
}

export function updateItem(data: TODO) {
  const items = getAllItems() as TODO[];
  const index = items.findIndex((a: TODO) => a.id === data.id);
  if (index === -1) return;
  items[index] = data;
  localStorage.setItem(KEYS.items, JSON.stringify(items));
}

export function deleteItemById(id: string | number) {
  const items = getAllItems() as TODO[];
  const index = items.findIndex((u: TODO) => u.id === id);
  if (index === -1) return;
  items.splice(index, 1);
  localStorage.setItem(KEYS.items, JSON.stringify(items));
}

export function getItemsByPageNumber(pageNumber: number, pageSize: number = 10) {
  const items = getAllItems();
  const start = (pageNumber - 1) * pageSize;
  const end = start + pageSize;
  return items.slice(start, end);
}

