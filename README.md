# Leaf & Lore – Online Bookstore

A responsive full-stack online bookstore web application developed as a BS Computer Science Web Development term project at Kohat University of Science & Technology (KUST).

## 1. Project Overview

Leaf & Lore is an online bookstore that allows customers to browse books, view book details, manage a shopping cart, and place orders using Cash on Delivery.

The application also includes an Admin Panel for managing books through Create, Read, Update, and Delete operations.

## 2. Technologies Used

**Frontend**
- HTML5
- CSS3
- JavaScript
- Bootstrap 5.3.3
- Fetch API
- Browser localStorage

**Backend**
- Node.js
- Express.js
- REST API
- PostgreSQL `pg` package
- dotenv

**Database**
- PostgreSQL

**Development Tools**
- Visual Studio Code
- pgAdmin
- Git and GitHub

## 3. Main Features

- Responsive Home Page
- Browse Books
- Search Books by Title
- Filter Books by Category
- View Individual Book Details
- Add Books to Shopping Cart
- Update Cart Quantities
- Remove Cart Items
- Calculate Cart Total
- Checkout and Place Orders
- Cash on Delivery
- Admin Panel for Book Management
- PostgreSQL Database Integration
- REST API Communication using Fetch API

## 4. Database Structure

The application uses four related PostgreSQL tables:

| Table | Purpose |
|---|---|
| categories | Stores book categories |
| books | Stores book information |
| orders | Stores customer order information |
| order_items | Stores books and quantities included in orders |

**Database Relationships**
- One category can contain multiple books.
- A book can belong to zero or one category.
- One order can contain multiple order items.
- One book can appear in multiple order items.
- Deleting an order also deletes its associated order items through `ON DELETE CASCADE`.

The database includes primary keys, foreign keys, unique constraints, NOT NULL constraints, and CHECK constraints.

## 5. REST API Endpoints

Base URL: `/api`

### Books

| Method | Endpoint | Description |
|---|---|---|
| GET | `/books` | Retrieve all books |
| GET | `/books/:id` | Retrieve a specific book |
| POST | `/books` | Add a new book |
| PUT | `/books/:id` | Update a book |
| DELETE | `/books/:id` | Delete a book |

### Categories

| Method | Endpoint | Description |
|---|---|---|
| GET | `/categories` | Retrieve all categories |
| POST | `/categories` | Add a category |
| PUT | `/categories/:id` | Update a category |
| DELETE | `/categories/:id` | Delete a category |

### Orders

| Method | Endpoint | Description |
|---|---|---|
| GET | `/orders` | Retrieve all orders |
| GET | `/orders/:id` | Retrieve a specific order and its items |
| POST | `/orders` | Create an order |
| PUT | `/orders/:id` | Update order information |
| DELETE | `/orders/:id` | Delete an order |

Full CRUD operations are implemented for Books, Categories, and Orders.

## 6. Project Setup

### Prerequisites
- Node.js and npm
- PostgreSQL
- Visual Studio Code or another code editor

### Step 1: Clone the Repository

```bash
git clone https://github.com/MU-umair56/online-bookstore.git
```

### Step 2: Navigate to the Project

```bash
cd online-bookstore
```

### Step 3: Install Dependencies

```bash
npm install
```

### Step 4: Create Environment Variables

Create a `.env` file in the project root:

```env
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=book_store
DB_USER=postgres
DB_PASSWORD=YOUR_DATABASE_PASSWORD
```

Replace `YOUR_DATABASE_PASSWORD` with your PostgreSQL password.

### Step 5: Set Up PostgreSQL

1. Open pgAdmin.
2. Create a database named `book_store`.
3. Open the `database/bookstore.sql` file.
4. Execute its SQL statements in the `book_store` database.

### Step 6: Start the Application

```bash
npm start
```

Open the application:

```text
http://localhost:5000
```

## 7. Project Structure

```text
online-bookstore/
│
├── backend/
│   ├── server.js
│   ├── routes.js
│   └── database.js
│
├── database/
│   └── bookstore.sql
│
├── frontend/
│   ├── index.html
│   ├── books.html
│   ├── details.html
│   ├── cart.html
│   ├── checkout.html
│   ├── admin.html
│   ├── style.css
│   ├── script.js
│   └── images/
│
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

The `.env` file must be created locally and is excluded from Git using `.gitignore`.

## 8. Validation and Error Handling

- Frontend form validation.
- Backend input validation.
- Parameterized SQL queries.
- PostgreSQL constraints.
- Centralized Express error-handling middleware.
- Appropriate HTTP status codes: 200, 201, 400, 404, and 500.
- PostgreSQL transaction handling for order creation.

During checkout, the backend retrieves actual book prices from the database and calculates the order total before saving the order.

## 9. Project Deliverables and Deployment

- Project source code.
- GitHub repository with meaningful commits.
- Software Requirements Specification (SRS) with ER Diagram.
- README documentation.
- Vercel deployment.

**GitHub Repository:** [View Repository](https://github.com/MU-umair56/online-bookstore)

**Live Application:** [Leaf & Lore – Online Bookstore](https://online-bookstore-woad-ten.vercel.app)

## 10. Project Purpose

This project demonstrates practical implementation of responsive frontend development, Node.js backend development, REST API design, PostgreSQL database design, CRUD operations, and full-stack web application integration.