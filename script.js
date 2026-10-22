
const products = [
    {
        id: 1,
        name: "Wireless Headphones",
        category: "electronics",
        price: 2499,
        rating: 4.8,
        image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80"
    },
    {
        id: 2,
        name: "Smart Watch",
        category: "electronics",
        price: 3299,
        rating: 4.6,
        image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80"
    },
    {
        id: 3,
        name: "Classic Sneakers",
        category: "fashion",
        price: 1899,
        rating: 4.5,
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80"
    },
    {
        id: 4,
        name: "Travel Backpack",
        category: "fashion",
        price: 1499,
        rating: 4.7,
        image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=600&q=80"
    },
    {
        id: 5,
        name: "Sunglasses",
        category: "fashion",
        price: 999,
        rating: 4.3,
        image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=600&q=80"
    },
    {
        id: 6,
        name: "Desk Lamp",
        category: "home",
        price: 1299,
        rating: 4.4,
        image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=600&q=80"
    },
    {
        id: 7,
        name: "Coffee Mug",
        category: "home",
        price: 399,
        rating: 4.2,
        image: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=600&q=80"
    },
    {
        id: 8,
        name: "Bluetooth Speaker",
        category: "electronics",
        price: 1799,
        rating: 4.6,
        image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=600&q=80"
    }
];

const cart = new Map();

let activeCategory = "all";
let searchTerm = "";

const productGrid = document.getElementById("productGrid");
const searchInput = document.getElementById("searchInput");
const cartPanel = document.getElementById("cartPanel");
const cartOverlay = document.getElementById("cartOverlay");
const cartItems = document.getElementById("cartItems");
const cartCount = document.getElementById("cartCount");
const cartTotal = document.getElementById("cartTotal");

const currency = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
});

function formatPrice(price) {
    return currency.format(price);
}

// Display products
function renderProducts() {
    const filteredProducts = products.filter(product => {
        const categoryMatch =
            activeCategory === "all" ||
            product.category === activeCategory;

        const searchMatch = product.name
            .toLowerCase()
            .includes(searchTerm.toLowerCase());

        return categoryMatch && searchMatch;
    });

    if (filteredProducts.length === 0) {
        productGrid.innerHTML = `
            <div class="no-products">
                <h3>No products found</h3>
                <p>Try another search.</p>
            </div>
        `;
        return;
    }

    productGrid.innerHTML = filteredProducts.map(product => `
        <article class="product-card">
            <div class="product-image">
                <img src="${product.image}"
                     alt="${product.name}"
                     loading="lazy">
                <span class="product-category">
                    ${product.category}
                </span>
            </div>

            <div class="product-info">
                <h3>${product.name}</h3>

                <p class="rating">
                    ★★★★★ (${product.rating})
                </p>

                <div class="product-bottom">
                    <span class="price">
                        ${formatPrice(product.price)}
                    </span>

                    <button class="add-btn"
                            data-add="${product.id}">
                        + Add
                    </button>
                </div>
            </div>
        </article>
    `).join("");
}

// Search
function updateSearch() {
    searchTerm = searchInput.value.trim();
    renderProducts();
}

searchInput.addEventListener("input", updateSearch);

document.getElementById("searchBtn")
    .addEventListener("click", updateSearch);

// Category filters
document.getElementById("categoryFilters")
    .addEventListener("click", event => {
        const button = event.target.closest("[data-category]");

        if (!button) return;

        activeCategory = button.dataset.category;

        document.querySelectorAll(".filter-btn").forEach(btn => {
            btn.classList.toggle("active", btn === button);
        });

        renderProducts();
    });

// Add products to cart
productGrid.addEventListener("click", event => {
    const button = event.target.closest("[data-add]");

    if (!button) return;

    const id = Number(button.dataset.add);
    cart.set(id, (cart.get(id) || 0) + 1);

    renderCart();
    openCart();
});

// Change quantity or remove products
cartItems.addEventListener("click", event => {
    const button = event.target.closest("[data-action]");

    if (!button) return;

    const id = Number(button.dataset.id);
    const action = button.dataset.action;
    const quantity = cart.get(id) || 0;

    if (action === "increase") {
        cart.set(id, quantity + 1);
    }

    if (action === "decrease") {
        if (quantity <= 1) {
            cart.delete(id);
        } else {
            cart.set(id, quantity - 1);
        }
    }

    if (action === "remove") {
        cart.delete(id);
    }

    renderCart();
});

// Display cart
function renderCart() {
    const entries = [...cart.entries()];

    const count = entries.reduce(
        (sum, [, quantity]) => sum + quantity, 0
    );

    const total = entries.reduce((sum, [id, quantity]) => {
        const product = products.find(item => item.id === id);
        return sum + product.price * quantity;
    }, 0);

    cartCount.textContent = count;
    cartTotal.textContent = formatPrice(total);

    if (entries.length === 0) {
        cartItems.innerHTML = `
            <div class="empty-cart">
                <h3>Your cart is empty!</h3>
                <p>Add products to get started.</p>
            </div>
        `;
        return;
    }

    cartItems.innerHTML = entries.map(([id, quantity]) => {
        const product = products.find(item => item.id === id);

        return `
            <div class="cart-item">
                <img src="${product.image}" alt="${product.name}">

                <div class="cart-item-details">
                    <h3>${product.name}</h3>

                    <p class="item-price">
                        ${formatPrice(product.price * quantity)}
                    </p>

                    <div class="quantity-controls">
                        <button data-action="decrease" data-id="${id}">
                            -
                        </button>

                        <span>${quantity}</span>

                        <button data-action="increase" data-id="${id}">
                            +
                        </button>

                        <button class="remove-btn"
                                data-action="remove"
                                data-id="${id}">
                            Remove
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join("");
}

// Open cart
function openCart() {
    cartPanel.classList.add("open");
    cartOverlay.classList.add("open");
    cartPanel.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
}

// Close cart
function closeCart() {
    cartPanel.classList.remove("open");
    cartOverlay.classList.remove("open");
    cartPanel.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
}

document.getElementById("cartToggle")
    .addEventListener("click", openCart);

document.getElementById("closeCart")
    .addEventListener("click", closeCart);

cartOverlay.addEventListener("click", closeCart);

document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        closeCart();
    }
});

// Demo checkout
document.getElementById("checkoutBtn")
    .addEventListener("click", () => {
        if (cart.size === 0) {
            alert("Your cart is empty!");
            return;
        }

        alert(
            "Demo checkout\n" +
            "Total: " + cartTotal.textContent +
            "\nNo actual payment will be processed."
        );
    });

// Start the website
renderProducts();
renderCart();
