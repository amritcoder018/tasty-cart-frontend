const script = document.querySelector(
  'script[src$="websiteTemp.js"]'
);
const currentTab=script?.dataset.currentTab;

function renderHeaderAndFooter(){
  const header=document.getElementsByTagName("nav")[0];
const footer=document.getElementsByTagName("footer")[0];
header.innerHTML=`
<div class="container-fluid space-between">

    <!-- LOGO + TITLE (LEFT) -->
    <div class="navbar-brand d-flex align-items-center">
      <img src="images/others/tastyCartLogo.jpg" height="50" style="border-radius: 10px;" alt="logo">
      <div class="ms-2">
        <h5 id="title">
  TastyCart
</h5>
        <p class="mb-0 small fst-italic d-none d-md-block">Order delicious meals in minutes</p>
      </div>
    </div>

    <!-- TOGGLER -->
    <button class="navbar-toggler " type="button"
      data-bs-toggle="collapse" data-bs-target="#navbarNav">
      <span class="navbar-toggler-icon text-white"></span>
    </button>
</div>
    <!-- NAV MENU (FORCED RIGHT) -->
    <div class="collapse navbar-collapse ms-auto p-3" id="navbarNav">
      <ul class="navbar-nav">
        <li class="nav-item"><a class="nav-link fw-bold px-3 mx-2" data-nav="0" href="/index.html">
          <i class="fa-solid fa-house"></i>
          Home
        </a></li>
        <li class="nav-item"> <a class="nav-link fw-bold px-3 mx-2 d-flex align-items-center gap-2" data-nav="1" href="/menu.html">
          <i class="fa-solid fa-utensils"></i>
          Menu
        </a></li>
        <li class="nav-item"> <a class="nav-link fw-bold px-3 mx-2 d-flex align-items-center gap-2" data-nav="2" href="/fav.html">
          <i class="fa-solid fa-heart"></i>
          Favorites
        </a></li>
        <li class="nav-item"><a class="nav-link fw-bold px-3 mx-2" data-nav="3" href="/cart.html">
 <span class="cart-icon">
      <i class="fa-solid fa-cart-shopping"></i>
      <span class="cart-badge" id="cart-count"></span>
    </span>
          Cart
        </a></li>
        <li class="nav-item"><a class="nav-link fw-bold px-3 mx-2" data-nav="4" href="/orderHistory.html">
          <i class="fa-solid fa-list-check"></i>
          Orders
        </a></li>
      </ul>
    </div>
`;

footer.innerHTML=`
 <div class="container">
    <div class="row gy-4">

      <!-- Brand & About -->
      <div class="col-md-4">
        <h4 class="fw-bold text-warning">TastyCart</h4>
        <p class="text-secondary">
          Fresh food, fast delivery. Discover flavors from different cuisines,
          delivered right to your doorstep.
        </p>
      </div>

      <!-- Quick Links -->
      <div class="col-md-2">
        <h6 class="fw-semibold">Quick Links</h6>
        <ul class="list-unstyled">
          <li><a href="#" class="text-secondary text-decoration-none">Home</a></li>
          <li><a href="#" class="text-secondary text-decoration-none">Menu</a></li>
          <li><a href="#" class="text-secondary text-decoration-none">Offers</a></li>
          <li><a href="#" class="text-secondary text-decoration-none">Contact</a></li>
        </ul>
      </div>

      <!-- Customer Support -->
      <div class="col-md-3">
        <h6 class="fw-semibold">Support</h6>
        <ul class="list-unstyled">
          <li><a href="#" class="text-secondary text-decoration-none">Help Center</a></li>
          <li><a href="#" class="text-secondary text-decoration-none">Privacy Policy</a></li>
          <li><a href="#" class="text-secondary text-decoration-none">Terms & Conditions</a></li>
        </ul>
      </div>

      <!-- Social & Contact -->
      <div class="col-md-3">
        <h6 class="fw-semibold">Connect With Us</h6>

        <div class="mb-2">
          <i class="fa-solid fa-phone me-2 text-warning"></i>
          <span class="text-secondary">+91 98765 43210</span>
        </div>

        <div class="mb-3">
          <i class="fa-solid fa-envelope me-2 text-warning"></i>
          <span class="text-secondary">support@tastycart.com</span>
        </div>

        <div class="d-flex gap-3">
          <a href="#" class="text-light fs-5"><i class="fab fa-facebook"></i></a>
          <a href="#" class="text-light fs-5"><i class="fab fa-instagram"></i></a>
          <a href="#" class="text-light fs-5"><i class="fa-brands fa-x-twitter"></i></a>
        </div>
      </div>

    </div>

    <hr class="border-secondary my-4">

    <!-- Bottom -->
    <div class="text-center pb-3 text-secondary">
      © 2026 <span class="text-warning">TastyCart</span>. All rights reserved.
    </div>
  </div>
`;
}

function renderSelectStyleForNav(){
const a=document.querySelectorAll(".nav-link");
Array.from(a).filter(ae=>ae.getAttribute("data-nav")===currentTab).forEach(ae=>ae.classList.add("selected"));
}

async function updateCartCount() {
  const cartCountBadge=document.getElementById("cart-count");
  const response=await axios.get(`http://localhost:3003/cart`);
  const items=response.data;
  cartCountBadge.textContent=items.length;
  if(items.length==0)
  {
    cartCountBadge.hidden=true;
  }
  console.log("yes made request ");
}

renderHeaderAndFooter();
renderSelectStyleForNav();
updateCartCount();