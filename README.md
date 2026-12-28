# NEXCORE

**Powering Your Next Experience**

NEXCORE is a full-stack gaming hardware e-commerce platform built with the **MERN stack**. It allows customers to explore gaming hardware, configure custom PCs, receive AI-powered product recommendations, and purchase components through a secure checkout system.

The platform also includes an admin dashboard for managing products, orders, customers, promotions, and return requests.

---

## ✨ Features

### 🛒 Gaming Hardware Storefront
- Browse gaming hardware, PC components, and peripherals.
- Search and filter products by category, name, and price.
- Sort products by price and newest arrivals.
- View detailed product information, images, specifications, and availability.
- Support for promotional pricing and discounted products.

### 🖥️ Custom PC Builder
- Configure custom PC builds using available components.
- Select CPUs, GPUs, motherboards, RAM, storage, power supplies, cabinets, and coolers.
- Check component compatibility during selection.
- Prevent incompatible components from being added to a build.
- Display product images and running build totals.
- Add selected components to the shopping cart.

### 🤖 AI Recommendation Assistant
- AI-powered assistance for choosing gaming hardware.
- Get component recommendations based on user requirements.
- Product recommendations linked to the store catalogue.
- Add recommended products directly to the cart.
- Save and access chat history for logged-in users.

### 🛍️ Cart & Wishlist
- Add, update, and remove cart items.
- Persistent cart management for authenticated users.
- Wishlist functionality for saving favourite products.
- Display product quantities and pricing.
- Apply discounted product prices to order calculations.

### 🔐 Authentication & User Accounts
- User registration and login.
- JWT-based authentication.
- Password hashing using `bcryptjs`.
- Protected customer and admin routes.
- User profile and saved address management.
- Order history and order details.

### 💳 Checkout & Payments
- Secure online payments using Stripe Checkout.
- Support for full wallet payments.
- Support for combined wallet and Stripe payments.
- Automatically apply available wallet balance to orders.
- Server-side order total and discount calculations.
- Clear the cart after successful payment.
- Restore reserved wallet funds when Stripe payments fail or expire.

### 👛 Wallet & Returns
- Display wallet balance and transaction history.
- Credit wallet refunds for approved product returns.
- Track return request status.
- Prevent duplicate wallet refund processing.
- Support wallet credits and debits.

### ⚙️ Admin Dashboard
- Dashboard overview and store management.
- Create, edit, and delete products.
- Upload multiple product images.
- Product image cropping and management.
- Manage product specifications and PC compatibility data.
- Manage customer orders and update order statuses.
- Manage return and refund requests.
- Manage promotional banners and discounts.
- View customer, payment, and sales-related information.

### 📧 Email Notifications
- Transactional email integration using Resend.

---

## 🛠️ Tech Stack

### Frontend (`client/`)

| Technology | Purpose |
|---|---|
| React 19 | UI development |
| Vite | Development server and build tool |
| Tailwind CSS v4 | Styling and responsive layouts |
| Redux Toolkit | Global state management |
| React Router DOM v7 | Client-side routing |
| Axios | API communication |
| Lucide React | Icons |
| React Easy Crop | Image cropping |

### Backend (`server/`)

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express 5 | REST API development |
| MongoDB | Database |
| Mongoose | Database modelling |
| JWT | Authentication |
| bcryptjs | Password hashing |
| Multer | Image uploads |
| Stripe | Online payment processing |
| Resend | Transactional emails |
| dotenv | Environment configuration |
| CORS | Cross-origin request handling |

---

## 📁 Project Structure

```text
NEXCORE/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── features/
│   │   ├── store/
│   │   ├── hooks/
│   │   └── App.jsx
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── uploads/
│   ├── seedProducts.js
│   ├── package.json
│   └── server.js
│
└── README.md
```

---

## 🚀 Getting Started

Follow these steps to run NEXCORE locally.

### Prerequisites

Make sure you have installed:

- Node.js (LTS recommended)
- npm
- MongoDB Atlas account or a local MongoDB instance
- Stripe account for payment testing
- Resend account for email functionality

### 1. Clone the Repository

```bash
git clone https://github.com/jishnusanthosh/NEXCORE.git

cd NEXCORE
```

### 2. Setup the Backend

```bash
cd server

npm install
```

Create a `.env` file inside the `server/` directory.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
CLIENT_URL=http://localhost:5173

STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret

RESEND_API_KEY=your_resend_api_key
```

Add any other environment variables required by your project configuration.

Start the backend development server:

```bash
npm run dev
```

### 3. Setup the Frontend

Open a new terminal:

```bash
cd client

npm install
```

Create a `.env` file inside the `client/` directory:

```env
VITE_API_URL=http://localhost:5000/api/v1
```

Start the frontend development server:

```bash
npm run dev
```

### 4. Open the Application

```text
Frontend: http://localhost:5173
Backend:  http://localhost:5000
```

---

## 💳 Stripe Payment Testing

For local Stripe webhook testing, install the [Stripe CLI](https://docs.stripe.com/stripe-cli) and authenticate it with your Stripe account.

Run:

```bash
stripe listen --events checkout.session.completed,checkout.session.expired,checkout.session.async_payment_failed --forward-to localhost:5000/api/v1/orders/webhook
```

Use the webhook signing secret provided by Stripe CLI as `STRIPE_WEBHOOK_SECRET` in the backend `.env` file.

Restart the backend after updating environment variables.

For Stripe test payments, use Stripe's official test card:

```text
Card Number: 4242 4242 4242 4242
Expiry: Any future date
CVC: Any 3 digits
ZIP: Any valid ZIP code
```

---

## 🔒 Security Notes

- Never commit `.env` files or expose API keys.
- Use strong JWT secrets.
- Keep Stripe secret keys on the backend only.
- Validate payment events using Stripe webhook signatures.
- Protect admin routes with authentication and authorization middleware.
- Validate uploaded files and user-submitted data on the server.

---

## 📌 Future Improvements

- Advanced PC compatibility validation.
- Product reviews and ratings.
- Order tracking and delivery integration.
- Advanced sales analytics.
- Product comparison functionality.
- Performance optimization and automated testing.

---

## 👨‍💻 Author

**Jishnu Santhosh**

GitHub: [@jishnusanthosh](https://github.com/jishnusanthosh)

---

## 📄 License

This project is available for learning and portfolio purposes. Add a formal license file if you intend to distribute it under specific reuse terms.