"use strict";

const CATEGORIES = [
  "Early Childhood Education",
  "School Textbooks",
  "Teachers' Guides",
  "Novels & Stories",
  "Cambridge & Oxford",
  "French Textbooks",
  "Dictionaries & Bibles",
  "Atlases & Maps",
  "Senior Secondary",
  "Exam Preparation",
  "Other Learning Resources"
];

const photoBooks = [
  ["A history of the twentieth-century .jpeg", "A History of the Twentieth Century", "Other Learning Resources", "History", "History"],
  ["Bulozi under the luyana kings.jpeg", "Bulozi Under the Luyana Kings", "Other Learning Resources", "History", "Zambian history"],
  ["Chemistry Form 2.jpeg", "Chemistry", "School Textbooks", "Form 2", "Chemistry"],
  ["Christian Religious Education G10.jpeg", "Christian Religious Education", "Senior Secondary", "Grade 10", "Religious Education"],
  ["Christian Religious Education G11.jpeg", "Christian Religious Education", "Senior Secondary", "Grade 11", "Religious Education"],
  ["Civic Education form 1.jpeg", "Civic Education", "School Textbooks", "Form 1", "Civic Education"],
  ["Civic Education form 2.jpeg", "Civic Education", "School Textbooks", "Form 2", "Civic Education"],
  ["Commerce a Complete course.jpeg", "Commerce: A Complete Course", "School Textbooks", "Secondary", "Commerce"],
  ["Complete physics.jpeg", "Complete Physics", "School Textbooks", "Secondary", "Physics"],
  ["Democratic Reform in Africa .jpeg", "Democratic Reform in Africa", "Other Learning Resources", "Reference", "African history"],
  ["Economics twelfth edition .jpeg", "Economics, Twelfth Edition", "School Textbooks", "Secondary", "Economics"],
  ["Educational development in northern rhodesia.jpeg", "Educational Development in Northern Rhodesia", "Other Learning Resources", "Education history", "Education"],
  ["Eng G8 book 1.jpeg", "English 8: Pupil's Book 1", "School Textbooks", "Grade 8", "English"],
  ["Eng_G10.jpeg", "English 10", "Senior Secondary", "Grade 10", "English"],
  ["Entre Copains 1.jpeg", "Entre Copains 1", "French Textbooks", "Level 1", "French"],
  ["Entre Copains 2.jpeg", "Entre Copains 2", "French Textbooks", "Level 2", "French"],
  ["Entre Copains 3.jpeg", "Entre Copains 3", "French Textbooks", "Level 3", "French"],
  ["Entre Copains 4.jpeg", "Entre Copains 4", "French Textbooks", "Level 4", "French"],
  ["Fashion & Fabrics form 1.jpeg", "Fashion and Fabrics", "School Textbooks", "Form 1", "Fashion and Fabrics"],
  ["Fashion & Fabrics form 2.jpeg", "Fashion and Fabrics", "School Textbooks", "Form 2", "Fashion and Fabrics"],
  ["Food & Nutrition form 2.jpeg", "Food and Nutrition", "School Textbooks", "Form 2", "Food and Nutrition"],
  ["Food & Nutrition- anita tull.jpeg", "Food and Nutrition", "Other Learning Resources", "Reference", "Food and Nutrition"],
  ["Geography Form 2.jpeg", "Geography", "School Textbooks", "Form 2", "Geography"],
  ["Golden tips  Biology .jpeg", "Golden Tips Biology", "Exam Preparation", "Exam preparation", "Biology"],
  ["Golden tips Chemistry.jpeg", "Golden Tips Chemistry", "Exam Preparation", "Exam preparation", "Chemistry"],
  ["Golden Tips Physics .jpeg", "Golden Tips Physics", "Exam Preparation", "Exam preparation", "Physics"],
  ["Hopitality Management form 1.jpeg", "Hospitality Management", "School Textbooks", "Form 1", "Hospitality Management"],
  ["Knowning examiners mind Mathematics senior vol 1.jpeg", "Knowing the Examiner's Mind: Mathematics, Senior Volume 1", "Exam Preparation", "Senior secondary", "Mathematics"],
  ["Middle Leadership in Schools.jpeg", "Middle Leadership in Schools", "Teachers' Guides", "Professional development", "School leadership"],
  ["Physics form 1.jpeg", "Squirrel Physics: Learner's Book 1", "School Textbooks", "Form 1", "Physics"],
  ["Physics Form1N.jpeg", "Physics", "School Textbooks", "Form 1", "Physics"],
  ["Prosper Creative and Technology studies ECE level 1.jpeg", "Prosper Creative and Technology Studies", "Early Childhood Education", "ECE Level 1", "Creative and Technology Studies"],
  ["Prosper creative and technology studies G1 teacher's guide.jpeg", "Prosper Creative and Technology Studies Teachers' Guide", "Teachers' Guides", "Grade 1", "Creative and Technology Studies"],
  ["Prosper Creative and Technology studies G2.jpeg", "Prosper Creative and Technology Studies", "School Textbooks", "Grade 2", "Creative and Technology Studies"],
  ["Prosper Expressive arts G4.jpeg", "Prosper Expressive Arts", "School Textbooks", "Grade 4", "Expressive Arts"],
  ["Prosper home economics & hospitality G4.jpeg", "Prosper Home Economics and Hospitality", "School Textbooks", "Grade 4", "Home Economics and Hospitality"],
  ["Prosper mathematics & science ECE level 2.jpeg", "Prosper Mathematics and Science", "Early Childhood Education", "ECE Level 2", "Mathematics and Science"],
  ["Prosper mathematics & science G1 Teacher's  Guide.jpeg", "Prosper Mathematics and Science Teachers' Guide", "Teachers' Guides", "Grade 1", "Mathematics and Science"],
  ["prosper mathematics & science G2 teacher`s guide.jpeg", "Prosper Mathematics and Science Teachers' Guide", "Teachers' Guides", "Grade 2", "Mathematics and Science"],
  ["Prosper pre mathematics & science ECE level 2.jpeg", "Prosper Pre-Mathematics and Science", "Early Childhood Education", "ECE Level 2", "Mathematics and Science"],
  ["Prosper Technology studies G4 teacher`s guide.jpeg", "Prosper Technology Studies Teachers' Guide", "Teachers' Guides", "Grade 4", "Technology Studies"],
  ["Religious Studies for A level year 2.jpeg", "Religious Studies", "Senior Secondary", "A Level Year 2", "Religious Studies"],
  ["Sharpeville .jpeg", "Sharpeville", "Novels & Stories", "African literature", "Fiction"],
  ["sustainable tourism in south africa.jpeg", "Sustainable Tourism in South Africa", "Other Learning Resources", "Level 2", "Tourism"],
  ["The Lusaka Years .jpeg", "The Lusaka Years", "Novels & Stories", "Zambian literature", "Memoir"],
  ["Travel & Tourism form 2.jpeg", "Travel and Tourism", "School Textbooks", "Form 2", "Travel and Tourism"],
  ["Eng G9.jpeg", "English 9: Pupil's Book 1", "School Textbooks", "Grade 9", "English"],
  ["Yearly  worked solutions Computer science .jpeg", "Yearly Worked Solutions: Computer Science", "Exam Preparation", "O Level", "Computer Science"],
  ["Agriculture science form 1.jpeg", "Agriculture Science", "School Textbooks", "Form 1", "Agriculture Science"],
  ["Agriculture science form 1 Teacher's guide.jpeg", "Agriculture Science Teachers' Guide", "Teachers' Guides", "Form 1", "Agriculture Science"],
  ["Art & design form 1.jpeg", "Art and Design", "School Textbooks", "Form 1", "Art and Design"],
  ["Art & Design form 2.jpeg", "Art and Design", "School Textbooks", "Form 2", "Art and Design"],
  ["Biology form 1.jpeg", "Biology", "School Textbooks", "Form 1", "Biology"],
  ["Biology form 1 Teacher guide .jpeg", "Biology Teachers' Guide", "Teachers' Guides", "Form 1", "Biology"],
  ["Chemistry form 1.jpeg", "Chemistry", "School Textbooks", "Form 1", "Chemistry"],
  ["Chemistry form 1 Teacher's guide .jpeg", "Chemistry Teachers' Guide", "Teachers' Guides", "Form 1", "Chemistry"],
  ["Creactive & Technology  studies Grade 2.jpeg", "Squirrel Creative and Technology Studies", "School Textbooks", "Grade 2", "Creative and Technology Studies"],
  ["Creative & Technology Studies Grade 2.jpeg", "Squirrel Creative and Technology Studies Teachers' Guide", "Teachers' Guides", "Grade 2", "Creative and Technology Studies"],
  ["English Grade 1.jpeg", "English", "School Textbooks", "Grade 1", "English"],
  ["English Grade 1 teacher's guide.jpeg", "English Teachers' Guide", "Teachers' Guides", "Grade 1", "English"],
  ["English Grade 2.jpeg", "English", "School Textbooks", "Grade 2", "English"],
  ["IGCSE Biology .jpeg", "Cambridge IGCSE Biology", "Cambridge & Oxford", "IGCSE", "Biology"],
  ["IGCSE Chemistry.jpeg", "Cambridge IGCSE Chemistry", "Cambridge & Oxford", "IGCSE", "Chemistry"],
  ["IGCSE Physics.jpeg", "Cambridge IGCSE Physics", "Cambridge & Oxford", "IGCSE", "Physics"],
  ["Mathematics & Science Grade 1.jpeg", "Mathematics and Science", "School Textbooks", "Grade 1", "Mathematics and Science"],
  ["Mathematics & Science Grade 2.jpeg", "Mathematics and Science", "School Textbooks", "Grade 2", "Mathematics and Science"],
  ["Pre- Creative & Technology studies ECE level 1.jpeg", "Pre-Creative and Technology Studies", "Early Childhood Education", "ECE Level 1", "Creative and Technology Studies"],
  ["Pre- Creative & Technology studies ECE level 2.jpeg", "Pre-Creative and Technology Studies", "Early Childhood Education", "ECE Level 2", "Creative and Technology Studies"],
  ["Pre- literacy in Engish language ECE level 1.jpeg", "Pre-Literacy in English Language", "Early Childhood Education", "ECE Level 1", "English Language"],
  ["Pre- literacy in Englis language ECE level 2.jpeg", "Pre-Literacy in English Language", "Early Childhood Education", "ECE Level 2", "English Language"],
  ["Pre- mathematics & science ECE level 1.jpeg", "Pre-Mathematics and Science", "Early Childhood Education", "ECE Level 1", "Mathematics and Science"],
  ["Pre- mathematics & science Teacher's guide ECE level 1 .jpeg", "Pre-Mathematics and Science Teachers' Guide", "Teachers' Guides", "ECE Level 1", "Mathematics and Science"],
  ["Pre-literacy in English language Teacher's guide ECE level 1.jpeg", "Pre-Literacy in English Language Teachers' Guide", "Teachers' Guides", "ECE Level 1", "English Language"],
  ["Physics form 1 Teacher's guide .jpeg", "Physics Teachers' Guide", "Teachers' Guides", "Form 1", "Physics"]
];

const stablePhotoIds = {
  "Eng G9.jpeg": "book-whatsapp-image-2026-10-22-at-15-53-23-jpeg",
  "Fashion & Fabrics form 1.jpeg": "book-fashhion-fabrics-form-1-jpeg",
  "Geography Form 2.jpeg": "book-geography-form-2n-jpeg",
  "Physics form 1.jpeg": "book-physics-form1-jpeg"
};

const initialProducts = photoBooks.map(([filename, title, category, level, subject], index) => ({
  id: stablePhotoIds[filename] || `book-${filename.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`,
  title,
  category,
  level,
  subject,
  price: null,
  description: "Contact us to confirm price and availability.",
  image: `awn books photos/${encodeURIComponent(filename)}`,
  color: ["#4169e1", "#a86d4e", "#526e80", "#927b47"][index % 4]
}));

const byId = (id) => document.getElementById(id);
const $ = (selector, parent = document) => parent.querySelector(selector);
const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
const escapeHTML = (value) => String(value ?? "").replace(/[&<>"']/g, (character) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[character]);
const formatPrice = (price) => price === null || price === "" || !Number.isFinite(Number(price)) ? "Price on request" : `K${Number(price).toLocaleString("en-ZM")}`;
const makeWhatsAppUrl = (message, phone = "") => `https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
const defaultWhatsAppNumber = "260955831471";
const storage = { catalog: "awn-multitrade-catalog-v1", settings: "awn-multitrade-settings-v1", cart: "awn-multitrade-cart-v1" };

let products = loadCatalog();
let settings = loadJSON(storage.settings, { name: "AWN Multitrade", phone: "", logo: "" });
let cart = loadJSON(storage.cart, []);
let activeCategory = "All books";
let searchTerm = "";
let toastTimeout;
let previewImage = "";
let previewLogo = "";

function loadJSON(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    if (saved === null) return structuredClone(fallback);
    const parsed = JSON.parse(saved);
    if (key === storage.catalog && !Array.isArray(parsed)) throw new TypeError("Saved catalog must be a list.");
    if (key === storage.cart && !Array.isArray(parsed)) throw new TypeError("Saved shopping bag must be a list.");
    if (key === storage.settings && (!parsed || typeof parsed !== "object" || Array.isArray(parsed))) throw new TypeError("Saved settings must be an object.");
    return parsed;
  } catch (error) {
    console.error(`Unable to load ${key}:`, error);
    if (error instanceof SyntaxError || error instanceof TypeError) {
      try { localStorage.removeItem(key); } catch (removeError) { console.error(`Unable to clear invalid ${key}:`, removeError); }
    }
    return structuredClone(fallback);
  }
}

function loadCatalog() {
  const savedProducts = loadJSON(storage.catalog, initialProducts);
  const generatedId = /^(ece-|g[12]-|grade4-|form[12]-|guide-|novel-|publisher-|french-textbooks$|reference-|maps-|grade-10-12$|examiners-mind$)/;
  const normalizeTitle = (title) => String(title || "").toLocaleLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const matchesPhoto = (product, photo) => product.category === photo.category && product.level === photo.level && normalizeTitle(product.title) === normalizeTitle(photo.title);
  const customProducts = savedProducts.filter((product) => !generatedId.test(product.id || "") && !initialProducts.some((photo) => matchesPhoto(product, photo)));
  const photoProducts = initialProducts.map((photo) => {
    const saved = savedProducts.find((product) => matchesPhoto(product, photo));
    return saved ? { ...photo, price: saved.price, description: saved.description || photo.description, color: saved.color || photo.color } : photo;
  });
  return [...photoProducts, ...customProducts];
}

function saveJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error(`Unable to save ${key}:`, error);
    showToast("Could not save on this device. Try a smaller image or free up browser storage.");
    return false;
  }
}

function showToast(message) {
  const toast = byId("toast");
  toast.textContent = message;
  toast.classList.add("visible");
  toast.classList.toggle("with-whatsapp", window.innerWidth <= 640);
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove("visible"), 2700);
}

function svgCover(product) {
  const title = escapeHTML(product.title.slice(0, 48));
  const subject = escapeHTML(product.subject || product.level || "Learning edition");
  const color = /^#[\da-f]{6}$/i.test(product.color || "") ? product.color : "#4169e1";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="580" viewBox="0 0 400 580"><rect width="400" height="580" fill="${color}"/><path d="M285 355a115 115 0 1 0 0-230 115 115 0 0 0 0 230Z" fill="none" stroke="white" stroke-opacity=".22" stroke-width="2"/><circle cx="285" cy="240" r="81" fill="none" stroke="white" stroke-opacity=".12" stroke-width="2"/><text x="48" y="70" fill="#fff8e8" font-family="Arial,sans-serif" font-size="17" letter-spacing="4">AWN LEARNING</text><foreignObject x="45" y="150" width="310" height="260"><div xmlns="http://www.w3.org/1999/xhtml" style="color:#fff8e8;font-family:Arial,sans-serif;font-size:45px;font-weight:700;line-height:1.06;letter-spacing:-2px;overflow-wrap:anywhere">${title}</div></foreignObject><text x="48" y="490" fill="#fff8e8" fill-opacity=".82" font-family="Arial,sans-serif" font-size="19">${subject.slice(0, 45)}</text><path d="M48 515h304" stroke="white" stroke-opacity=".36"/><text x="48" y="550" fill="#fff8e8" fill-opacity=".68" font-family="Arial,sans-serif" font-size="13" letter-spacing="2">BOOKS · LEARNING · MORE</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function productImageMarkup(product, className) {
  const src = product.image || svgCover(product);
  const alt = product.image ? `Cover of ${product.title}` : "";
  if (product.image) return `<div class="${className} cover-image"><img src="${escapeHTML(src)}" alt="${escapeHTML(alt)}" loading="lazy"></div>`;
  return `<div class="${className}" style="background:${escapeHTML(product.color || "#4169e1")}"><span class="cover-brand">AWN LEARNING</span><span class="cover-title">${escapeHTML(product.title)}</span><span class="cover-subtitle">${escapeHTML(product.subject || product.level || "Learning edition")}</span><span class="cover-decoration" aria-hidden="true"></span><span class="cover-bottom"><span>${escapeHTML((product.level || "BOOKS").toUpperCase())}</span><span>AWN</span></span></div>`;
}

function getVisibleProducts() {
  const search = searchTerm.trim().toLocaleLowerCase();
  const filtered = products.filter((product) => {
    const categoryMatch = activeCategory === "All books" || product.category === activeCategory;
    const searchMatch = !search || [product.title, product.subject, product.category, product.level, product.description].some((text) => String(text || "").toLocaleLowerCase().includes(search));
    return categoryMatch && searchMatch;
  });
  const sort = byId("sort-select").value;
  if (sort === "title") filtered.sort((a, b) => a.title.localeCompare(b.title));
  if (sort === "price-low") filtered.sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity));
  if (sort === "price-high") filtered.sort((a, b) => (b.price ?? -Infinity) - (a.price ?? -Infinity));
  return filtered;
}

function renderCategoryTabs() {
  const presentCategories = CATEGORIES.filter((category) => products.some((product) => product.category === category));
  const tabs = ["All books", ...presentCategories];
  byId("category-tabs").innerHTML = tabs.map((category) => `<button type="button" class="category-tab${category === activeCategory ? " active" : ""}" data-category="${escapeHTML(category)}" aria-pressed="${category === activeCategory}">${escapeHTML(category)}</button>`).join("");
  const select = byId("product-category");
  const selected = select.value;
  select.innerHTML = CATEGORIES.map((category) => `<option value="${escapeHTML(category)}">${escapeHTML(category)}</option>`).join("");
  if (CATEGORIES.includes(selected)) select.value = selected;
}

function renderCatalog() {
  renderCategoryTabs();
  const shown = getVisibleProducts();
  byId("results-count").textContent = `${shown.length} ${shown.length === 1 ? "book" : "books"}`;
  byId("clear-filters").hidden = activeCategory === "All books" && !searchTerm;
  byId("empty-state").hidden = shown.length > 0;
  byId("product-grid").hidden = shown.length === 0;
  byId("product-grid").innerHTML = shown.map((product) => {
    const badge = product.level || product.category;
    const categoryLabel = product.category === "School Textbooks" ? product.level : product.category;
    return `<article class="product-card" data-product-id="${escapeHTML(product.id)}">
      <div class="product-art">
        ${productImageMarkup(product, "product-cover")}
        <span class="product-badge">${escapeHTML(badge)}</span>
        <button class="quick-add" type="button" data-add="${escapeHTML(product.id)}" aria-label="Add ${escapeHTML(product.title)} to your bag"${Number.isInteger(product.stock) && product.stock === 0 ? " disabled" : ""}>+</button>
      </div>
      <div class="product-info">
        <span class="product-kicker">${escapeHTML(categoryLabel)}</span>
        <h3>${escapeHTML(product.title)}</h3>
        <div class="product-subject">${escapeHTML(product.subject || product.description || "")}</div>
        ${Number.isInteger(product.stock) ? `<div class="stock-label${product.stock === 0 ? " out-of-stock" : ""}">${product.stock === 0 ? "Out of stock" : `${product.stock} in stock`}</div>` : ""}
        <div class="product-bottom"><span class="${product.price == null ? "price-request" : "product-price"}">${formatPrice(product.price)}</span><div class="product-manage" ${isManageMode ? "" : "hidden"}><button type="button" data-edit="${escapeHTML(product.id)}">Edit</button><button type="button" data-delete="${escapeHTML(product.id)}">Delete</button></div></div>
      </div>
    </article>`;
  }).join("");
}

let isManageMode = false;
function renderAll() {
  renderCatalog();
  renderCart();
  renderBrand();
}

function renderBrand() {
  const name = settings.name || "AWN Multitrade";
  const nameParts = name.trim().split(/\s+/);
  const logoName = `${escapeHTML(nameParts.shift() || "AWN")} <span>${escapeHTML(nameParts.join(" "))}</span>`;
  byId("brand-name").innerHTML = logoName;
  byId("footer-brand-name").innerHTML = logoName;
  [byId("brand-mark"), byId("footer-brand-mark")].forEach((mark) => {
    mark.querySelector("img").src = settings.logo || "awn logo/AWN logo.jpeg";
    mark.classList.add("has-logo");
    mark.classList.toggle("has-default-logo", !settings.logo);
  });
  const message = `Hello ${name}, I'd like to enquire about your books.`;
  const url = makeWhatsAppUrl(message, settings.phone || defaultWhatsAppNumber);
  byId("footer-whatsapp").href = url;
  byId("whatsapp-float").href = url;
  document.title = `${name} — Books for every bright future`;
}

function persistCatalog() {
  const saved = saveJSON(storage.catalog, products);
  renderAll();
  return saved;
}

function renderCart() {
  const items = cart.map((entry) => ({ ...entry, product: products.find((product) => product.id === entry.id) })).filter((entry) => entry.product);
  cart = items.map(({ id, quantity }) => ({ id, quantity }));
  const count = cart.reduce((sum, entry) => sum + entry.quantity, 0);
  byId("cart-count").textContent = String(count);
  byId("drawer-count").textContent = `(${count})`;
  byId("cart-empty").hidden = count > 0;
  byId("cart-items").hidden = count === 0;
  byId("cart-footer").hidden = count === 0;
  byId("cart-items").innerHTML = items.map(({ product, quantity }) => `
    <div class="cart-row">
      <div class="cart-thumb"><img src="${escapeHTML(product.image || svgCover(product))}" alt=""></div>
      <div><h3>${escapeHTML(product.title)}</h3><small>${escapeHTML(product.level || product.category)} · ${formatPrice(product.price)}</small>
        <div class="quantity-control"><button type="button" data-cart-change="${escapeHTML(product.id)}" data-delta="-1" aria-label="Remove one ${escapeHTML(product.title)}">−</button><span>${quantity}</span><button type="button" data-cart-change="${escapeHTML(product.id)}" data-delta="1" aria-label="Add one ${escapeHTML(product.title)}">+</button></div>
      </div>
      <span class="cart-row-price">${product.price == null ? "On request" : formatPrice(Number(product.price) * quantity)}</span>
    </div>`).join("");
  const total = items.reduce((sum, entry) => sum + (Number(entry.product.price) || 0) * entry.quantity, 0);
  const needsQuote = items.some((entry) => entry.product.price == null);
  byId("cart-subtotal").textContent = `${formatPrice(total)}${needsQuote ? " + items on request" : ""}`;
  saveJSON(storage.cart, cart);
}

function addToCart(id) {
  const product = products.find((item) => item.id === id);
  if (!product) return;
  const existing = cart.find((entry) => entry.id === id);
  if (Number.isInteger(product.stock) && (!product.stock || existing?.quantity >= product.stock)) {
    showToast(product.stock ? "Your bag already has all available copies of this book." : "This book is currently out of stock.");
    return;
  }
  if (existing) existing.quantity += 1;
  else cart.push({ id, quantity: 1 });
  renderCart();
  showToast(`${product.title} added to your bag.`);
}

function openCart() {
  byId("cart-drawer").classList.add("open");
  byId("cart-drawer").setAttribute("aria-hidden", "false");
  byId("drawer-scrim").hidden = false;
  document.body.classList.add("drawer-open");
  byId("cart-close").focus();
}

function closeCart() {
  byId("cart-drawer").classList.remove("open");
  byId("cart-drawer").setAttribute("aria-hidden", "true");
  byId("drawer-scrim").hidden = true;
  document.body.classList.remove("drawer-open");
}

function openProductEditor(product = null) {
  previewImage = product?.image || "";
  byId("product-dialog-title").textContent = product ? "Edit this book" : "Add a book";
  byId("product-id").value = product?.id || "";
  byId("product-title").value = product?.title || "";
  byId("product-category").value = product?.category || "School Textbooks";
  byId("product-level").value = product?.level || "";
  byId("product-price").value = product?.price ?? "";
  byId("product-stock").value = product?.stock ?? "";
  byId("product-subject").value = product?.subject || "";
  byId("product-description").value = product?.description || "";
  byId("product-image").value = "";
  showImagePreview();
  byId("product-dialog").showModal();
}

function showImagePreview() {
  byId("image-preview").hidden = !previewImage;
  if (previewImage) byId("image-preview-img").src = previewImage;
}

function showLogoPreview() {
  byId("logo-preview").hidden = !previewLogo;
  if (previewLogo) byId("logo-preview-img").src = previewLogo;
}

function readImage(file) {
  if (!file || !file.type.startsWith("image/")) {
    showToast("Please choose a valid image file.");
    return Promise.reject(new Error("The selected file is not an image."));
  }
  if (file.size > 12 * 1024 * 1024) {
    showToast("That image is too large. Choose an image under 12 MB.");
    return Promise.reject(new Error("The selected image exceeds the 12 MB upload limit."));
  }
  return new Promise((resolve, reject) => {
    const image = new Image();
    const objectUrl = URL.createObjectURL(file);
    image.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const scale = Math.min(1, 1200 / Math.max(image.naturalWidth, image.naturalHeight));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      const context = canvas.getContext("2d");
      if (!context) {
        reject(new Error("Your browser could not prepare this image."));
        return;
      }
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL("image/jpeg", .84));
    };
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("This image could not be opened. Try a JPG, PNG or WebP image."));
    };
    image.src = objectUrl;
  });
}

function announceImageError(error) {
  console.error("Image upload failed:", error);
  if (!document.querySelector(".toast.visible")) showToast(error.message || "Unable to upload this image.");
}

function setManageMode(enabled) {
  isManageMode = enabled;
  byId("catalog-manage").innerHTML = enabled ? "Done editing <span aria-hidden=\"true\">✓</span>" : "Manage books <span aria-hidden=\"true\">↗</span>";
  byId("catalog-manage").classList.toggle("is-managing", enabled);
  byId("add-book-open").hidden = !enabled;
  if (enabled) byId("catalog").scrollIntoView({ behavior: "smooth", block: "start" });
  renderCatalog();
}

function resetFilters() {
  activeCategory = "All books";
  searchTerm = "";
  byId("search-input").value = "";
  renderCatalog();
}

function normalizeProductId(title) {
  return `${title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 45)}-${Date.now().toString(36)}`;
}

function orderOnWhatsApp() {
  if (!cart.length) return;
  const lines = cart.map((entry) => {
    const product = products.find((item) => item.id === entry.id);
    return product ? `• ${product.title}${product.level ? ` (${product.level})` : ""} × ${entry.quantity} — ${formatPrice(product.price)}${product.price == null ? " each" : ""}` : "";
  }).filter(Boolean);
  const total = cart.reduce((sum, entry) => {
    const product = products.find((item) => item.id === entry.id);
    return sum + (Number(product?.price) || 0) * entry.quantity;
  }, 0);
  const hasQuote = cart.some((entry) => products.find((item) => item.id === entry.id)?.price == null);
  const message = `Hello ${settings.name || "AWN Multitrade"}! I'd like to place an order:\n\n${lines.join("\n")}\n\nSubtotal: ${formatPrice(total)}${hasQuote ? " (plus items priced on request)" : ""}\n\nPlease confirm availability and delivery.`;
  window.open(makeWhatsAppUrl(message, settings.phone || defaultWhatsAppNumber), "_blank", "noopener,noreferrer");
}

byId("year").textContent = String(new Date().getFullYear());
renderAll();

byId("search-input").addEventListener("input", (event) => {
  searchTerm = event.currentTarget.value;
  renderCatalog();
});

byId("sort-select").addEventListener("change", renderCatalog);

byId("category-tabs").addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  activeCategory = button.dataset.category;
  renderCatalog();
});

byId("product-grid").addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  if (button.dataset.add) addToCart(button.dataset.add);
  if (button.dataset.edit) openProductEditor(products.find((product) => product.id === button.dataset.edit));
  if (button.dataset.delete) {
    const product = products.find((item) => item.id === button.dataset.delete);
    if (!product || !window.confirm(`Delete "${product.title}" from your bookshop?`)) return;
    products = products.filter((item) => item.id !== product.id);
    cart = cart.filter((item) => item.id !== product.id);
    persistCatalog();
    showToast("Book removed from your bookshop.");
  }
});

byId("catalog-manage").addEventListener("click", () => {
  setManageMode(!isManageMode);
});
byId("add-book-open").addEventListener("click", () => openProductEditor(
  activeCategory === "All books" ? null : { category: activeCategory }
));

byId("category-tabs").addEventListener("dblclick", (event) => {
  const button = event.target.closest("[data-category]");
  if (!button || button.dataset.category === "All books") return;
  activeCategory = button.dataset.category;
  setManageMode(true);
  openProductEditor({ category: activeCategory });
});

$$(".collection-card").forEach((button) => button.addEventListener("click", () => {
  activeCategory = button.dataset.category;
  byId("catalog").scrollIntoView({ behavior: "smooth" });
  renderCatalog();
}));

byId("clear-filters").addEventListener("click", resetFilters);
byId("empty-clear").addEventListener("click", resetFilters);
byId("cart-open").addEventListener("click", openCart);
byId("cart-close").addEventListener("click", closeCart);
byId("drawer-scrim").addEventListener("click", closeCart);
byId("cart-continue").addEventListener("click", () => {
  closeCart();
  byId("catalog").scrollIntoView({ behavior: "smooth" });
});

byId("cart-items").addEventListener("click", (event) => {
  const button = event.target.closest("[data-cart-change]");
  if (!button) return;
  const entry = cart.find((item) => item.id === button.dataset.cartChange);
  if (!entry) return;
  const product = products.find((item) => item.id === entry.id);
  if (Number(button.dataset.delta) > 0 && Number.isInteger(product?.stock) && entry.quantity >= product.stock) {
    showToast("Your bag already has all available copies of this book.");
    return;
  }
  entry.quantity += Number(button.dataset.delta);
  if (entry.quantity <= 0) cart = cart.filter((item) => item.id !== entry.id);
  renderCart();
});

byId("checkout-button").addEventListener("click", orderOnWhatsApp);
byId("product-image").addEventListener("change", async (event) => {
  try {
    previewImage = await readImage(event.target.files[0]);
    showImagePreview();
  } catch (error) { announceImageError(error); }
});

byId("remove-image").addEventListener("click", () => {
  previewImage = "";
  byId("product-image").value = "";
  showImagePreview();
});

byId("product-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const id = byId("product-id").value || normalizeProductId(byId("product-title").value);
  const priceValue = byId("product-price").value;
  const stockValue = byId("product-stock").value;
  const existing = products.find((product) => product.id === id);
  const product = {
    id,
    title: byId("product-title").value.trim(),
    category: byId("product-category").value,
    level: byId("product-level").value.trim(),
    subject: byId("product-subject").value.trim(),
    price: priceValue === "" ? null : Number(priceValue),
    stock: stockValue === "" ? null : Number(stockValue),
    description: byId("product-description").value.trim(),
    image: previewImage,
    color: existing?.color || ["#4169e1", "#a86d4e", "#526e80", "#927b47"][products.length % 4]
  };
  if (!product.title || product.price !== null && (!Number.isFinite(product.price) || product.price < 0)) {
    showToast("Add a title and a valid price, or leave price blank.");
    return;
  }
  if (existing) products = products.map((item) => item.id === id ? product : item);
  else products.unshift(product);
  if (!persistCatalog()) return;
  byId("product-dialog").close();
  showToast(existing ? "Book details saved." : "New book added to your bookshop.");
});

$$(".dialog-close").forEach((button) => button.addEventListener("click", () => button.closest("dialog").close()));
$$("dialog").forEach((dialog) => dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
}));

byId("settings-open").addEventListener("click", () => {
  byId("settings-name").value = settings.name || "AWN Multitrade";
  byId("settings-phone").value = settings.phone || "";
  previewLogo = settings.logo || "";
  byId("logo-image").value = "";
  showLogoPreview();
  byId("settings-dialog").showModal();
});

byId("logo-image").addEventListener("change", async (event) => {
  try {
    previewLogo = await readImage(event.target.files[0]);
    showLogoPreview();
  } catch (error) { announceImageError(error); }
});

byId("remove-logo").addEventListener("click", () => {
  previewLogo = "";
  byId("logo-image").value = "";
  showLogoPreview();
});

byId("settings-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const phone = byId("settings-phone").value.replace(/\D/g, "");
  if (phone && (phone.length < 10 || phone.length > 15)) {
    showToast("Enter a valid WhatsApp number with its country code.");
    byId("settings-phone").focus();
    return;
  }
  const nextSettings = { name: byId("settings-name").value.trim() || "AWN Multitrade", phone, logo: previewLogo };
  if (!saveJSON(storage.settings, nextSettings)) return;
  settings = nextSettings;
  renderBrand();
  byId("settings-dialog").close();
  showToast("Store settings saved.");
});

byId("reset-catalog").addEventListener("click", () => {
  if (!window.confirm("Restore the original AWN Multitrade book list? Your custom books and edits will be removed.")) return;
  products = structuredClone(initialProducts);
  cart = [];
  activeCategory = "All books";
  searchTerm = "";
  byId("search-input").value = "";
  if (!persistCatalog()) return;
  byId("settings-dialog").close();
  showToast("Original book list restored.");
});

document.addEventListener("keydown", (event) => {
  if (event.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName) && !byId("product-dialog").open && !byId("settings-dialog").open) {
    event.preventDefault();
    byId("search-input").focus();
  }
  if (event.key === "Escape") closeCart();
});
