import { _customers, _guid } from '../_mock';

var KEYS = {
  items: "customers",
  itemId: "customerId"
};

export function init() {
  console.log("init customers")
  localStorage.setItem(KEYS.items, JSON.stringify(_customers));
}

export function getAllItems() {
  if (localStorage.getItem(KEYS.items) == null) {
    localStorage.setItem(KEYS.items, "[]");
  }
  var data = localStorage.getItem(KEYS.items);
  return JSON.parse(data);
}

export function getItemById(id: any) {
  var items = getAllItems();
  return items.find((item: any) => item.id == id);
}

export function addItem(data: any) {
  var items = getAllItems();
  data.id = _guid + (items.length + 1);
  items.push(data);
  localStorage.setItem(KEYS.items, JSON.stringify(items));
}

export function updateItem(data: any) {
  var items = getAllItems();
  var index = items.findIndex((item: any) => item.id == data.id);
  items[index] = data;
  localStorage.setItem(KEYS.items, JSON.stringify(items));
}

export function deleteItemById(id: any) {
  var items = getAllItems();
  var index = items.findIndex((item: any) => item.id == id);
  items.splice(index, 1);
  localStorage.setItem(KEYS.items, JSON.stringify(items));
}

export function getItemsByPageNumber(pageNumber: number, pageSize: number = 10) {
  var items = getAllItems();
  var start = (pageNumber - 1) * pageSize;
  var end = start + pageSize;
  return items.slice(start, end);
}
