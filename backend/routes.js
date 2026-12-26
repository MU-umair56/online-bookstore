
const express = require("express");
const pool = require("./database");

const router = express.Router();

// Check ID
function validId(id) {
    return Number.isInteger(Number(id)) && Number(id) > 0;
}

// Handle database errors
function handleError(err, res, next) {
    if (["23503", "23505", "23514", "22P02"].includes(err.code)) {
        return res.status(400).json({
            message: "Invalid data or record is being used"
        });
    }

    next(err);
}


// ==================== BOOKS ====================

// Get all books
router.get("/books", async (req, res, next) => {
    try {
        const result = await pool.query(
            "SELECT * FROM books ORDER BY book_id"
        );

        res.status(200).json(result.rows);
    } catch (err) {
        next(err);
    }
});

// Get one book
router.get("/books/:id", async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!validId(id)) {
            return res.status(400).json({ message: "Invalid book ID" });
        }

        const result = await pool.query(
            "SELECT * FROM books WHERE book_id = $1",
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Book not found" });
        }

        res.status(200).json(result.rows[0]);
    } catch (err) {
        next(err);
    }
});

// Add a book
router.post("/books", async (req, res, next) => {
    try {
        const { title, author, price, category_id, image, description } = req.body;

        if (
            typeof title !== "string" || !title.trim() ||
            typeof author !== "string" || !author.trim() ||
            price === undefined || price === ""
        ) {
            return res.status(400).json({
                message: "Title, author and price are required"
            });
        }

        if (!Number.isFinite(Number(price)) || Number(price) < 0) {
            return res.status(400).json({ message: "Invalid book price" });
        }

        if (
            category_id !== undefined &&
            category_id !== null &&
            category_id !== "" &&
            !validId(category_id)
        ) {
            return res.status(400).json({ message: "Invalid category ID" });
        }

        const result = await pool.query(
            `INSERT INTO books
            (title, author, price, category_id, image, description)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *`,
            [
                title.trim(),
                author.trim(),
                price,
                category_id || null,
                image || null,
                description || null
            ]
        );

        res.status(201).json({
            message: "Book added successfully",
            book: result.rows[0]
        });
    } catch (err) {
        handleError(err, res, next);
    }
});

// Update a book
router.put("/books/:id", async (req, res, next) => {
    try {
        const { id } = req.params;
        const { title, author, price, category_id, image, description } = req.body;

        if (!validId(id)) {
            return res.status(400).json({ message: "Invalid book ID" });
        }

        if (
            typeof title !== "string" || !title.trim() ||
            typeof author !== "string" || !author.trim() ||
            price === undefined || price === ""
        ) {
            return res.status(400).json({
                message: "Title, author and price are required"
            });
        }

        if (!Number.isFinite(Number(price)) || Number(price) < 0) {
            return res.status(400).json({ message: "Invalid book price" });
        }

        if (
            category_id !== undefined &&
            category_id !== null &&
            category_id !== "" &&
            !validId(category_id)
        ) {
            return res.status(400).json({ message: "Invalid category ID" });
        }

        const result = await pool.query(
            `UPDATE books
             SET title = $1, author = $2, price = $3,
                 category_id = $4, image = $5, description = $6
             WHERE book_id = $7
             RETURNING *`,
            [
                title.trim(),
                author.trim(),
                price,
                category_id || null,
                image || null,
                description || null,
                id
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Book not found" });
        }

        res.status(200).json({
            message: "Book updated successfully",
            book: result.rows[0]
        });
    } catch (err) {
        handleError(err, res, next);
    }
});

// Delete a book
router.delete("/books/:id", async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!validId(id)) {
            return res.status(400).json({ message: "Invalid book ID" });
        }

        const result = await pool.query(
            "DELETE FROM books WHERE book_id = $1 RETURNING *",
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Book not found" });
        }

        res.status(200).json({ message: "Book deleted successfully" });
    } catch (err) {
        handleError(err, res, next);
    }
});


// ==================== CATEGORIES ====================

// Get all categories
router.get("/categories", async (req, res, next) => {
    try {
        const result = await pool.query(
            "SELECT * FROM categories ORDER BY category_id"
        );

        res.status(200).json(result.rows);
    } catch (err) {
        next(err);
    }
});

// Add a category
router.post("/categories", async (req, res, next) => {
    try {
        const { category_name } = req.body;

        if (typeof category_name !== "string" || !category_name.trim()) {
            return res.status(400).json({
                message: "Category name is required"
            });
        }

        const result = await pool.query(
            "INSERT INTO categories (category_name) VALUES ($1) RETURNING *",
            [category_name.trim()]
        );

        res.status(201).json({
            message: "Category added successfully",
            category: result.rows[0]
        });
    } catch (err) {
        handleError(err, res, next);
    }
});

// Update a category
router.put("/categories/:id", async (req, res, next) => {
    try {
        const { id } = req.params;
        const { category_name } = req.body;

        if (!validId(id)) {
            return res.status(400).json({ message: "Invalid category ID" });
        }

        if (typeof category_name !== "string" || !category_name.trim()) {
            return res.status(400).json({
                message: "Category name is required"
            });
        }

        const result = await pool.query(
            `UPDATE categories
             SET category_name = $1
             WHERE category_id = $2
             RETURNING *`,
            [category_name.trim(), id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Category not found" });
        }

        res.status(200).json({
            message: "Category updated successfully",
            category: result.rows[0]
        });
    } catch (err) {
        handleError(err, res, next);
    }
});

// Delete a category
router.delete("/categories/:id", async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!validId(id)) {
            return res.status(400).json({ message: "Invalid category ID" });
        }

        const result = await pool.query(
            "DELETE FROM categories WHERE category_id = $1 RETURNING *",
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Category not found" });
        }

        res.status(200).json({ message: "Category deleted successfully" });
    } catch (err) {
        handleError(err, res, next);
    }
});


// ==================== ORDERS ====================

// Get all orders
router.get("/orders", async (req, res, next) => {
    try {
        const result = await pool.query(
            "SELECT * FROM orders ORDER BY order_date DESC"
        );

        res.status(200).json(result.rows);
    } catch (err) {
        next(err);
    }
});

// Get one order with items
router.get("/orders/:id", async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!validId(id)) {
            return res.status(400).json({ message: "Invalid order ID" });
        }

        const order = await pool.query(
            "SELECT * FROM orders WHERE order_id = $1",
            [id]
        );

        if (order.rows.length === 0) {
            return res.status(404).json({ message: "Order not found" });
        }

        const items = await pool.query(
            `SELECT order_items.*, books.title
             FROM order_items
             JOIN books ON order_items.book_id = books.book_id
             WHERE order_items.order_id = $1`,
            [id]
        );

        res.status(200).json({
            order: order.rows[0],
            items: items.rows
        });
    } catch (err) {
        next(err);
    }
});

// Add a new order
router.post("/orders", async (req, res, next) => {
    let client;
    let transactionStarted = false;

    try {
        client = await pool.connect();

        const {
            customer_name,
            customer_phone,
            customer_email,
            customer_city,
            customer_address,
            items
        } = req.body;

        if (
            typeof customer_name !== "string" || !customer_name.trim() ||
            typeof customer_phone !== "string" || !customer_phone.trim() ||
            typeof customer_city !== "string" || !customer_city.trim() ||
            typeof customer_address !== "string" || !customer_address.trim() ||
            !Array.isArray(items) || items.length === 0
        ) {
            return res.status(400).json({
                message: "Customer details and order items are required"
            });
        }

        for (const item of items) {
            if (
                !validId(item.book_id) ||
                !Number.isInteger(Number(item.quantity)) ||
                Number(item.quantity) < 1
            ) {
                return res.status(400).json({
                    message: "Invalid book ID or quantity"
                });
            }
        }

        await client.query("BEGIN");
        transactionStarted = true;

        let total = 0;
        const orderItems = [];

        for (const item of items) {
            const book = await client.query(
                "SELECT book_id, price FROM books WHERE book_id = $1",
                [item.book_id]
            );

            if (book.rows.length === 0) {
                const error = new Error("Book not found");
                error.statusCode = 400;
                throw error;
            }

            const price = Number(book.rows[0].price);
            const quantity = Number(item.quantity);

            total += price * quantity;

            orderItems.push({
                book_id: book.rows[0].book_id,
                quantity,
                price
            });
        }

        const order = await client.query(
            `INSERT INTO orders
            (customer_name, customer_phone, customer_email,
             customer_city, customer_address, total_amount)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *`,
            [
                customer_name.trim(),
                customer_phone.trim(),
                customer_email || null,
                customer_city.trim(),
                customer_address.trim(),
                total
            ]
        );

        for (const item of orderItems) {
            await client.query(
                `INSERT INTO order_items
                (order_id, book_id, quantity, price)
                VALUES ($1, $2, $3, $4)`,
                [
                    order.rows[0].order_id,
                    item.book_id,
                    item.quantity,
                    item.price
                ]
            );
        }

        await client.query("COMMIT");
        transactionStarted = false;

        res.status(201).json({
            message: "Order placed successfully",
            order: order.rows[0]
        });
    } catch (err) {
        if (client && transactionStarted) {
            await client.query("ROLLBACK").catch(() => {});
        }

        if (err.statusCode === 400) {
            return res.status(400).json({ message: err.message });
        }

        handleError(err, res, next);
    } finally {
        if (client) {
            client.release();
        }
    }
});

// Update order customer details
router.put("/orders/:id", async (req, res, next) => {
    try {
        const { id } = req.params;
        const {
            customer_name,
            customer_phone,
            customer_email,
            customer_city,
            customer_address
        } = req.body;

        if (!validId(id)) {
            return res.status(400).json({ message: "Invalid order ID" });
        }

        if (
            typeof customer_name !== "string" || !customer_name.trim() ||
            typeof customer_phone !== "string" || !customer_phone.trim() ||
            typeof customer_city !== "string" || !customer_city.trim() ||
            typeof customer_address !== "string" || !customer_address.trim()
        ) {
            return res.status(400).json({
                message: "Required customer details are missing"
            });
        }

        const result = await pool.query(
            `UPDATE orders
             SET customer_name = $1, customer_phone = $2,
                 customer_email = $3, customer_city = $4,
                 customer_address = $5
             WHERE order_id = $6
             RETURNING *`,
            [
                customer_name.trim(),
                customer_phone.trim(),
                customer_email || null,
                customer_city.trim(),
                customer_address.trim(),
                id
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Order not found" });
        }

        res.status(200).json({
            message: "Order updated successfully",
            order: result.rows[0]
        });
    } catch (err) {
        handleError(err, res, next);
    }
});

// Delete an order
router.delete("/orders/:id", async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!validId(id)) {
            return res.status(400).json({ message: "Invalid order ID" });
        }

        const result = await pool.query(
            "DELETE FROM orders WHERE order_id = $1 RETURNING *",
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Order not found" });
        }

        res.status(200).json({ message: "Order deleted successfully" });
    } catch (err) {
        handleError(err, res, next);
    }
});


module.exports = router;
