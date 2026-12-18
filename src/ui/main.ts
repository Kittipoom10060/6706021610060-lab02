// หน้าจอ: DOM และ event (CP5–CP6)
// main.ts ไม่มีกฎของระบบเอง ทุกปุ่มเรียกฟังก์ชันใน borrowRules.ts
// ลำดับทุกครั้ง: event → กฎ → saveItems → render
import type { Equipment } from "../types";
import { loadItems } from "../data/store";
import { borrowItem, listAvailable, removeItem, returnItem } from "../domain/borrowRules";
import {saveItems} from "../data/store";
import { addItem } from "../domain/borrowRules";
// CP5–CP6: import ฟังก์ชันที่ต้องใช้เพิ่ม เช่น
// import { listAvailable, borrowItem } from "../domain/borrowRules";
// import { saveItems } from "../data/store";

// ผู้ยืมของแอปนี้
const USER_ID = "ก้อง";

// ---------- หา element ----------
// querySelector อาจได้ null และได้ type กว้าง ๆ เป็น Element
// จึงเช็คด้วย instanceof ก่อนใช้ (ห้ามใช้ ! หรือ as)
const list = document.querySelector("#equipment-list");
const summary = document.querySelector("#summary");
const message = document.querySelector("#message");

const form = document.querySelector("#add-form");
const input = document.querySelector("#new-name");

if (!(list instanceof HTMLUListElement)) throw new Error("ไม่พบ <ul id=\"equipment-list\">");
if (!(summary instanceof HTMLParagraphElement)) throw new Error("ไม่พบ <p id=\"summary\">");
if (!(message instanceof HTMLParagraphElement)) throw new Error("ไม่พบ <p id=\"message\">");

if (!(form instanceof HTMLFormElement)) throw new Error("ไม่พบ <form id=\"add-form\">");
if (!(input instanceof HTMLInputElement)) throw new Error("ไม่พบ <input id=\"new-name\">");
// CP6: หา #add-form (HTMLFormElement) และ #new-name (HTMLInputElement) แบบเดียวกัน

// ---------- state ----------
// ข้อมูลอยู่ที่ตัวแปรนี้ที่เดียว หน้าจอวาดจากตัวแปรนี้
let items: Equipment[] = loadItems();

// ฟังก์ชันที่ใช้ element ข้างบน เขียนเป็น arrow function (const ... = () => {})
// ถ้าเขียน function render() {...} TS จะฟ้อง 'list' is possibly 'null' ทั้งที่เช็คแล้ว
// เพราะ function ถูกยกขึ้นไปไว้บนสุดของไฟล์ ก่อนบรรทัดที่เช็ค

// ---------- แสดงข้อความ ----------
// ส่งข้อความว่าง "" เพื่อซ่อน
const showMessage = (text: string, kind: "error" | "info" = "error"): void => {
  message.textContent = text;
  message.dataset.kind = kind;
  message.hidden = text === "";
};

// ---------- CP5 render ----------
const render = (current: readonly Equipment[]): void => {
  summary.textContent = `มีอุปกรณ์ ${current.length} รายการ · ว่าง ${listAvailable(current).length}`;

  list.replaceChildren();

  for (const item of current) {
    const li = document.createElement("li");
    const span = document.createElement("span");
    span.textContent = `${item.name} · ${item.status === "available" ? "ว่าง" : `ยืมโดย ${item.borrowedBy}`}`;
    li.append(span);

    const button = document.createElement("button");
    button.type = "button";
    button.dataset.id = String(item.id);
    if (item.status === "available") {
      button.textContent = "ยืม";
      button.dataset.action = "borrow";
    }else if (item.status === "borrowed") {
      button.textContent = "คืน";
      button.dataset.action = "return";
    }
    li.append(button);

    const removebutton = document.createElement("button");
    removebutton.type = "button";
    removebutton.textContent = "ลบ";
    removebutton.dataset.id = String(item.id);
    removebutton.dataset.action = "remove";
    li.append(removebutton);

    list.append(li);
  }
  
};

form.addEventListener("submit", (event) => { 
  event.preventDefault();
  const inputname = input.value.trim();

  try{
    items = addItem(items, inputname);
    saveItems(items);
    render(items);
    input.value = "";
    showMessage("");  
  }catch(err){
    showMessage(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
  }
});

list.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;

  const button = target.closest<HTMLButtonElement>("button");
  if (!button) return;

  const id = Number(button.dataset.id);
  const action = button.dataset.action;
  if (!Number.isFinite(id) || !action) return;

  try {
    if (action === "borrow") {
      items = borrowItem(items, id, USER_ID);
    } else if (action === "return") {
      items = returnItem(items, id);
    } else if (action === "remove") {
      items = removeItem(items, id);
    } else {
      return;
    }

    saveItems(items);
    render(items);
    showMessage("");
  } catch (err) {
    showMessage(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
  }
});

render(items);
showMessage(`ยืมในชื่อ ${USER_ID}`, "info");
