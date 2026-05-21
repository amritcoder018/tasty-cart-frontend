import {getRecipes,removeFavRecipe} from './APICall.js';

const container = document.getElementById("recipe-container");

function formatDate(timestamp) {
  const date = new Date(timestamp);

  const day = date.getDate();
  const month = date.toLocaleString("en-US", { month: "short" });
  const year = date.getFullYear();

  return `${day} ${month}, ${year}`;
}

function formatTime(timestamp) {
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true
  }).format(new Date(timestamp));
}
function renderAllFavRecipes(recipes){
   const favRecipes = recipes
  .filter(recipe => recipe.isFav === true)
  .sort((a, b) => new Date(b.favTimestamp) - new Date(a.favTimestamp));

if (favRecipes.length === 0) {
  container.innerHTML = `
    <div class="empty-state">
      <img src="images/others/empty.png" class="w-100 rounded" alt="No favorites" />
      <p>No favorite recipes yet</p>
    </div>
  `;
} else {
  container.innerHTML = favRecipes
    .map(recipe => createRecipeCard(recipe))
    .join("");
}
}

// Card template
function createRecipeCard(recipe) {
  return `
    <div class="col-xl-2 col-lg-3 col-md-4 col-sm-4 col-6">
      <div class="card border-dark h-100 shadow-sm p-1">

        <img 
          src="/images/food-images/${recipe.img_src}" 
          class="card-img-top rounded"
          style="height: 120px; object-fit: cover;"
          alt="${recipe.title}"
        >

        <div class="card-body p-2 d-flex flex-column">
        <div class="d-flex justify-space-between align-items-center">
          <h5 class="card-title fw-bold mb-2 text-truncate">
            ${recipe.title}
          </h5>
            <img src="/images/others/${recipe.isVeg?`veg-logo.webp`:`non-veg-logo.webp`}" width="50px" height="50px" alt="${recipe.title}" class="p-2 my-auto">
</div>
<div class="fw-semibold text-secondary">Added:
<span class="text-success fw-semibold">${formatDate(recipe.favTimestamp)}</span>
          </div>
          <span class="text-primary fst-italic time-span text-end pe-2 fw-semibold">${formatTime(recipe.favTimestamp)}</span>

          </div>
          <div class="mx-auto d-flex justify-space-between p-1">
            <button 
              class="btn btn-secondary px-3 mx-2 view-detail-btn"
              data-id="${recipe.id}"
            >
              View Details
            </button>

            <button 
              class="btn btn-outline-danger mx-2 delete-btn"
              data-id="${recipe.id}"
            ><i class="bi bi-trash"></i>
            </button>
          </div>
        </div>

      </div>
    </div>
  `;
}


// View details button function
function viewDetailsBtnEvent(id) {
  document.querySelectorAll(".view-detail-btn").
  forEach(viewBtn=>viewBtn.addEventListener("click",()=>window.location.href = `recepieDetail.html?id=${viewBtn.getAttribute("data-id")}`));
}

// Delete fav item btn
async function deleteRecipeBtnEvent(id) {
  document.querySelectorAll(".delete-btn").
  forEach(delBtn=> delBtn.addEventListener("click",()=>removeFavRecipe(delBtn.getAttribute("data-id"))));
}

(async function loadRecipes() {
    const recipes = await getRecipes();
    renderAllFavRecipes(recipes);
    viewDetailsBtnEvent();
    deleteRecipeBtnEvent();
})();

