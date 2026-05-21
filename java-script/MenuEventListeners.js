import { predictValue } from "./SearchFilterLogic.js";
import { addToCart } from "./APICall.js";
import { renderSearchResultCards, scrollToTop, applyFilter } from "./MenuRender.js";

const showAllbtn = document.getElementById("show-all-btn");
const categoryFilterCheckboxes = document.getElementsByClassName("category");
const cuisineFilterCheckboxes = document.getElementsByClassName("cuisine");
const vegNonVegFilterCheckboxes = document.getElementsByClassName("veg-nonveg");
const sortingRadioBtn = document.getElementsByClassName("sorting");
const otherTagsCheckboxes = document.getElementsByClassName("tag");
const filterMinPrice = document.getElementById("minPrice");
const filterMaxPrice = document.getElementById("maxPrice");
const filterApply = document.getElementById("applyFilters");
const filterPanel = document.getElementById("filterPanel");
const search = document.getElementById("search-bar");
const searchBtn = document.getElementById("search-btn");
const filterResetBtns = document.querySelectorAll(".reset-filter");
const discountFrom = document.getElementById("discount-from");
const discountDisp = document.getElementById("discount-disp");
const arrowToggle = document.getElementById("arrow-toggle");
const filterbtn = document.getElementById("filter-btn");
const cartBtns = document.getElementsByClassName("cart-btn");

let timer = null;
let oldvalue = search.value;

function filterPanelToggleDisplay() {
    const bsCollapse = bootstrap.Collapse.getOrCreateInstance(filterPanel);
    bsCollapse.hide();
    arrowToggle.innerHTML = `<i class="fa-solid fa-angles-down"></i>`;
}

function filterPanelResetBtnsEvents(recipes) {
    filterResetBtns.forEach(resetBtn => {
        const type = resetBtn.getAttribute("data-filter");
        resetBtn.addEventListener("click", () => {
            switch (type) {
                case "price-range":
                    filterMaxPrice.value = "";
                    filterMinPrice.value = "";
                    discountFrom.value = 0;
                    discountDisp.textContent = ` 0%`;
                    break;
                case "sorting":

                    Array.from(sortingRadioBtn).forEach(sortElement => {
                        sortElement.checked = false;
                    });
                    break;
                case "veg-nonveg":
                    Array.from(vegNonVegFilterCheckboxes).forEach(vnElement => {
                        vnElement.checked = false;
                    });
                    break;
                case "cuisine":
                    Array.from(cuisineFilterCheckboxes).forEach(cuisineElement => {
                        cuisineElement.checked = false;
                    });
                    break;
                case "category":

                    Array.from(categoryFilterCheckboxes).forEach(categoryElement => {
                        categoryElement.checked = false;
                    });
                    break;
                case "tags":
                    Array.from(otherTagsCheckboxes).forEach(tagElement => {
                        tagElement.checked = false;
                    });
                    break;
                default:
                    Array.from(categoryFilterCheckboxes).forEach(categoryElement => {
                        categoryElement.checked = false;
                    });
                    Array.from(cuisineFilterCheckboxes).forEach(cuisineElement => {
                        cuisineElement.checked = false;
                    }); Array.from(vegNonVegFilterCheckboxes).forEach(vnElement => {
                        vnElement.checked = false;
                    });
                    Array.from(sortingRadioBtn).forEach(sortElement => {
                        sortElement.checked = false;
                    });
                    filterMaxPrice.value = "";
                    filterMinPrice.value = "";
                    discountFrom.value = 0;
                    discountDisp.textContent = ` 0%`;
                    filterPanelToggleDisplay(true);
                    break;
            }
            applyFilter(recipes);
        });
    });
}

function searchEvents(recipes) {
    searchBtn.addEventListener("click", () => {
        renderSearchResultCards(search.value, recipes);
        scrollToTop();
    });
    search.addEventListener("input", () => {
        clearTimeout(timer); // cancel previous timer
        const curValue = search.value;
        if (curValue.length > oldvalue.length) {//to allow prediction only when typing not deleting
            if (curValue.length > 0) {
                const initLength = curValue.length;

                const pr = predictValue(curValue, recipes);
                console.log(pr);
                if (pr) {
                    search.value = pr.title;
                    search.setSelectionRange(initLength, pr.title.length);

                }
            }
        }
        oldvalue = curValue;
    });
}

function eachCardsQtySelectAndCartBtnEvents(recipes) {
    Array.from(cartBtns).forEach(cartBtn => {
        const id = cartBtn.getAttribute("data-id");
       // const recipe=Array.from(recipes).find(recipe=>recipe.id===Number(id))
        const quantity = document.getElementById(`qty-${id}`);
        cartBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            console.log();   // 🔑 this is the key
            addToCart(recipes, quantity.value, id);
            console.log("Button clicked");
        });
    });
    document.querySelectorAll(".qty-select").forEach(qtyComponent => {
        qtyComponent.addEventListener("click", (e) => {
            e.stopPropagation();   // 🔑 this is the key
            console.log(qtyComponent.value);
        });
    });
}

function filterEvents(recipes) {
    filterApply.addEventListener("click", () => {
        applyFilter(recipes);
        filterPanelToggleDisplay(true);
    });
    filterbtn.addEventListener("click", () => filterPanelToggleDisplay(false));
    filterPanel.addEventListener('shown.bs.collapse', () => {
        arrowToggle.innerHTML = `<i class="fa-solid fa-angles-up"></i>`;
    });

    filterPanel.addEventListener('hidden.bs.collapse', () => {
        arrowToggle.innerHTML = `<i class="fa-solid fa-angles-down"></i>`;
    });
}

function otherEvents() {
    showAllbtn.addEventListener("click", () => window.location.href = `/menu.html`);
    discountFrom.addEventListener("change", () => discountDisp.textContent = ` ${discountFrom.value}%`);
}


export function addAllEventListeners(recipes) {
    filterPanelResetBtnsEvents(recipes);
    filterEvents(recipes);
    searchEvents(recipes);
    eachCardsQtySelectAndCartBtnEvents(recipes);
    otherEvents();
}
