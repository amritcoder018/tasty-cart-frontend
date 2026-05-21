const cartCountBadge = document.getElementById("cart-count");
const cartContainer = document.getElementById("cart-container");
const GST_PERCENT = 18;
cartCountBadge.hidden=true;
let cartItems = [];
/* ------------------ UTILITIES ------------------ */



function calculateMainItemTotal(item) {
  return item.price * item.qty;
}

function calculateAddonsTotal(addons = []) {
  return addons.reduce((sum, addon) => {
    return sum + addon.price * addon.qty;
  }, 0);
}

function calculateDiscount(mainItemPrice, discountPercent = 0) {
  return (mainItemPrice * discountPercent) / 100;
}

function calculateFinalItemTotal(item) {
  const mainTotal = calculateMainItemTotal(item);
  const addonsTotal = calculateAddonsTotal(item.addons);
  const subTotal = mainTotal + addonsTotal;
  const discountAmount = calculateDiscount(mainTotal, item.discount);
  const finalTotal = subTotal - discountAmount;

  return {
    mainTotal,
    addonsTotal,
    subTotal,
    discountAmount,
    finalTotal
  };
}

function calculateGST(amount) {
  return (amount * GST_PERCENT) / 100;
}


/* ------------------ RENDERING ------------------ */

function renderCart() {
  if (cartItems.length === 0) {
    console.log("dd");
    renderEmptyCart();
    return;
  }

  cartCountBadge.hidden = false;
  cartCountBadge.textContent = cartItems.length;

  let cartSubTotal = 0;
  let html = "";

  cartItems.forEach(item => {
    const totals = calculateFinalItemTotal(item);
    console.log("hhhhhhhhhhhhhhh");
    cartSubTotal += totals.finalTotal;
    const addonsHTML = (item.addons || [])
  .map(a =>{
        return `
    <li class="d-flex align-items-center justify-content-between gap-3">
   <div class="d-flex align-items-center gap-1">
    <button class="btn btn-sm btn-outline-danger w-1 me-2 fw-semibold ${a.qty===0?"d-none":""}"
          id="addon-min${a.id}${item.id}"}>${a.qty===1?`<i class="bi bi-trash"></i>`:`-`}</button>
      <span class="${a.qty!==0?"fw-semibold text-success":"text-secondary ms-5"}">${a.title} (₹${a.price})</span>
      <span class="fw-bold text-white bg-primary rounded-circle p-2 ${a.qty===0?"d-none":""}">X${a.qty}</span>
      
        <button class="btn btn-sm btn-outline-success mx-1 fw-semibold"
          id="addon-plus${a.id}${item.id}">+</button>
      
      </div>
    </li>
  `})
  .join("");

    html += `
      <div class="card mb-3 shadow-sm">
        <div class="card-body">
          <div class="row align-items-center">

            <div class="text-center col-3 col-md-2">
              <img src="/images/food-images/${item.img_src}" class="img-fluid rounded cart-img">
            </div>

            <div class="col-9 col-md-5">
              <h5>
                ${item.itemName}
                <span class="badge bg-${item.isVeg ? "success" : "danger"} ms-2">
                  ${item.isVeg ? "Veg" : "Non Veg"}
                </span>
              </h5>

            <div class="d-flex align-items-center gap-2 ms-2 my-3">
            <span>Quantity:</span>
  <button class="btn w-1 btn-sm ${item.qty===1?"btn-outline-secondary disabled":"btn-outline-danger"}"
    id="main-min${item.id}">−</button>

  <span class="fw-semibold">${item.qty}</span>

  <button class="btn btn-sm btn-outline-success"
    id="main-plus${item.id}">+</button>
</div>

              ${addonsHTML ? `
                <small class="fw-bold px-3">Add-ons:</small>
                <ul class="ps-3 mb-0">${addonsHTML}</ul>
              ` : ""}
            </div>

            <div class="col-12 col-md-5 text-md-end mt-3 mt-md-0">
              <small class="text-muted">Price Breakdown</small>
              <div>Main Item: ₹${totals.mainTotal}</div>
              <div>Add-ons: ₹${totals.addonsTotal}</div>
              <div class="fw-semibold">Subtotal: ₹${totals.subTotal}</div>
              <div class="text-danger">
                Discount (${item.discount}%): −₹${totals.discountAmount}
              </div>
              <h5 class="fw-bold mt-2">
                ₹${totals.finalTotal}/-
              </h5>

              <button class="btn btn-sm btn-outline-danger mt-2"
                onclick="removeItem('${item.id}')">
                <i class="bi bi-trash"></i> Remove
              </button>
            </div>

          </div>
        </div>
      </div>
    `;
  });


  const gstAmount = calculateGST(cartSubTotal);
  const grandTotal = cartSubTotal + gstAmount+gstAmount;

  html += `
    <div class="card border-0 border-top pt-3">
      <div class="text-end">
        <div>Subtotal: ₹${cartSubTotal}</div>
        <div>GST (${GST_PERCENT}%): ₹${gstAmount.toFixed(2)}</div>
        <div>GST (${GST_PERCENT}%): ₹${gstAmount.toFixed(2)}</div>
        <h4 class="fw-bold text-success mt-1">
          Grand Total: ₹${grandTotal.toFixed(2)}/-
        </h4>
      </div>
    </div>

    <div class="d-flex justify-content-end my-3">
      <button class="btn btn-warning px-5 fw-semibold" id="cart-btn">
        CHECKOUT NOW
      </button>
    </div>
  `;

  if(html===""){
   
    html=`<h1>sdfsdfsdf</h1>`;
  }
  cartContainer.innerHTML = html;
  cartItems.forEach(item=>{
    document.getElementById(`main-min${item.id}`).addEventListener("click",()=>{
        item.qty>1?item.qty--:item.qty;
        renderCart();
      });
      document.getElementById(`main-plus${item.id}`).addEventListener("click",()=>{
        item.qty++;
        renderCart();
      });
    item.addons.forEach(a=>{
      const minbtn=document.getElementById(`addon-min${a.id}${item.id}`);
      minbtn.addEventListener("click",()=>{
        a.qty--;
        renderCart();
      });
      document.getElementById(`addon-plus${a.id}${item.id}`).addEventListener("click",()=>{
        a.qty++;
        renderCart();
      });
    });
  });
  document.getElementById("cart-btn").onclick = checkout;
}


/* ------------------ ACTIONS ------------------ */

async function removeItem(id) {
  try {
    await axios.delete(`http://localhost:3003/cart/${id}`);
    cartItems = cartItems.filter(item => item.id !== id);
    renderCart();
  } catch (err) {
    console.error("Failed to remove item");
  }
}

async function checkout() {
  const dtoItems = cartItems.map(item => ({
    id: item.id,
    itemId: item.itemId,
    main_item: item.itemName,
    isVeg: item.isVeg,
    price: item.price,
    discount: item.discount,
    img_src: item.img_src,
    content: [
      {
        id: `main-${item.id}`,
        itemName: item.itemName,
        price: item.price,
        qty: item.qty
      },
      ...(item.addons || []).map(a => ({
        id: `addon-${a.id}`,
        itemName: a.title,
        price: a.price,
        qty: a.qty
      }))
    ]
  }));

  const orderId = Date.now().toString();

  try {
    await axios.post("http://localhost:3004/preOrderData", {
      id: orderId,
      items: dtoItems,
      
    });

    window.location.href = `/orderSummary.html?id=${orderId}`;
  } catch (err) {
    console.error("Checkout failed");
  }
}

/* ------------------ INIT ------------------ */

async function loadCart() {
  try {
    const response = await axios.get(`http://localhost:3003/cart`);
    cartItems = response.data;
    renderCart();
  } catch (err) {
    console.error(err);
  }
}
function renderEmptyCart(){
  cartContainer.innerHTML=`<div class="d-flex justify-content-center align-items-center"
     style="min-height: 60vh;">

  <div class="position-relative text-center">

    <!-- Overlay Content -->
    <div class="position-absolute top-50 start-50 translate-middle text-white"
         style="z-index: 2;">

      <p class="mb-4"
         style="
           font-family: 'Pacifico', cursive;
           font-size: 2.2rem;
           letter-spacing: 1px;
           color:black;
           padding: 10px;
           border-radius: 10px;
           font-style: italic;
           background-color: #f8f9facd;
         ">
        Your cart is empty
      </p>

      <button class="btn bg-primary text-white btn-light fw-semibold px-5 py-2" onClick="navigateMenu()">
        Go to Menu
      </button>
    </div>

    <!-- Background Image -->
    <img src="images/others/empty.png"
         class="img-fluid rounded"
         style="width: 700px;"
         alt="Empty Cart">
  </div>

</div>`

}

function navigateMenu(){
      window.location.href = `/menu.html`;

}
loadCart();
