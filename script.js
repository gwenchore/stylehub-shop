/* =====================================================
   1) OWNER CONTACT  ← fill these in with YOUR details
   -----------------------------------------------------
   telegram : your Telegram username, without the @   (e.g. "stylehub_kh")
   whatsapp : your number with country code, digits only (e.g. "85512345678")
   phone    : your phone number                        (e.g. "+85512345678")
   Leave a value as "" if you don't use it.
   ===================================================== */
const OWNER = {
  telegram: "",
  whatsapp: "",
  phone: ""
};

/* =====================================================
   2) PRODUCTS
   ===================================================== */
const SIZES = ["S", "M", "L", "XL"];

const products = [
  { id: 1,  name: "Red Zip Jacket + Olive Baggy Pants",   price: 38, category: "Streetwear",   image: "images/y2k.jpg" },
  { id: 2,  name: "Autumn Vest + Cardigan Set",           price: 42, category: "Cozy Layers",  image: "images/attum_set.jpg" },
  { id: 3,  name: "Navy Cable Sweater + Deep Blue Jeans", price: 45, category: "Cozy Layers",  image: "images/baggyset.jpg" },
  { id: 4,  name: "Green Striped Polo + Light Jeans",     price: 36, category: "Streetwear",   image: "images/cortis.jpg" },
  { id: 5,  name: "Navy Cardigan + Tulle Top Set",        price: 40, category: "Girly",        image: "images/girlyset.jpg" },
  { id: 6,  name: "Blue Striped Polo + Cream Bermudas",   price: 34, category: "Girly",        image: "images/jort.jpg" },
  { id: 7,  name: "Plaid Shirt + Parachute Pants",        price: 35, category: "Streetwear",   image: "images/pant.jpg" },
  { id: 8,  name: "Yellow Knit Polo + Cargo Pants",       price: 44, category: "Streetwear",   image: "images/shirt.jpg" },
  { id: 9,  name: "Mint Tank + Charm Denim Shorts",       price: 32, category: "Girly",        image: "images/star.jpg" },
  { id: 10, name: "Retro Track Jacket + Star Jeans",      price: 46, category: "Streetwear",   image: "images/streetwearset.jpg" },
  { id: 11, name: "Orange Knit Sweater + Plaid Scarf",    price: 39, category: "Cozy Layers",  image: "images/summer.jpg" },
  { id: 12, name: "Wool Coat + Striped Scarf Set",        price: 58, category: "Cozy Layers",  image: "images/winter.jpg" },
  { id: 13, name: "Olive Work Jacket + Straight Jeans",   price: 48, category: "Cozy Layers",  image: "images/workset.jpg" },
  { id: 14, name: "Black Puff-Sleeve Top + Polka Dot Skirt", price: 41, category: "Girly",     image: "images/black.jpg" },
  { id: 15, name: "Cable Knit Zip Cardigan (Navy / Cream)",  price: 47, category: "Cozy Layers", image: "images/sweater.jpg" },
  { id: 16, name: "Grey Knit Vest + Black Midi Skirt",       price: 43, category: "Cozy Layers", image: "images/loose.jpg" },
  { id: 17, name: "Blue Shirt + Wide Grey Pants",            price: 45, category: "Streetwear",  image: "images/blue.jpg" },
  { id: 18, name: "Mint V-Neck Sweater + Check Skirt",       price: 40, category: "Girly",       image: "images/green.jpg" },
  { id: 19, name: "Yellow Graphic Tee + Navy Parachute Pants", price: 37, category: "Streetwear", image: "images/yellow.jpg" },
  { id: 20, name: "Grey Stripe Zip Hoodie",                  price: 36, category: "Streetwear",  image: "images/hoodie.jpg" }
];

/* =====================================================
   3) HELPERS
   ===================================================== */
const $ = id => document.getElementById(id);
const money = n => "$" + n.toFixed(2);
const getProduct = id => products.find(p => p.id === id);

const CART_KEY = "stylehub-cart";
let cart = loadCart();
let activeCategory = "All";
let searchText = "";

function loadCart() {
  try {
    const data = JSON.parse(localStorage.getItem(CART_KEY));
    if (!Array.isArray(data)) return [];
    // keep only items whose product still exists
    return data.filter(i => getProduct(i.id) && i.qty > 0);
  } catch (e) {
    return [];
  }
}

function saveCart() {
  try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) { /* storage blocked: cart just won't persist */ }
}

const cartTotal = () => cart.reduce((sum, i) => sum + getProduct(i.id).price * i.qty, 0);
const cartCount = () => cart.reduce((n, i) => n + i.qty, 0);

let toastTimer;
function toast(message) {
  const el = $("toast");
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (e) {
    const box = document.createElement("textarea");
    box.value = text;
    document.body.appendChild(box);
    box.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch (err) { /* ignore */ }
    box.remove();
    return ok;
  }
}

/* =====================================================
   4) SHOP: product cards, filters, search
   ===================================================== */
function showProducts() {
  const q = searchText.trim().toLowerCase();
  const list = products.filter(p =>
    (activeCategory === "All" || p.category === activeCategory) &&
    p.name.toLowerCase().includes(q)
  );

  $("product-grid").innerHTML = list.map(p => `
    <article class="product-card">
      <img src="${p.image}" alt="${p.name}" loading="lazy">
      <h3>${p.name}</h3>
      <p class="price">${money(p.price)}</p>
      <select class="size-select" aria-label="Size for ${p.name}">
        ${SIZES.map(s => `<option value="${s}" ${s === "M" ? "selected" : ""}>Size ${s}</option>`).join("")}
      </select>
      <button type="button" class="add-btn" data-id="${p.id}">Add to cart</button>
    </article>
  `).join("");

  $("empty-msg").hidden = list.length > 0;
}

function setupFilters() {
  const bar = $("filters");
  const categories = ["All", ...new Set(products.map(p => p.category))];

  bar.innerHTML = categories
    .map(c => `<button type="button" class="filter-btn ${c === "All" ? "active" : ""}" data-category="${c}">${c}</button>`)
    .join("");

  bar.addEventListener("click", e => {
    if (!e.target.matches(".filter-btn")) return;
    activeCategory = e.target.dataset.category;
    bar.querySelectorAll(".filter-btn").forEach(b => b.classList.toggle("active", b === e.target));
    showProducts();
  });

  $("search").addEventListener("input", e => {
    searchText = e.target.value;
    showProducts();
  });

  $("product-grid").addEventListener("click", e => {
    const btn = e.target.closest(".add-btn");
    if (!btn) return;
    const size = btn.closest(".product-card").querySelector(".size-select").value;
    addToCart(Number(btn.dataset.id), size);
  });
}

/* =====================================================
   5) CART
   ===================================================== */
function addToCart(id, size) {
  const existing = cart.find(i => i.id === id && i.size === size);
  if (existing) existing.qty += 1;
  else cart.push({ id, size, qty: 1 });
  saveCart();
  renderCart();
  toast(`Added to cart 🛍 (${getProduct(id).name}, size ${size})`);
}

function changeQty(index, delta) {
  const item = cart[index];
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart.splice(index, 1);
  saveCart();
  renderCart();
}

function removeItem(index) {
  cart.splice(index, 1);
  saveCart();
  renderCart();
}

function clearCart() {
  cart = [];
  saveCart();
  renderCart();
}

function renderCart() {
  $("cart-count").textContent = cartCount();
  $("cart-total").textContent = money(cartTotal());

  if (cart.length === 0) {
    $("cart-items").innerHTML = `<p class="cart-empty">Your cart is empty 🛍<br>Add something pretty!</p>`;
  } else {
    $("cart-items").innerHTML = cart.map((item, index) => {
      const p = getProduct(item.id);
      return `
        <div class="cart-item">
          <img src="${p.image}" alt="${p.name}">
          <div class="cart-info">
            <h4>${p.name}</h4>
            <p>Size ${item.size} · ${money(p.price)}</p>
            <div class="qty">
              <button type="button" class="qty-btn" data-action="dec" data-index="${index}" aria-label="Less">−</button>
              <span>${item.qty}</span>
              <button type="button" class="qty-btn" data-action="inc" data-index="${index}" aria-label="More">+</button>
              <button type="button" class="remove-btn" data-action="remove" data-index="${index}">Remove</button>
            </div>
          </div>
          <strong>${money(p.price * item.qty)}</strong>
        </div>`;
    }).join("");
  }

  $("checkout-btn").disabled = cart.length === 0;
  $("clear-btn").disabled = cart.length === 0;
}

function openCart() {
  $("cart-panel").classList.add("open");
  $("overlay").hidden = false;
}

function closeCart() {
  $("cart-panel").classList.remove("open");
  $("overlay").hidden = true;
}

function setupCart() {
  $("cart-btn").addEventListener("click", openCart);
  $("close-cart").addEventListener("click", closeCart);
  $("overlay").addEventListener("click", closeCart);
  $("clear-btn").addEventListener("click", clearCart);

  $("cart-items").addEventListener("click", e => {
    const btn = e.target.closest("[data-action]");
    if (!btn) return;
    const index = Number(btn.dataset.index);
    if (btn.dataset.action === "inc") changeQty(index, 1);
    if (btn.dataset.action === "dec") changeQty(index, -1);
    if (btn.dataset.action === "remove") removeItem(index);
  });
}

/* =====================================================
   6) CHECKOUT: build the order message and send it to the owner
   ===================================================== */
function buildOrderMessage() {
  const lines = cart.map((item, i) => {
    const p = getProduct(item.id);
    return `${i + 1}. ${p.name} (Size ${item.size}) x${item.qty} = ${money(p.price * item.qty)}`;
  });

  return [
    "New order from StyleHub 🛍",
    "",
    `Name: ${$("cust-name").value.trim()}`,
    `Phone: ${$("cust-phone").value.trim()}`,
    `Address/Note: ${$("cust-address").value.trim() || "-"}`,
    "",
    ...lines,
    "",
    `Total: ${money(cartTotal())}`
  ].join("\n");
}

function updatePreview() {
  $("order-preview").textContent = buildOrderMessage();
}

function validateForm() {
  if (cart.length === 0) return "Your cart is empty.";
  if ($("cust-name").value.trim().length < 2) return "Please enter your name.";
  if (!/^[0-9+\s-]{6,}$/.test($("cust-phone").value.trim())) return "Please enter a valid phone number.";
  return "";
}

function showError(message) {
  const el = $("form-error");
  el.textContent = message;
  el.hidden = !message;
}

function openCheckout() {
  if (cart.length === 0) return;
  closeCart();
  showError("");
  updatePreview();
  $("checkout-modal").hidden = false;
  $("cust-name").focus();
}

function closeCheckout() {
  $("checkout-modal").hidden = true;
}

function sendOrder(channel) {
  const error = validateForm();
  showError(error);
  if (error) return;

  const message = buildOrderMessage();

  if (channel === "whatsapp") {
    window.open(`https://wa.me/${OWNER.whatsapp}?text=${encodeURIComponent(message)}`, "_blank", "noopener");
    toast("Opening WhatsApp… press Send to place your order 💌");
  } else if (channel === "telegram") {
    copyText(message);
    window.open(`https://t.me/${OWNER.telegram}`, "_blank", "noopener");
    toast("Order copied! Paste it in the Telegram chat 💌");
  } else {
    copyText(message).then(ok =>
      toast(ok ? "Order copied! Paste it to the owner 💌" : "Couldn't copy. Please select the text and copy it."));
  }
}

function setupCheckout() {
  const buttons = [];
  if (OWNER.telegram) buttons.push(`<button type="button" data-send="telegram">Send order via Telegram</button>`);
  if (OWNER.whatsapp) buttons.push(`<button type="button" data-send="whatsapp">Send order via WhatsApp</button>`);
  buttons.push(`<button type="button" class="secondary" data-send="copy">Copy order message</button>`);
  $("send-buttons").innerHTML = buttons.join("");

  $("checkout-btn").addEventListener("click", openCheckout);
  $("close-checkout").addEventListener("click", closeCheckout);
  $("checkout-modal").addEventListener("click", e => {
    if (e.target === $("checkout-modal")) closeCheckout();
  });
  ["cust-name", "cust-phone", "cust-address"].forEach(id => $(id).addEventListener("input", updatePreview));
  $("send-buttons").addEventListener("click", e => {
    const btn = e.target.closest("[data-send]");
    if (btn) sendOrder(btn.dataset.send);
  });
}

/* =====================================================
   7) CONTACT section
   ===================================================== */
function setupContact() {
  const links = [];
  if (OWNER.telegram) links.push(`<a class="contact-btn" href="https://t.me/${OWNER.telegram}" target="_blank" rel="noopener">Telegram</a>`);
  if (OWNER.whatsapp) links.push(`<a class="contact-btn" href="https://wa.me/${OWNER.whatsapp}" target="_blank" rel="noopener">WhatsApp</a>`);
  if (OWNER.phone)    links.push(`<a class="contact-btn" href="tel:${OWNER.phone}">Call ${OWNER.phone}</a>`);

  $("contact-links").innerHTML = links.length ? links.join("") : "<p>Contact details coming soon 💌</p>";
}

/* =====================================================
   8) START
   ===================================================== */
document.addEventListener("keydown", e => {
  if (e.key !== "Escape") return;
  closeCheckout();
  closeCart();
});

showProducts();
setupFilters();
setupCart();
setupCheckout();
setupContact();
renderCart();
