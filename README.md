# Manjali Kitchenware E-Commerce App

A premium, highly aesthetic online kitchenware store created using modern Vanilla HTML5, CSS3, and ES6 JavaScript Modules.

## Features

- **Google Sign-In Simulation**: Interactive Google account selector. Use `@manjali.com` email handles to authenticate as an Admin.
- **Dynamic Catalog**: Full product listing with live search, category filtration, price sorting, and detailed view overlay modals.
- **Advanced Shopping Cart**: Slides from the right with quantity adjustments, subtotal summaries, and interactive badge alerts.
- **Secure Checkout & Receipts**: Integrated order verification checking stock and generating detailed receipts.
- **Admin Dashboard**: Contains real-time metrics (Revenue, Total Orders, Stock, Low Stock Indicators) and full CRUD management for inventories and orders.

## Project Structure

```
d:/manjali/
├── index.html         # Main entry point & templates
├── styles.css         # Boutique dark-theme styling
├── app.js             # Navigation router & state manager
├── package.json       # Development script configurations
└── js/
    ├── db.js          # LocalStorage database & seed products
    ├── auth.js        # Google authentication simulator
    ├── user.js        # Catalogue & shopping cart logic
    ├── admin.js       # Admin CRUD dashboard
    └── ui.js          # Reusable alerts and loaders
```

## Running the Project

You can run this project in two ways:

### Option 1: Simple Local Server (No installation required)
Open a terminal in the folder and run:
```bash
npx serve
```
Or if you have Python installed:
```bash
python -m http.server 8000
```
Then visit `http://localhost:8000` or the port shown in your terminal.

### Option 2: Dev Server with Vite (Recommended for hot-reloading)
Install the dependencies and run the server:
```bash
npm install
npm run dev
```
Then open the provided local URL in your browser.
