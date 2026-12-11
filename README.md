# NEXCORE

A full-stack gaming hardware e-commerce platform and custom PC builder built with the **MERN** stack (`React 19`, `Vite`, `Tailwind CSS v4`, `Redux Toolkit`, `Node.js`, `Express 5`, and `MongoDB`).

---

## ✨ Features

- **Gaming Hardware Storefront** — Browse curated PC components, peripherals, and gaming gear with filtering and search.
- **Custom PC Builder** — Build and configure custom PC setups.
- **AI Recommendation Assistant** — Integrated AI assistant to help users pick components and builds.
- **Cart & Wishlist** — Persistent shopping cart and wishlist state powered by Redux Toolkit.
- **Authentication & User Accounts** — Secure registration and login with JWT (`jsonwebtoken`) and `bcryptjs`.
- **Admin Dashboard** — Product creation, image cropping/uploads (`multer`, `react-easy-crop`), and store management.
- **Email Notifications** — Transactional emails via `Resend`.

---

## 🛠️ Tech Stack

### Frontend (`client/`)
- **Framework & Build:** React 19, Vite
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`), Lucide React
- **State & Routing:** Redux Toolkit, React Router DOM v7
- **Utilities:** Axios, `react-easy-crop`

### Backend (`server/`)
- **Runtime & Server:** Node.js, Express 5
- **Database:** MongoDB, Mongoose
- **Auth & Security:** JSON Web Tokens (JWT), `bcryptjs`, `cors`, `dotenv`
- **File Uploads & Email:** `multer`, `resend`

---

## 📁 Project Structure

```text
NEXCORE/
├── client/          # React + Vite frontend
│   └── package.json
└── server/          # Express + MongoDB backend
    ├── config/
    ├── controllers/
    ├── middleware/
    ├── models/
    ├── routes/
    ├── services/
    ├── uploads/
    ├── seedProducts.js
    └── server.js
```

---

## 🚀 Getting Started

### 1. Clone the repository
```bash
git clone https://github.com/jishnusanthosh/NEXCORE.git
cd NEXCORE
```

### 2. Setup the Backend (`server/`)
```bash
cd server
npm install
```
Create a `.env` file in `server/` with your MongoDB URI, JWT secret, and Resend API key, then start the server:
```bash
npm run dev
```

### 3. Setup the Frontend (`client/`)
```bash
cd ../client
npm install
npm run dev
```
