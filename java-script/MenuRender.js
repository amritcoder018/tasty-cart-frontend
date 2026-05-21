import { changeFavStatus } from "./APICall.js";
import {findMatches,filterRecipes} from "./SearchFilterLogic.js";
const cardBox = document.getElementById("card-box");
const searchFilterRemark = document.getElementById("filter-search-remarks");
const showAllbtn = document.getElementById("show-all-btn");
const filterMinPrice = document.getElementById("minPrice");
const filterMaxPrice = document.getElementById("maxPrice");
const categoryFilterCheckboxes = document.getElementsByClassName("category");
const cuisineFilterCheckboxes = document.getElementsByClassName("cuisine");
const vegNonVegFilterCheckboxes = document.getElementsByClassName("veg-nonveg");
const sortingRadioBtn = document.getElementsByClassName("sorting");
const otherTagsCheckboxes = document.getElementsByClassName("tag");
const discountFrom = document.getElementById("discount-from");
const discountDisp = document.getElementById("discount-disp");
const filterBadge = document.getElementById("filter-count");

export function scrollToTop() {
  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}
function showAllBtnAndFilterRemarkTextUpdate(finalLen, initLen) {
  if (finalLen !== initLen) {
    if (showAllbtn.classList.contains("d-none")) {
      showAllbtn.classList.remove("d-none");
    }
    searchFilterRemark.textContent = `Below is the available recepies after applying filter`;
  } else {
    showAllbtn.classList.add("d-none");
    searchFilterRemark.textContent = `All available food items are listed below:`;
  }
}
function updateFilterCountBadge(filterObj) {
  console.log(filterObj);
  let count = 0;
  if (filterObj.category.length > 0)
    count++;

  if (filterObj.cuisine.length > 0)
    count++;

  if (filterObj.tags.length > 0)
    count++;

  if (filterObj.isVeg !== "")
    count++;

  if (filterObj.sort !== "")
    count++;

  if (filterObj.priceMin !== 0 || filterObj.priceMax !== 10000 || filterObj.disc !== 0) {
    count++;
  }

  if (count > 0) {
    filterBadge.classList.remove("d-none");
    filterBadge.textContent = count;
  }
  else {
    if (!filterBadge.classList.contains("d-none"))
      filterBadge.classList.add("d-none");
  }
}


function clearCardContainer() {
  const cardBox = document.getElementById("card-box");
  cardBox.innerHTML = "";
}
function alotColorForTag(tag) {
  switch (tag) {
    case "spicy":
      return `bg-danger`;
      break;
    case "cold":
      return `bg-primary`;
      break;
    case "drink":
      return `bg-secondary text-white`;
      break;
    case "sweet":
      return `bg-warning text-dark`;
      break;
    case "salty":
      return `bg-dark`;
      break;
    case "popular":
      return `bg-success`;
      break;
    default:
      return `bg-secondary text-warning`;
      break;
  }

}

export function renderCards(receipes) {
  clearCardContainer();
  receipes.forEach(receipe => renderACard(receipe.id, receipe.title, receipe.isVeg, receipe.isFav, receipe.img_src, receipe.mrp_price, receipe.discount, receipe.tags));
}

function renderACard(id, title, isveg, isFav, img_src, price, discount, tags) {
  const finalPrice = price - (price * discount) / 100;
  const cardOuterDiv = document.createElement("div");
  cardOuterDiv.className = "col-12 col-sm-6 col-md-4 col-lg-3";

  cardOuterDiv.innerHTML = `
    <div class="card menu-card shadow mx-auto h-100">
      
      <!-- IMAGE -->
    <div class="position-relative img-hover-wrapper">

  <span class="badge bg-danger position-absolute top-0 start-0 m-3 z-1 ${discount==0?"d-none":""}">
    ${discount}% OFF
  </span>

  <span class="badge position-absolute top-0 end-0 m-2 z-1">
   
   <i class="fa-solid fs-3 fa-heart heart-badge p-1 rounded-pill ${isFav ? "added" : ""}" id="fav-heart-${id}"></i>
  </span>

  <img src="/images/food-images/${img_src}" alt="${title}" class="card-img-top food-img p-2 z-0">
</div>


      <!-- BODY -->
      <div class="card-body d-flex flex-column">
      <div class="d-flex justify-space-between align-items-center">
        <h5 class="card-title fw-semibold">${title}</h5>
         <img src="/images/others/${isveg ? `veg-logo.webp` : `non-veg-logo.webp`}" width="50px" height="50px" alt="${title}" class="p-2 my-auto">
</div>
        <!-- BADGES -->
        <div class="mb-2">
        ${tags.map(tag => {
    return `<span class="badge ${alotColorForTag(tag)} me-1">${tag}</span>`
  }).join("")}

          <!-- PRICE -->
          <div class="d-flex align-items-center mt-2">
            <span class="text-muted small text-decoration-line-through">
              ₹${price}
            </span>
            <span class="fw-bold mx-2">₹${finalPrice}</span>
          </div>
        </div>

        <!-- FOOTER -->
        <div class="mt-auto">
          <div class="mb-2 d-flex align-items-center">
            <p class="me-2 mb-0">Quantity</p>
            <select class="form-select form-select-sm fw-bold qty-select" id="qty-${id}" data-id="${id}">
              ${Array.from({ length: 10 }, (_, i) =>
    `<option value="${i + 1}">${i + 1}</option>`
  ).join("")}
            </select>
          </div>

          <button class="btn btn-sm fw-semibold w-100 mt-2 cart-btn" id="cart-btn-${id}" data-id="${id}">
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  `;

  // cardOuterDiv.addEventListener("click", () => {
  //   window.location.href = `/recepieDetail.html?id=${id}`;
  // });



  cardBox.appendChild(cardOuterDiv);
  
  const heart = document.getElementById(`fav-heart-${id}`);

  heart.addEventListener("mouseenter", () => {
    if (heart.classList.contains("added"))
      heart.classList.add("heart-active-added");
    else
      heart.classList.add("heart-active");
  });

  heart.addEventListener("mouseleave", () => {
    if (heart.classList.contains("added"))
      heart.classList.remove("heart-active-added");
    else
      heart.classList.remove("heart-active");
  });
  heart.addEventListener("click", (e) => {
    e.stopPropagation();
    changeFavStatus(id, !isFav);
  });
  const cardCartbtn = document.getElementById(`cart-btn-${id}`);
  
}

export function renderSearchResultCards(input, recipes) {
  const result = findMatches(input, recipes);
  if (input) {
    showAllbtn.classList.remove("d-none");
    searchFilterRemark.textContent = result.matches.length === 0 ? `No search result found` : ((result.error === 0) ? `Here are some matching results` : `Do you mean something from below?`);
  }
  else {
    showAllbtn.classList.add("d-none");
  }
  renderCards(result.matches);
  console.log(result);
}

export function applyFilter(recipes) {
  console.log("dddd");
  let result;
  let filterObj = {
    priceMin: 0,
    priceMax: 100000,
    category: [],
    cuisine: [],
    tags: [],
    isVeg: "",
    sort: "",
    disc: 0
  }
  filterObj.priceMin = filterMinPrice.value === "" ? 0 : filterMinPrice.value;
  filterObj.priceMax = filterMaxPrice.value === "" ? 10000 : filterMaxPrice.value;
  filterObj.disc = Number(discountFrom.value);
  Array.from(categoryFilterCheckboxes)
    .filter(categoryElement => categoryElement.checked)
    .forEach(categoryElement => filterObj.category.push(categoryElement.value));

  Array.from(otherTagsCheckboxes)
    .filter(tagElement => tagElement.checked)
    .forEach(tagElement => filterObj.tags.push(tagElement.value));

  Array.from(cuisineFilterCheckboxes)
    .filter(cuisineElement => cuisineElement.checked)
    .forEach(cuisineElement => filterObj.cuisine.push(cuisineElement.value));

  Array.from(vegNonVegFilterCheckboxes)
    .filter(vnElement => vnElement.checked)
    .forEach(vnElement => filterObj.isVeg = vnElement.value);

  Array.from(sortingRadioBtn)
    .filter(sortElement => sortElement.checked)
    .forEach(sortElement => filterObj.sort = sortElement.value);

  result = filterRecipes(recipes,filterObj);
  updateFilterCountBadge(filterObj);
  showAllBtnAndFilterRemarkTextUpdate(result.length, recipes.length);
  renderCards(result);
  scrollToTop();
}
export function urlParamFilter() {
  const params = new URLSearchParams(window.location.search);
  const filter = params.get("filter");
  let val = params.get("name") || "";
  val = val.replaceAll('_', ' ');
  switch (filter) {
    case "category":
      Array.from(categoryFilterCheckboxes)
        .find(cat => cat.value === val).checked = true;
      applyFilter();
      break;
    case "cuisine":
      Array.from(cuisineFilterCheckboxes)
        .find(cui => cui.value === val).checked = true;
      applyFilter();
      break;
    case "sub-category":
      renderSearchResultCards(val, globalrecepie);
      break;
    case "discount":
      discountFrom.value = Number(val);
      discountDisp.textContent = ` ${val}%`;
      applyFilter();
      break;
    case "tags":
        Array.from(otherTagsCheckboxes)
    .find(tag=>tag.value===val).checked= true;
    applyFilter();
    break;
  }

  return filter;
}
export function shiftComponentOnNavBarResize(){
const header333 = document.getElementById("mainHeader");
const subSticky = document.getElementById("subSticky");

new ResizeObserver(entries => {
  for (const entry of entries) {
    const height = entry.contentRect.height;
    subSticky.style.top = `${height}px`;
  }
}).observe(header333);
}

export default renderCards;