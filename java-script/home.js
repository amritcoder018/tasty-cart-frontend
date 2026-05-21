    // <div class="col-6 col-sm-4 col-md-3 col-lg-2">
    //   <div class="card shadow-sm">
    //     <img src="images/food-images/biryani.jpg"
    //          class="card-img-topp"
    //          alt="Biryani">
    //     <div class="card-body p-1 text-center">
    //       <small class="fw-semibold text-truncate d-block">
    //         Biryani
    //       </small>
    //     </div>
    //   </div>
    // </div>
    let globalCategory;
    const categoryDisplay=document.getElementById("category-display");
    const discountExploreBtn=document.getElementById("discount-explore");
    loadEvents();
    function chunkArray(arr, size = 3) {
  const chunks = [];

  for (let i = 0; i < arr.length; i += size) {
    chunks.push(arr.slice(i, i + size));
  }

  return chunks;
}
function loadCategory(categories){
    categories.forEach(category=>{
        const outerDiv=document.createElement("div");
        outerDiv.className="col-6 col-sm-4 col-md-3 col-lg-2 mx-auto";
        outerDiv.innerHTML=`
           <div class="card cat-card rounded-4">
        <img src="${category.img_src}"
             class="card-img-topp rounded-4"
             alt="${category.name}">
        <div class="card-body p-1 text-center">
          <small class="fw-semibold text-truncate d-block">
            ${category.name.replaceAll('_',' ')}
          </small>
        </div>
      </div>
        `;
        outerDiv.addEventListener("click",()=>{
             window.location.href = `/menu.html?filter=${category.type}&name=${category.name}`;
        });
        categoryDisplay.appendChild(outerDiv);
    });
}

//  <div class="col-md-4 cuisine-card">
        // <div class="shadow p-3 bg-body rounded h-100">

        //   <div class="position-relative card-img-wrapper">
        //     <img
        //       src="images/food-images/hakkanoodle.jpg"
        //       alt="Hakka Noodles"
        //       class="img-fluid card-img-top rounded"
        //     >

        //     <h4 class="text-white fw-bold position-absolute top-50 start-0 translate-middle-y p-4">
        //       Explore delicious Indo-Chinese Cuisine at your doorstep!
        //     </h4>

        //     <button
        //       class="btn btn-lg btn-warning rounded-5 position-absolute bottom-0 start-50 mb-5 translate-middle"
        //     >
        //       Explore now
        //     </button>
        //   </div>

        // </div>
//       </div>

function renderCuisineCard(categories){
  const container=document.getElementById("cuisine-div");
  categories.filter(category=>category.type==="cuisine")
  .forEach(cuisine=>{
    const cardOuterDiv=document.createElement("div");
    cardOuterDiv.className="col-lg-3 cuisine-card";
    cardOuterDiv.innerHTML=`
            <div class="shadow p-2 bg-body rounded">
          <div class="position-relative card-img-wrapper">
            <img
              src="${cuisine.img_src}"
              alt="${cuisine.name}"
              class="img-fluid card-img-top rounded"
            >
            <h4 class="text-white fw-bold position-absolute bottom-0 mb-5 start-0 translate-middle-y p-4">
             ${cuisine.remarks}
            </h4>
            <button
              class="btn btn-warning rounded-5 position-absolute top-50 start-50 mt-5 translate-middle"
              id=explore-${cuisine.id}
            >
              Explore now
            </button>
          </div>
        </div>
    `;
    container.appendChild(cardOuterDiv);
    document.getElementById(`explore-${cuisine.id}`).addEventListener("click",()=>window.location.href=`/menu.html?filter=cuisine&name=${cuisine.name}`);
  
  });

}
discountExploreBtn.addEventListener("click",()=>window.location.href="/menu.html?filter=discount&name=20")
    async function loadEvents() {
  try {
    const response = await axios.get('http://localhost:3005/cardDisplay');
    const category = response.data;
    globalCategory=category;
    loadCategory(category);
    renderCuisineCard(category);
  }catch(error){
    console.log(error);
  }
}