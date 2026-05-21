
import { addToCart2, getRecipeById, getAllCartItems } from "./APICall.js";
const params = new URLSearchParams(window.location.search);
const cartBtn = document.getElementById("cartbtn");
const selectQty = document.getElementById("qty-select");
const mainIMG = document.getElementById("main-img");
const titleBlock = document.getElementById("recipe-title");
const descBlock = document.getElementById("description");
const vegNonVegLogo = document.getElementById("veg-nonveg-logo");
const disc = document.getElementById("discount");
const mrpBlock = document.getElementById("mrp");
const spBlock = document.getElementById("sp");
const ingredBlock = document.getElementById("ingredients");
const badgeContainer = document.getElementById("badge-container");
const addonSelectDiv = document.getElementById("addon-select");
const addonContainer = document.getElementById("addon-container");

const id = params.get("id");
let alreadyAdded = true;

function renderRecipeWithData(recipe) {
  mainIMG.src = `/images/food-images/${recipe.img_src}`;

  titleBlock.textContent = recipe.title;
  descBlock.textContent = recipe.description;
  vegNonVegLogo.src = recipe.isVeg ? "/images/others/veg-logo.webp" : "/images/others/non-veg-logo.webp";

  disc.textContent = `${recipe.discount}% OFF`;
  recipe.discount === 0 ? disc.classList.add("d-none") : "";
  mrpBlock.textContent = `₹${recipe.mrp_price}`;
  const sellingPrice = recipe.mrp_price - (recipe.mrp_price * recipe.discount) / 100;
  spBlock.textContent = `₹${sellingPrice}`;

  /* ================= INGREDIENTS ================= */

  ingredBlock.innerHTML =
    recipe.ingredients.map(ing => `<li>${ing}</li>`).join("");

  /* ================= TAG BADGES ================= */



  badgeContainer.innerHTML = recipe.tags
    .map(tag => {
      let badgeClass = "bg-primary";
      if (tag === "veg") badgeClass = "bg-success";
      else if (tag === "spicy" || tag === "sweet")
        badgeClass = "bg-warning text-dark";
      else if (tag === "non-veg") badgeClass = "bg-danger";

      return `<span class="badge mx-1 ${badgeClass}">${tag}</span>`;
    })
    .join("");
  /* ================= ADDONS (CHECKBOX LIST) ================= */


  const addonLabel = document.createElement("label");
  addonLabel.className = "fw-bold mb-1";
  addonLabel.textContent = "Add-ons";
  addonSelectDiv.appendChild(addonLabel);

  recipe.addon.forEach(item => {
    const addonRow = document.createElement("div");
    addonRow.className =
      "d-flex justify-content-between align-items-center border rounded px-3 py-2 mb-2";
    addonRow.innerHTML = `
  <div>
  <span class="fw-semibold">${item.title}</span>
  <span class="fw-bold bg-success text-white px-2 py-1 rounded ms-2"> ₹${item.price}</span>
  </div>
<div class="d-flex align-items-center gap-2">
<button class="btn btn-outline-secondary btn-sm minus" data-id="${item.id}" disabled="">−</button>
<span class="fw-semibold px-2 addon-qty-disp" data-id="${item.id}">0</span>
<button class="btn btn-outline-secondary btn-sm plus" data-id="${item.id}" >+</button>
</div>`;
    addonSelectDiv.appendChild(addonRow);
  });
}

async function getRecipeDetail() {
  const recipe = await getRecipeById(id);
  recipe.addon.forEach(eachadon => eachadon.qty = 0);
  updateAfterCartItemAdd(recipe.id);
  renderRecipeWithData(recipe);
  recipe.addon.forEach(item => console.log(item));
  addEventListeners(recipe);

}
function createAddonTag(id, title, qty) {
  const addonTagDiv = document.createElement("div");
  addonTagDiv.className = "col-12 col-sm-6 col-md-4 col-lg-2 m-3 position-relative";
  addonTagDiv.id = `tagid${id}`;

  const addonInnerDiv = document.createElement("div");
  addonInnerDiv.className =
    "addon-tag d-flex align-items-center justify-content-center p-3 border rounded h-100 fw-bold text-center text-white";
  addonInnerDiv.textContent = title;

  const plusSpan = document.createElement("span");
  plusSpan.id = `plus${id}`;
  plusSpan.className =
    "plus-span position-absolute start-100 top-50 fw-bold fs-5 translate-middle badge rounded-pill bg-success";
  plusSpan.textContent = `X${qty}`;

  addonTagDiv.appendChild(addonInnerDiv);
  addonTagDiv.appendChild(plusSpan);

  return addonTagDiv;
}
function removeAddonTag(id) {
  const el = document.getElementById(`tagid${id}`);
  if (el) {
    el.remove();
  }
}
function updateAddOnTag(id, qty) {
  console.log(qty);
  const el = document.getElementById(`plus${id}`);
  if (el) {
    el.textContent = `X${qty}`;
  }
}
function addEventListeners(item) {


  item.addon.forEach(addonItem => {
    let qty = 0;
    console.log(addonItem);
    const plusBtns = document.querySelectorAll(".plus");
    const minusBtns = document.querySelectorAll(".minus");
    const qtySpans = document.querySelectorAll(".addon-qty-disp");
    const plusBtn = Array.from(plusBtns)
      .find(plus => Number(plus.getAttribute("data-id")) === addonItem.id);
    const minusBtn = Array.from(minusBtns)
      .find(minus => Number(minus.getAttribute("data-id")) === addonItem.id);
    const qtySpan = Array.from(qtySpans)
      .find(qtySpan => Number(qtySpan.getAttribute("data-id")) === addonItem.id);

    plusBtn.addEventListener("click", () => {
      qty++;
      addonItem.qty = qty;
      qtySpan.textContent = qty;
      minusBtn.disabled = false;

      if (qty === 1) {
        console.log("creating for id:" + addonItem.id);
        addonContainer.appendChild(createAddonTag(addonItem.id, addonItem.title, qty));
      }
      else if (qty > 1) {
        updateAddOnTag(addonItem.id, qty);
        console.log("after plus");
      }

    });

    minusBtn.addEventListener("click", () => {
      if (qty === 0) return;
      item.qty = qty;
      qty--;
      qtySpan.textContent = qty;

      if (qty === 0) {
        console.log("removing");
        minusBtn.disabled = true;
        removeAddonTag(addonItem.id);
      }
      else if (qty > 0) {
        updateAddOnTag(addonItem.id, qty);
      }
    });
  });
  cartBtn.addEventListener("click", () => {
    console.log(recipe.addon);
    if (alreadyAdded) {//reverse logic
      addToCart2(recipe.id, recipe.title, recipe.isVeg, recipe.mrp_price, recipe.discount, recipe.addon, selectQty, recipe.img_src);
    }
    else {
      window.location.href = `/cart.html`;
    }
  });
}

async function updateAfterCartItemAdd(itemId) {
  const cartitems = await getAllCartItems();

  if (cartitems.some(item => item.itemId === itemId)) {
    alreadyAdded = false;
    cartBtn.className = "btn btn-outline-success fw-bold border-5 px-4 w-100 my-3";
    cartBtn.innerHTML = `
     <svg
    xmlns="http://www.w3.org/2000/svg"
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <circle cx="9" cy="21" r="1"></circle>
    <circle cx="20" cy="21" r="1"></circle>
    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
    <path d="M12 9l3 3 6-6" stroke="#28a745" stroke-width="3.5"></path>
  </svg>
  GO TO CART
    `;
  }
}

getRecipeDetail();



