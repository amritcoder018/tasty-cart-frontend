

const TAX_RATE = 0.18;
let finalTotal = 0;
let orderData = null; // ✅ shared state
let items;
let globalPreorderData;

const finalAmount = document.getElementById("total").textContent;
const form = document.getElementById("confirm-form");
const error = document.getElementById("form-error");
const detaild = document.getElementById("customer-detail");
const cfmB = document.getElementById("confirm-btn");
const pobtn = document.getElementById("post-order-btns");
const nameDisp = document.getElementById("name-disp");
const contDisp = document.getElementById("cont-disp");
const addDisp = document.getElementById("add-disp");
const edit = document.getElementById("detail-edit");

const params = new URLSearchParams(window.location.search);
let editDetail = true;
const idFromUrl = params.get("id");
let detailObj = {
  name: "",
  contact: "",
  address: ""
}
const API_URL = `http://localhost:3004/preOrderData/${idFromUrl}`;
/* -------- LOAD & RENDER ORDER SUMMARY -------- */

async function loadOrderSummary() {
  const res = await fetch(API_URL);
  orderData = await res.json();
  console.log(orderData);
  items = orderData;
  globalPreorderData = orderData;
  if (orderData.isOrdered) {
    detailObj = {
      name: orderData.orderedBy,
      contact: orderData.contact,
      address: orderData.address
    }
  }
  const displayConfirmStatus = orderData.displayCofirmStatus;

  updateOrderSummary(orderData);
  if (displayConfirmStatus) {
    console.log(`display confirm ${displayConfirmStatus}`);
    document.getElementById("order-summary-card").classList.add("d-none");
    // show confirmation card
    document.getElementById("order-confirmed-card").classList.remove("d-none");

    const firstName = detailObj.name.trim()
      ? detailObj.name.trim().split(/\s+/)[0]
      : "";

    document.getElementById("gratitude").textContent =
      `Thanks ${firstName} for ordering from TastyCart!`;
    document.getElementById("order-date").textContent = `${orderData.timestamp}`;

    document.getElementById("confirm-amount").textContent =
      `₹${finalTotal}/-`;
    patchAfter5Sec(orderData.id);
  }
  console.log(orderData);

  return orderData;
}


function updateOrderSummary(orderData) {
  const restrictEdit = orderData.isOrdered ? "d-none" : "";

  console.log(orderData);
  const items = orderData.items;
  const cardsContainer = document.getElementById("order-cards");

  let grandSubtotal = 0;
  let totalDisc = 0;

  cardsContainer.innerHTML = "";
  if (orderData.isOrdered) {
    form.classList.add(restrictEdit);
    pobtn.classList.remove(restrictEdit);
    cfmB.classList.add(restrictEdit);
    edit.classList.add(restrictEdit);
    detaild.classList.remove(restrictEdit);
    nameDisp.textContent = orderData.orderedBy;
    contDisp.textContent = orderData.contact;
    addDisp.textContent = orderData.address;
  }



  items.forEach(item => {
    let itemSubtotal = 0;
    const discRate = item.discount / 100;

    // -------- BUILD ROWS --------
    let rowsHTML = item.content.map(food => {
      if (food.qty === 0) return "";

      const total = food.qty * food.price;
      itemSubtotal += total;

      return `
        <tr>
          <td>${food.itemName}</td>

          <td class="text-center">
            <div class="d-inline-flex align-items-center gap-2">

              ${food.qty > 1
          ? `<button class="btn btn-sm btn-outline-secondary qty-minus fw-bold ${restrictEdit}"
                             data-item="${item.id}"
                             data-food="${food.id}">−</button>`
          : `<button class="btn btn-sm btn-outline-danger qty-remove fw-bold ${restrictEdit}"
                             data-item="${item.id}"
                             data-food="${food.id}">
                       <i class="bi bi-trash"></i>
                     </button>`
        }

              <span class="fw-semibold"
             data-item="${item.id}"
             data-food="${food.id}"
              >${food.qty}</span>

              <button class="btn btn-sm btn-outline-secondary qty-plus fw-bold ${restrictEdit}"
                      data-item="${item.id}"
                      data-food="${food.id}">+</button>

            </div>
          </td>

          <td class="text-end">₹${food.price}</td>
          <td class="text-end fw-bold">₹${total}</td>
        </tr>
      `;
    }).join("");

    // -------- ITEM DISCOUNT --------
    const itemDiscountAmt = item.content[0].price * item.content[0].qty * discRate;
    totalDisc += itemDiscountAmt;
    itemSubtotal -= itemDiscountAmt;

    rowsHTML += `
      <tr>
        <td class="text-success fw-semibold">Discount</td>
        <td colspan="2"></td>
        <td class="text-end text-success fw-bold">-₹${itemDiscountAmt.toFixed(2)}</td>
      </tr>
    `;

    grandSubtotal += itemSubtotal;

    // -------- CARD HTML --------
    const cardHTML = `
      <div class="card shadow-sm">
        <div class="card-body">
          <div class="row g-3">

            <div class="col-md-4 text-center">
              <img src="/images/food-images/${item.img_src || '/food.jpg'}"
                   class="img-fluid rounded border"
                   alt="${item.main_item}">
            </div>

            <div class="col-md-8">
              <h5 class="fw-bold mb-1">${item.main_item}</h5>

              <div class="text-success fw-semibold small mb-2 d-inline-block">
                ${item.discount}% discount applied
              </div>

              <table class="table table-sm">
                <thead class="table-light">
                  <tr>
                    <th>Item</th>
                    <th class="text-center">Qty</th>
                    <th class="text-end">Price</th>
                    <th class="text-end">Total</th>
                  </tr>
                </thead>
                <tbody>${rowsHTML}</tbody>
              </table>

              <div class="d-flex justify-content-between fw-semibold">
                <span>Item Total</span>
                <span>₹${itemSubtotal.toFixed(2)}</span>
              </div>
            </div>

          </div>
        </div>
      </div>
    `;

    cardsContainer.insertAdjacentHTML("beforeend", cardHTML);
  });

  // -------- FINAL BILL --------
  console.log(grandSubtotal);
  const sgst = grandSubtotal * TAX_RATE;
  const cgst = grandSubtotal * TAX_RATE;
  finalTotal = grandSubtotal + sgst + cgst;

  document.getElementById("subtotal").textContent = `₹${grandSubtotal.toFixed(2)}`;
  document.getElementById("sgst").textContent = `₹${sgst.toFixed(2)}`;
  document.getElementById("cgst").textContent = `₹${cgst.toFixed(2)}`;
  document.getElementById("saved-text").textContent = `₹${totalDisc} saved`;
  document.getElementById("total").textContent = `₹${finalTotal.toFixed(2)}`;



}
orderData = loadOrderSummary();

/* -------- QUANTITY CONTROLS (ROBUST) -------- */
document.addEventListener("click", (e) => {
  const plus = e.target.closest(".qty-plus");
  const minus = e.target.closest(".qty-minus");
  const remove = e.target.closest(".qty-remove");

  if (plus) updateQty(plus, 1);
  if (minus) updateQty(minus, -1);
  if (remove) removeItem(remove);
});

function updateQty(btn, delta) {
  const itemId = btn.dataset.item;
  const foodId = btn.dataset.food;
  console.log("itemId" + itemId);
  console.log("food id" + foodId);
  const item = orderData.items.find(i => i.id === itemId);
  const food = item.content.find(f => f.id === foodId);
  console.log(food.qty);
  food.qty += delta;
  console.log(food.qty);
  updateOrderSummary(orderData);
}

function removeItem(btn) {
  const itemId = btn.dataset.item;
  const foodId = btn.dataset.food;

  const items = orderData[0].items;
  const itemIndex = items.findIndex(i => i.id == itemId);
  const item = items[itemIndex];

  item.content = item.content.filter(f => f.id != foodId);

  if (item.content.length === 0) {
    items.splice(itemIndex, 1);
  }

  updateOrderSummary(items);
}

/* -------- CONFIRM ORDER FLOW -------- */

const gotoorderbtn = document.getElementById("order-history-btn");
gotoorderbtn.addEventListener("click", () => window.location.href = `/orderHistory.html`)
edit.addEventListener("click", () => {
  cfmB.textContent = `Confirm order`;
  cfmB.classList.remove("btn-success");
  cfmB.classList.add("btn-warning");

  editDetail = true;
  form.classList.remove("d-none")
  detaild.classList.add("d-none");
  updateOrderSummary(items);
  console.log("ddddd");
});
function createFinalOrderObject() {
  const order = {
    id: `order_${Date.now()}`,
    orderSummaryId: idFromUrl,
    deliveryStatus: "processing",

    img_src_list: items.items.map(i => i.img_src || "paneert.jpg"),

    totalAmount: Number(finalTotal.toFixed(2)),
    timestamp: Date.now(),

    orderedBy: detailObj.name,
    contact: detailObj.contact,
    address: detailObj.address,

    items: [],
    addons: []
  };

  // MAIN ITEMS
  items.items.forEach(mainItem => {
    order.items.push({
      itemName: mainItem.content[0].itemName,
      qty: mainItem.content[0].qty
    })
    mainItem.content.forEach(food => {
      if (food.itemName !== mainItem.content[0].itemName) {
        order.addons.push({
          itemName: food.itemName,
          qty: food.qty
        })
      }
    });
  });

  return order;
}

cfmB.textContent = orderData.isOrdered ? "Go to orders" : "Confirm Order";
cfmB.classList.add(orderData.isOrdered ? "btn-outline-primary" : "btn-warning");
cfmB.addEventListener("click", async () => {
  console.log(editDetail);
  if (items.isOrdered) {
    //window.location.href = `/cart.html`;
  } else {
    if (editDetail) {
      console.log("inside that if");
      cfmB.textContent = `Order at ₹${finalTotal.toFixed(0)}`;
      cfmB.classList.remove("btn-warning");
      cfmB.classList.add("btn-success");
      form.classList.add("d-none");
      detaild.classList.remove("d-none");

      const name = document.getElementById("cust-name").value.trim();
      const mobile = document.getElementById("cust-mobile").value.trim();
      const address = document.getElementById("cust-address").value.trim();

      detailObj.name = name;
      detailObj.contact = mobile;
      detailObj.address = address;
      error.classList.add("d-none");

      nameDisp.textContent = detailObj.name;
      console.log(detailObj.name);
      contDisp.textContent = detailObj.contact;
      addDisp.textContent = detailObj.address;
      editDetail = false;
      return;
    }

    console.log("rest code");

    // CREATE FINAL ORDER OBJECT
    const finalOrder = createFinalOrderObject();
    console.log("FINAL ORDER OBJECT:", finalOrder);
    items.isOrdered = true;
    orderPost(finalOrder);//find here
    // OPTIONAL: POST TO BACKEND
    // await axios.post(PLACE_ORDER_URL, finalOrder);

    // hide order summary


  }
});
async function removeCartItems(id) {
  try {
    const res = await axios.delete(`http://localhost:3003/cart/${id}`);
    if (res.status === 200 || res.status === 201) {
      console.log("calling api tgfhshsshorder");
    }

  } catch (error) {
    console.log(error);
  }
}
async function orderPost(orderObj) {
  try {
    const res = await axios.post("http://localhost:3004/order", orderObj);
    if (res.status === 200 || res.status === 201) {
      console.log("calling api to update status of order");
      globalPreorderData.items.forEach(item => removeCartItems(item.id));
      const updateStatus = await axios.patch(`http://localhost:3004/preOrderData/${orderObj.orderSummaryId}`, {
        isOrdered: true,
        displayCofirmStatus: true, timestamp: orderObj.timestamp,
        orderedBy: detailObj.name,
        contact: detailObj.contact,
        address: detailObj.address,
      });
      console.log("calling api tgfhshsshorder");

    }

  } catch (error) {
    console.log(error);
  }
}

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function patchAfter5Sec(id) {
  await delay(10000); // 5 seconds

  const res = await axios.patch(
    `http://localhost:3004/preOrderData/${id}`,
    { displayCofirmStatus: false }
  );
  console.log("PATCH completed:", res.data);
}