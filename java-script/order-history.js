const ORDER_API = "http://localhost:3004/order"; // change if needed
const container = document.getElementById("order-history");
const fromMonthSelect=document.getElementById("month-from");
const fromYearSelect=document.getElementById("year-from");
const tillMonthSelect=document.getElementById("month-till");
const tillYearSelect=document.getElementById("year-till");
const applyFilterBtn=document.getElementById("applyFilters");
const sortFilter=document.querySelectorAll(".sorting");
const filterPanel=document.getElementById("filterPanel");
const resetFilterBtn=document.getElementById("reset-all");
const searchBar=document.getElementById("search-bar");
const searchBtn=document.getElementById("search-btn");
let globalOrders;
let isDateFilterApplied=false;
let isSortedInOldFirst=false;
function addEventListnerToEachCardBtn(orders){
  
  orders.forEach(order=>{
    const hiddenitems=document.getElementById(`hidden-items-${order.id}`);
    const hiddenAddons=document.getElementById(`hidden-addons-${order.id}`);

    const viewItemMore=document.getElementById(`drop-down-items-${order.id}`);
    const viewAddonMore=document.getElementById(`drop-down-addons-${order.id}`);
    const viewDetails=document.getElementById(`details-${order.id}`);

    viewItemMore.addEventListener("click",()=>{
     if(hiddenitems.classList.contains("d-none"))
      {
        hiddenitems.classList.remove("d-none");
        viewItemMore.innerHTML=`  View less  <i class="fa-solid fa-caret-up mx-2 my-3"></i>`;
      }
      else{
        hiddenitems.classList.add("d-none");
        viewItemMore.innerHTML=`  View more  <i class="fa-solid fa-caret-down mx-2 my-3"></i>`;
      }

  });
  
   viewAddonMore?viewAddonMore.addEventListener("click",()=>{
     if(hiddenAddons.classList.contains("d-none"))
      {
        hiddenAddons.classList.remove("d-none");
                viewAddonMore.innerHTML=`  View less  <i class="fa-solid fa-caret-up mx-2 my-3"></i>`;

      }
      else{
        hiddenAddons.classList.add("d-none");
                viewAddonMore.innerHTML=`  View more  <i class="fa-solid fa-caret-down mx-2 my-3"></i>`;
      }
  }):{};
viewDetails.addEventListener("click",()=>{
        console.log("clicked");
        window.location.href=`/orderSummary.html?id=${order.orderSummaryId}`;
  });
  });
}
function getTimestampFromMonthYear(month, year) {
  // month: 1–12 (Jan = 1, Dec = 12)
  return new Date(year, month - 1, 1, 0, 0, 0, 0).getTime();
}
function applyFilter(orders){
  const fromYr=Number(fromYearSelect.value);
  const frommn=Number(fromMonthSelect.value);
  const tillYr=Number(tillYearSelect.value);
  const tillMn=Number(tillMonthSelect.value);
  console.log(fromYr);
  console.log(frommn);
  console.log(tillMn);
  console.log(tillYr);
  const fromTimestamp=getTimestampFromMonthYear(frommn,fromYr);
  const tillTimestamp=getTimestampFromMonthYear(tillMn,tillYr);
  if(fromYr===2024&&tillYr===2026 && frommn===1 && tillMn===1)
  {
    isDateFilterApplied=false;
  }
  else{
    isDateFilterApplied=true;
    orders=orders.filter(order=>order.timestamp>=fromTimestamp&&order.timestamp<=tillTimestamp);
  }
sortFilter.forEach(radio => {
    if(radio.value==="decend"&&radio.checked){
     orders= orders.sort((order1,order2)=>order1.timestamp-order2.timestamp);
isSortedInOldFirst=true;}
else{
   orders= orders.sort((order1,order2)=>order2.timestamp-order1.timestamp);
}
});

console.log(orders);
   container.innerHTML = ""; // reset before render
   
    orders.forEach(order => {
      container.appendChild(createOrderCard(order));
    });
     const bsCollapse = bootstrap.Collapse.getOrCreateInstance(filterPanel);
  bsCollapse.hide();
}
function resetDateRange(){
  isDateFilterApplied=false;
  fromMonthSelect.value="1";
  fromYearSelect.value="2024";
  tillMonthSelect.value="1";
  tillYearSelect.value="2026";
}

function resetSort(){
  isSortedInOldFirst=false;
  sortFilter.forEach(radio=>{
  if(radio.value==="ascend"){
    radio.checked=true;
  }
  })
}
applyFilterBtn.addEventListener("click",()=>{
  applyFilter(globalOrders);
});
resetFilterBtn.addEventListener("click",()=>{
  resetDateRange();
  resetSort();
  const bsCollapse = bootstrap.Collapse.getOrCreateInstance(filterPanel);
  bsCollapse.hide();
});
searchBtn.addEventListener("click",()=>{
  const idToSearch=searchBar.value;
  container.innerHTML = "";
  if(idToSearch!==""){
  const order=globalOrders.find(order=>order.id===idToSearch);
   
   container.appendChild(createOrderCard(order));}
   else{
    globalOrders.forEach(order=>
 container.appendChild(createOrderCard(order)))
   }
})
const dateRangeReset=document.getElementById("date-range");
dateRangeReset.addEventListener("click",()=>{
resetDateRange();
});

function formatDateTime(timestamp) {
  if (!timestamp) return "—";
  const date = new Date(timestamp);

  if (isNaN(date)) return "—";

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true
  });
}

axios.get(ORDER_API)
  .then(res => {
    const sortedOrders = [...res.data].sort(
      (a, b) => b.timestamp - a.timestamp
    );

    container.innerHTML = ""; // reset before render
    globalOrders=sortedOrders;
    sortedOrders.forEach(order => {
      container.appendChild(createOrderCard(order));
    });

    addEventListnerToEachCardBtn(sortedOrders); // no data coupling
  })
  .catch(err => {
    console.error(err);
    container.innerHTML = `<p class="text-danger">Failed to load orders</p>`;
  });

  

function createOrderCard(order) {
  const card = document.createElement("div");
  card.className = "card mb-4 shadow-sm";
  
  card.innerHTML = `
    <div class="card-body p-4">
      <div class="row g-3">

        <!-- IMAGE COLUMN -->
        <div class="col-md-3">
          <div class="border rounded p-2 d-flex h-100 flex-wrap gap-2 justify-content-center align-items-center">
            ${order.img_src_list.slice(0,4).map(img => `
              <img src="images/food-images/${img}" class="img-fluid rounded" style="width:80px;height:80px;object-fit:cover">
            `).join("")}
          </div>
        </div>

        <!-- DETAILS COLUMN -->
        <div class="col-md-9">

          <div class="d-flex justify-content-between align-items-start">
  <div>
    <span class="text-white fw-semibold bg-primary rounded shadow p-1">
      Ordered on: ${formatDateTime(order.timestamp)}
    </span>
    <h5 class="mt-4 fw-semibold mb-1">Order ID: ${order.id}</h5>
  </div>

  <span class="badge ${getStatusBadge(order.deliveryStatus)} align-self-start">
    ${order.deliveryStatus.toUpperCase()}
  </span>
</div>
        <div class="row">
            <!-- MAIN ITEMS -->
            <div class="col-md-6">
              <h6 class="fw-bold">Items</h6>
              <ul class="my-0 py-0">
                ${order.items.slice(0,2).map(item =>{ 
                  
                  return `
                  <li>${item.itemName} × ${item.qty}</li>
                `}).join("")}
                
              </ul>
             
              <ul class="my-0 d-none py-0" id="hidden-items-${order.id}">
                ${order.items.slice(2).map(item =>{ 
                  
                  return `
                  <li>${item.itemName} × ${item.qty}</li>
                `}).join("")}
                
              </ul>
               <span class="my-3 text-secondary fw-semibold p-1 rounded drop-down ${order.items.slice(2).length===0?"d-none":""}" id="drop-down-items-${order.id}" >View more<i class="fa-solid fa-caret-down mx-2 my-3"></i></span>
            </div>

            <!-- ADDONS -->
            <div class="col-md-6">
              <h6 class="fw-bold">Add-ons</h6>
              ${order.addons?.length
                ? `<ul class="my-0 py-0">${order.addons.slice(0,2).map(a => `
                    <li>${a.itemName} × ${a.qty}</li>
                  `).join("")}</ul>
                  <ul class="mb-2 py-0 d-none" id="hidden-addons-${order.id}">
                ${order.addons.slice(2).map(item =>{ 
                  
                  return `
                  <li>${item.itemName} × ${item.qty}</li>
                `}).join("")}
                
              </ul>
               <span class="text-secondary fw-semibold rounded my-3 p-1 drop-down ${order.addons.slice(2).length===0?"d-none":""}" id="drop-down-addons-${order.id}" >View more<i class="fa-solid fa-caret-down mx-2"></i></span>
                  `
                  
                : `<p class="text-muted mb-0">No add-ons</p>`
              }
            </div>
          </div>

          <div class="text-end mt-3 d-flex justify-content-between">
          <div class="d-flex justify-space-between">
          <button class="btn btn-danger m-2" id="cancel-${order.id}">Cancel Order</button>
          <button class="btn btn-outline-secondary m-2" id="details-${order.id}">View details</button>
          </div>
          <div>
  <span class="text-muted me-2 fw-semibold">Total Amount:</span>
  <span class="fw-bold fs-5 text-success">₹${order.totalAmount}</span>
  </div>
</div>
        </div>
      </div>
    </div>
  `;
  return card;
}

function getStatusBadge(status) {
  switch (status) {
    case "processing": return "bg-warning text-dark";
    case "delivered": return "bg-success";
    case "cancelled": return "bg-danger";
    default: return "bg-secondary";
  }
}

