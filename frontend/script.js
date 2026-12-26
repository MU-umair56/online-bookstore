
// ===== API Configuration =====

const API = "/api";

// ===== Helper Functions =====

const getElement = (id) => document.getElementById(id);

const formatPrice = (price) =>
    `Rs. ${Number(price).toLocaleString("en-PK")}`;

const escapeHTML = (value) =>
    String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);

const getCart = () =>
    JSON.parse(localStorage.getItem("cart") || "[]");

const saveCart = (cart) =>
    localStorage.setItem("cart", JSON.stringify(cart));

async function fetchData(url, options = {}) {
    const response = await fetch(url, options);

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(
            data.message || "Request failed. Please try again."
        );
    }

    return data;
}

// ===== Book Cards =====

function createBookCard(book) {
    return `
        <div class="col-6 col-md-4 col-lg-3">
            <div class="book-card">
                <img src="images/${escapeHTML(book.image || "")}"
                     alt="${escapeHTML(book.title)}">

                <div class="card-body">
                    <h3>${escapeHTML(book.title)}</h3>

                    <p class="author-name">
                        ${escapeHTML(book.author)}
                    </p>

                    <p class="book-price">
                        ${formatPrice(book.price)}
                    </p>

                    <a href="details.html?id=${encodeURIComponent(book.book_id)}"
                       class="btn w-100">
                        View Details
                    </a>
                </div>
            </div>
        </div>
    `;
}

// ===== Featured Books =====

async function loadFeaturedBooks() {
    const container = getElement("featuredBooks");

    if (!container) return;

    const books = await fetchData(`${API}/books`);

    container.innerHTML = books
        .slice(0, 4)
        .map(createBookCard)
        .join("");
}

// ===== Book Catalog =====

let allBooks = [];

async function loadBooks() {
    const container = getElement("bookList");

    if (!container) return;

    allBooks = await fetchData(`${API}/books`);

    const categories = await fetchData(`${API}/categories`);
    const filter = getElement("categoryFilter");

    categories.forEach(category => {
        const option = document.createElement("option");

        option.value = category.category_id;
        option.textContent = category.category_name;

        filter.appendChild(option);
    });

    renderBooks();

    getElement("searchBooks")
        .addEventListener("input", renderBooks);

    filter.addEventListener("change", renderBooks);
}

// ===== Search and Filter =====

function renderBooks() {
    const search = getElement("searchBooks")
        .value.toLowerCase().trim();

    const category = getElement("categoryFilter").value;

    const filteredBooks = allBooks.filter(book => {
        const matchTitle = book.title
            .toLowerCase().includes(search);

        const matchCategory =
            !category ||
            String(book.category_id) === category;

        return matchTitle && matchCategory;
    });

    getElement("bookList").innerHTML =
        filteredBooks.length
            ? filteredBooks.map(createBookCard).join("")
            : "<p>No books found.</p>";
}

// ===== Book Details =====

async function loadBookDetails() {
    if (!getElement("detailTitle")) return;

    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");

    if (!id) {
        window.location.href = "books.html";
        return;
    }

    const book = await fetchData(
        `${API}/books/${encodeURIComponent(id)}`
    );

    const categories = await fetchData(`${API}/categories`);

    const category = categories.find(
        item => item.category_id === book.category_id
    );

    getElement("detailImage").src =
        `images/${escapeHTML(book.image || "")}`;

    getElement("detailImage").alt = escapeHTML(book.title);
    getElement("detailTitle").textContent = book.title;
    getElement("detailAuthor").textContent = book.author;

    getElement("detailCategory").textContent =
        category ? category.category_name : "Uncategorized";

    getElement("detailPrice").textContent =
        formatPrice(book.price);

    getElement("detailDescription").textContent =
        book.description || "";

    getElement("addToCartBtn").addEventListener(
        "click", () => addToCart(book)
    );
}

// ===== Add to Cart =====

function addToCart(book) {
    const cart = getCart();

    const existing = cart.find(
        item => String(item.id) === String(book.book_id)
    );

    if (existing) {
        existing.quantity++;
    } else {
        cart.push({
            id: book.book_id,
            title: book.title,
            author: book.author,
            price: Number(book.price),
            image: book.image,
            quantity: 1
        });
    }

    saveCart(cart);

    alert("Book added to cart successfully!");
}

// ===== Calculate Total =====

function calculateTotal(cart) {
    return cart.reduce(
        (total, item) =>
            total + item.price * item.quantity,
        0
    );
}

// ===== Display Cart =====

function displayCart() {
    const container = getElement("cartItems");

    if (!container) return;

    const cart = getCart();

    if (cart.length === 0) {
        container.innerHTML = `
            <div class="empty-cart">
                <h3>Your cart is empty</h3>
                <p>Explore our book collection.</p>
            </div>
        `;
    } else {
        container.innerHTML = cart.map(item => `
            <div class="cart-item">
                <img src="images/${escapeHTML(item.image || "")}"
                     alt="${escapeHTML(item.title)}">

                <div class="cart-item-info">
                    <h3>${escapeHTML(item.title)}</h3>

                    <p>${formatPrice(item.price)}</p>

                    <div class="quantity-control">
                        <button type="button"
                                data-id="${escapeHTML(item.id)}"
                                data-change="-1">
                            −
                        </button>

                        <span>${item.quantity}</span>

                        <button type="button"
                                data-id="${escapeHTML(item.id)}"
                                data-change="1">
                            +
                        </button>
                    </div>
                </div>

                <button type="button"
                        class="remove-btn"
                        data-id="${escapeHTML(item.id)}">
                    Remove
                </button>
            </div>
        `).join("");
    }

    const total = calculateTotal(cart);

    getElement("cartSubtotal").textContent =
        formatPrice(total);

    getElement("cartTotal").textContent =
        formatPrice(total);

    const checkoutBtn = getElement("checkoutBtn");

    checkoutBtn.classList.toggle("disabled", cart.length === 0);

    checkoutBtn.setAttribute(
        "aria-disabled", String(cart.length === 0)
    );
}

// ===== Cart Button Actions =====

function setupCartActions() {
    const container = getElement("cartItems");

    if (!container) return;

    container.addEventListener("click", event => {
        const button = event.target.closest("button");

        if (!button) return;

        const id = button.dataset.id;

        if (button.classList.contains("remove-btn")) {
            removeFromCart(id);
        } else if (button.dataset.change) {
            changeQuantity(id, Number(button.dataset.change));
        }
    });

    const checkoutBtn = getElement("checkoutBtn");

    checkoutBtn.addEventListener("click", event => {
        if (getCart().length === 0) {
            event.preventDefault();
        }
    });
}

// ===== Update Quantity =====

function changeQuantity(id, change) {
    const cart = getCart();

    const item = cart.find(
        item => String(item.id) === String(id)
    );

    if (!item) return;

    item.quantity += change;

    const updatedCart = cart.filter(
        item => item.quantity > 0
    );

    saveCart(updatedCart);
    displayCart();
}

// ===== Remove Item =====

function removeFromCart(id) {
    const cart = getCart().filter(
        item => String(item.id) !== String(id)
    );

    saveCart(cart);
    displayCart();
}

// ===== Checkout Summary =====

function displayCheckout() {
    const container = getElement("checkoutItems");

    if (!container) return;

    const cart = getCart();
    const total = calculateTotal(cart);

    container.innerHTML = cart.length
        ? cart.map(item => `
            <div class="checkout-item">
                <span>
                    ${escapeHTML(item.title)} × ${item.quantity}
                </span>

                <span>
                    ${formatPrice(item.price * item.quantity)}
                </span>
            </div>
        `).join("")
        : "<p>Your cart is empty.</p>";

    getElement("checkoutSubtotal").textContent =
        formatPrice(total);

    getElement("checkoutTotal").textContent =
        formatPrice(total);

    getElement("placeOrderBtn").disabled =
        cart.length === 0;
}

// ===== Place Order =====

function setupCheckout() {
    const form = getElement("checkoutForm");

    if (!form) return;

    form.addEventListener("submit", async event => {
        event.preventDefault();

        const cart = getCart();

        if (cart.length === 0) {
            alert("Your cart is empty.");
            return;
        }

        const order = {
            customer_name: getElement("customerName").value.trim(),
            customer_phone: getElement("customerPhone").value.trim(),
            customer_email: getElement("customerEmail").value.trim(),
            customer_city: getElement("customerCity").value.trim(),
            customer_address: getElement("customerAddress").value.trim(),

            items: cart.map(item => ({
                book_id: item.id,
                quantity: item.quantity
            }))
        };

        const button = getElement("placeOrderBtn");
        button.disabled = true;

        try {
            await fetchData(`${API}/orders`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(order)
            });

            localStorage.removeItem("cart");

            alert("Order placed successfully!");

            window.location.href = "index.html";

        } catch (error) {
            alert(error.message);
            button.disabled = false;
        }
    });
}

// ===== Admin Panel =====

async function loadAdminPanel() {
    const form = getElement("adminBookForm");

    if (!form) return;

    const categories = await fetchData(`${API}/categories`);
    const categorySelect = getElement("bookCategory");

    categories.forEach(category => {
        const option = document.createElement("option");

        option.value = category.category_id;
        option.textContent = category.category_name;

        categorySelect.appendChild(option);
    });

    await loadAdminBooks();

    form.addEventListener("submit", saveAdminBook);

    getElement("cancelEditBtn").addEventListener(
        "click", resetAdminForm
    );
}

// ===== Display Admin Books =====

async function loadAdminBooks() {
    const books = await fetchData(`${API}/books`);
    const container = getElement("adminBookList");

    if (books.length === 0) {
        container.innerHTML = `
            <tr>
                <td colspan="4" class="text-center">
                    No books available.
                </td>
            </tr>
        `;
        return;
    }

    container.innerHTML = books.map(book => `
        <tr>
            <td>${escapeHTML(book.title)}</td>
            <td>${escapeHTML(book.author)}</td>
            <td>${formatPrice(book.price)}</td>
            <td>
                <button type="button"
                        class="btn btn-sm btn-primary"
                        data-edit="${book.book_id}">
                    Edit
                </button>

                <button type="button"
                        class="btn btn-sm btn-danger"
                        data-delete="${book.book_id}">
                    Delete
                </button>
            </td>
        </tr>
    `).join("");

    container.onclick = async event => {
        const editButton = event.target.closest("[data-edit]");
        const deleteButton = event.target.closest("[data-delete]");

        if (editButton) {
            await editAdminBook(editButton.dataset.edit);
        }

        if (deleteButton) {
            await deleteAdminBook(deleteButton.dataset.delete);
        }
    };
}

// ===== Add and Update Book =====

async function saveAdminBook(event) {
    event.preventDefault();

    const id = getElement("bookId").value;

    const book = {
        title: getElement("bookTitle").value.trim(),
        author: getElement("bookAuthor").value.trim(),
        price: Number(getElement("bookPrice").value),
        category_id: Number(getElement("bookCategory").value),
        image: getElement("bookImage").value.trim(),
        description: getElement("bookDescription").value.trim()
    };

    const button = getElement("saveBookBtn");
    const message = getElement("adminMessage");

    button.disabled = true;
    message.textContent = "";

    try {
        const url = id
            ? `${API}/books/${id}`
            : `${API}/books`;

        await fetchData(url, {
            method: id ? "PUT" : "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(book)
        });

        message.textContent = id
            ? "Book updated successfully!"
            : "Book added successfully!";

        message.style.color = "green";

        resetAdminForm();
        await loadAdminBooks();

    } catch (error) {
        message.textContent = error.message;
        message.style.color = "red";
    } finally {
        button.disabled = false;
    }
}

// ===== Edit Book =====

async function editAdminBook(id) {
    const message = getElement("adminMessage");

    try {
        const book = await fetchData(`${API}/books/${id}`);

        getElement("bookId").value = book.book_id;
        getElement("bookTitle").value = book.title;
        getElement("bookAuthor").value = book.author;
        getElement("bookPrice").value = book.price;
        getElement("bookCategory").value = book.category_id || "";
        getElement("bookImage").value = book.image || "";
        getElement("bookDescription").value = book.description || "";

        getElement("adminFormTitle").textContent = "Edit Book";
        getElement("saveBookBtn").textContent = "Update Book";
        getElement("cancelEditBtn").hidden = false;

        message.textContent = "";

        getElement("adminBookForm").scrollIntoView({
            behavior: "smooth"
        });

    } catch (error) {
        message.textContent = error.message;
        message.style.color = "red";
    }
}

// ===== Delete Book =====

async function deleteAdminBook(id) {
    if (!confirm("Are you sure you want to delete this book?")) {
        return;
    }

    const message = getElement("adminMessage");

    try {
        await fetchData(`${API}/books/${id}`, {
            method: "DELETE"
        });

        message.textContent = "Book deleted successfully!";
        message.style.color = "green";

        await loadAdminBooks();

    } catch (error) {
        message.textContent = error.message;
        message.style.color = "red";
    }
}

// ===== Reset Admin Form =====

function resetAdminForm() {
    getElement("adminBookForm").reset();
    getElement("bookId").value = "";

    getElement("adminFormTitle").textContent = "Add New Book";
    getElement("saveBookBtn").textContent = "Add Book";
    getElement("cancelEditBtn").hidden = true;
}

// ===== Initialize Website =====

document.addEventListener("DOMContentLoaded", async () => {
    displayCart();
    setupCartActions();
    displayCheckout();
    setupCheckout();

    try {
        await loadFeaturedBooks();
    } catch (error) {
        console.error("Featured Books Error:", error);
    }

    try {
        await loadBooks();
    } catch (error) {
        console.error("Books Catalog Error:", error);
    }

    try {
        await loadBookDetails();
    } catch (error) {
        console.error("Book Details Error:", error);
    }

    try {
        await loadAdminPanel();
    } catch (error) {
        console.error("Admin Panel Error:", error);

        const message = getElement("adminMessage");

        if (message) {
            message.textContent = error.message;
            message.style.color = "red";
        }
    }
});
