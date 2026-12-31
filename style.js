
"use strict";

// =====================================
// 1. PRODUCT CLASS
// =====================================

class Product {
  constructor({
    id,
    title,
    category,
    price,
    tag,
    tagClass,
    image
  }) {
    this.id = id;
    this.title = title;
    this.category = category;
    this.price = price;
    this.tag = tag;
    this.tagClass = tagClass;
    this.image = image;
  }
}

// =====================================
// 2. CART ITEM CLASS
// =====================================

class CartItem {
  constructor(product, quantity = 1) {
    this.product = product;
    this.quantity = quantity;
  }

  increase() {
    this.quantity++;
  }

  decrease() {
    this.quantity--;
  }

  getTotal() {
    return this.product.price * this.quantity;
  }
}

// =====================================
// 3. SHOPPING CART CLASS
// =====================================

class ShoppingCart {
  constructor(shippingCost = 5) {
    this.items = [];
    this.shippingCost = shippingCost;
  }

  // Add product to cart
  addToCart(product) {
    const existingItem = this.items.find(
      item => item.product.id === product.id
    );

    if (existingItem) {
      existingItem.increase();
    } else {
      this.items.push(new CartItem(product));
    }
  }

  // Update quantity
  updateQuantity(productId, change) {
    const item = this.items.find(
      item => item.product.id === productId
    );

    if (!item) return;

    item.quantity += change;

    if (item.quantity <= 0) {
      this.removeFromCart(productId);
    }
  }

  // Remove single product
  removeFromCart(productId) {
    this.items = this.items.filter(
      item => item.product.id !== productId
    );
  }

  // Clear all products
  clearCart() {
    this.items = [];
  }

  // Calculate subtotal
  getSubtotal() {
    return this.items.reduce(
      (total, item) => total + item.getTotal(),
      0
    );
  }

  // Calculate shipping
  getShipping() {
    return this.items.length > 0
      ? this.shippingCost
      : 0;
  }

  // Calculate total
  getTotal() {
    return this.getSubtotal() + this.getShipping();
  }

  // Get total quantity
  getCount() {
    return this.items.reduce(
      (total, item) => total + item.quantity,
      0
    );
  }
}

// =====================================
// 4. PRODUCT STORE CLASS
// =====================================

class ProductStore {
  constructor(products) {
    this.products = products;
    this.activeCategory = "All";
    this.searchQuery = "";
  }

  // Category filter
  setCategory(category) {
    this.activeCategory = category;
  }

  // Search products
  setSearch(query) {
    this.searchQuery = query;
  }

  // Get filtered products
  getFilteredProducts() {
    return this.products.filter(product => {

      const matchesCategory =
        this.activeCategory === "All" ||
        product.category.toLowerCase() ===
        this.activeCategory.toLowerCase() ||
        (
          this.activeCategory === "Home & Kitchen" &&
          product.category === "HOME"
        );

      const matchesSearch = product.title
        .toLowerCase()
        .includes(this.searchQuery.toLowerCase());

      return matchesCategory && matchesSearch;
    });
  }
}

// =====================================
// 5. MAIN APP CLASS
// =====================================

class ShoppingApp {
  constructor(products) {

    this.products = products.map(
      product => new Product(product)
    );

    this.store = new ProductStore(this.products);

    this.cart = new ShoppingCart(5);

    // DOM Elements
    this.productGrid =
      document.getElementById("productGrid");

    this.cartItemsContainer =
      document.getElementById("cartItems");

    this.cartCount =
      document.getElementById("cartCount");

    this.subtotalPrice =
      document.getElementById("subtotalPrice");

    this.shippingPrice =
      document.getElementById("shippingPrice");

    this.totalPrice =
      document.getElementById("totalPrice");

    this.searchInput =
      document.getElementById("searchInput");

    this.categoryFilters =
      document.getElementById("categoryFilters");

    this.clearCartBtn =
      document.getElementById("clearCartBtn");

    this.init();
  }

  // ===================================
  // INITIALIZE APP
  // ===================================

  init() {
    this.bindEvents();
    this.renderProducts();
    this.renderCart();
  }

  // ===================================
  // EVENT LISTENERS
  // ===================================

  bindEvents() {

    // Clear cart
    this.clearCartBtn.addEventListener("click", () => {
      this.cart.clearCart();
      this.renderCart();
    });

    // Category filter
    this.categoryFilters.addEventListener("click", (e) => {

      const button = e.target.closest(".filter-btn");

      if (!button) return;

      document
        .querySelectorAll(".filter-btn")
        .forEach(btn => btn.classList.remove("active"));

      button.classList.add("active");

      this.store.setCategory(
        button.getAttribute("data-category")
      );

      this.renderProducts();
    });

    // Live search
    this.searchInput.addEventListener("input", (e) => {

      this.store.setSearch(e.target.value);

      this.renderProducts();
    });

    // Product buttons using event delegation
    this.productGrid.addEventListener("click", (e) => {

      const addButton = e.target.closest(".btn-add");
      const detailsButton = e.target.closest(".btn-details");

      if (addButton) {
        const productId = Number(addButton.dataset.id);
        this.addToCart(productId);
      }

      if (detailsButton) {
        const productId = Number(detailsButton.dataset.id);
        const product = this.products.find(
          p => p.id === productId
        );

        if (product) {
          alert(
            `${product.title}\nPrice: $${product.price.toFixed(2)}`
          );
        }
      }
    });

    // Cart buttons using event delegation
    this.cartItemsContainer.addEventListener("click", (e) => {

      const button = e.target.closest("button");

      if (!button) return;

      const productId = Number(button.dataset.id);

      if (button.classList.contains("qty-btn")) {
        const change = Number(button.dataset.change);

        this.cart.updateQuantity(productId, change);
        this.renderCart();
      }

      if (button.classList.contains("delete-btn")) {
        this.cart.removeFromCart(productId);
        this.renderCart();
      }
    });
  }

  // ===================================
  // RENDER PRODUCTS
  // ===================================

  renderProducts() {

    this.productGrid.innerHTML = "";

    const filteredProducts =
      this.store.getFilteredProducts();

    if (filteredProducts.length === 0) {

      this.productGrid.innerHTML = `
        <p style="
          grid-column: 1/-1;
          text-align: center;
          color: #6b7280;
          padding: 40px 0;
        ">
          No products found.
        </p>
      `;

      return;
    }

    filteredProducts.forEach(product => {

      const card = document.createElement("div");

      card.className = "product-card";

      card.innerHTML = `

        ${
          product.tag
            ? `<span class="badge-tag ${product.tagClass}">
                ${product.tag}
              </span>`
            : ""
        }

        <div class="image-container">
          <img
            src="${product.image}"
            alt="${product.title}"
          />
        </div>

        <div class="product-details">

          <span class="product-category">
            ${product.category}
          </span>

          <h3 class="product-title">
            ${product.title}
          </h3>

          <span class="product-price">
            $${product.price.toFixed(2)}
          </span>

          <div class="actions">

            <button
              class="btn-add"
              data-id="${product.id}"
            >
              Add to Cart
            </button>

            <button
              class="btn-details"
              data-id="${product.id}"
            >
              Details
            </button>

          </div>

        </div>
      `;

      this.productGrid.appendChild(card);
    });
  }

  // ===================================
  // ADD TO CART
  // ===================================

  addToCart(productId) {

    const product = this.products.find(
      p => p.id === productId
    );

    if (!product) return;

    this.cart.addToCart(product);

    this.renderCart();
  }

  // ===================================
  // RENDER CART
  // ===================================

  renderCart() {

    this.cartItemsContainer.innerHTML = "";

    this.cart.items.forEach(item => {

      const product = item.product;

      const cartItem = document.createElement("div");

      cartItem.className = "cart-item";

      cartItem.innerHTML = `

        <img
          src="${product.image}"
          alt="${product.title}"
        />

        <div class="cart-item-info">

          <div class="cart-item-title">
            ${product.title}
          </div>

          <div class="cart-item-price">
            $${product.price.toFixed(2)}
          </div>

          <div class="quantity-controls">

            <button
              class="qty-btn"
              data-id="${product.id}"
              data-change="-1"
            >
              -
            </button>

            <span class="cart-item-qty">
              ${item.quantity}
            </span>

            <button
              class="qty-btn"
              data-id="${product.id}"
              data-change="1"
            >
              +
            </button>

          </div>

        </div>

        <button
          class="delete-btn"
          data-id="${product.id}"
        >
          <i class="fa-solid fa-trash-can"></i>
        </button>

      `;

      this.cartItemsContainer.appendChild(cartItem);
    });

    // Update cart summary
    this.cartCount.textContent =
      this.cart.getCount();

    this.subtotalPrice.textContent =
      `$${this.cart.getSubtotal().toFixed(2)}`;

    this.shippingPrice.textContent =
      `$${this.cart.getShipping().toFixed(2)}`;

    this.totalPrice.textContent =
      `$${this.cart.getTotal().toFixed(2)}`;
  }
}

// =====================================
// 6. PRODUCT DATA
// =====================================

const products = [

  {
    id: 1,
    title: "Wireless Bluetooth Headphones",
    category: "ELECTRONICS",
    price: 79.99,
    tag: "Bestseller",
    tagClass: "badge-bestseller",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&q=80"
  },

  {
    id: 2,
    title: "Smart Fitness Watch",
    category: "ELECTRONICS",
    price: 199.99,
    tag: "New",
    tagClass: "badge-new",
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&q=80"
  },

  {
    id: 3,
    title: "Organic Cotton T-Shirt",
    category: "CLOTHING",
    price: 24.99,
    tag: "Eco",
    tagClass: "badge-eco",
    image: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=500&q=80"
  },

  {
    id: 4,
    title: "Stainless Steel Water Bottle",
    category: "HOME",
    price: 29.99,
    tag: "Popular",
    tagClass: "badge-popular",
    image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=500&q=80"
  },

  {
    id: 5,
    title: "Vitamin C Serum",
    category: "BEAUTY",
    price: 34.99,
    tag: "Bestseller",
    tagClass: "badge-bestseller",
    image: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=500&q=80"
  },

  {
    id: 6,
    title: "Wireless Charging Pad",
    category: "ELECTRONICS",
    price: 39.99,
    tag: null,
    tagClass: null,
    image: "https://images.unsplash.com/photo-1622445268465-8428a36a2821?w=500&q=80"
  },

  {
    id: 7,
    title: "Linen Button-Down Shirt",
    category: "CLOTHING",
    price: 59.99,
    tag: "New",
    tagClass: "badge-new",
    image: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=500&q=80"
  },

  {
    id: 8,
    title: "Ceramic Coffee Mug Set",
    category: "HOME",
    price: 32.99,
    tag: null,
    tagClass: null,
    image: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=500&q=80"
  }

];

// =====================================
// 7. START APPLICATION
// =====================================

document.addEventListener("DOMContentLoaded", () => {

  const app = new ShoppingApp(products);

});
