# 🎓 SRITW College Event Portal

A full-stack web application for managing college events at **Sumathi Reddy Institute of Technology for Women (SRITW)**.

---

## 📁 Project Structure

```
sritw-event-portal/
├── frontend/          # React.js + Tailwind CSS
├── backend/           # Node.js + Express.js + MongoDB
└── README.md
```

---

## 🚀 Features

### Student Features
- View all upcoming college events
- Register for events using Student ID
- Personal dashboard showing registered events
- QR code generation after registration
- Search and filter events
- Countdown timers for events
- Dark/Light mode toggle

### Admin Features
- Secure JWT-based admin login
- Add / Edit / Delete events
- View all registrations per event
- Download participant list as CSV
- Dashboard with analytics

---

## 🛠️ Tech Stack

| Layer     | Technology                        |
|-----------|-----------------------------------|
| Frontend  | React.js, Tailwind CSS, React Router |
| Backend   | Node.js, Express.js               |
| Database  | MongoDB + Mongoose                |
| Auth      | JWT (JSON Web Tokens)             |
| Email     | Nodemailer                        |
| QR Code   | qrcode npm package                |

---

## ⚙️ Installation & Setup

### Prerequisites
- Node.js v18+
- MongoDB (local or MongoDB Atlas)
- npm or yarn

---

### Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the `backend/` folder:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/sritw_events
JWT_SECRET=your_super_secret_jwt_key_here
ADMIN_EMAIL=admin@sritw.ac.in
ADMIN_PASSWORD=Admin@123
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_gmail_app_password
CLIENT_URL=http://localhost:3000
```

Start the backend:
```bash
npm run dev    # development (nodemon)
npm start      # production
```

---

### Frontend Setup

```bash
cd frontend
npm install
npm start
```

The app will open at `http://localhost:3000`

---

## 🔐 Admin Login

```
Email:    admin@sritw.ac.in
Password: Admin@123
```

*(Change these in your .env file)*

---

## 📋 API Routes

### Events
| Method | Route                     | Description            |
|--------|---------------------------|------------------------|
| GET    | /api/events               | Get all events         |
| GET    | /api/events/:id           | Get single event       |
| POST   | /api/events               | Create event (Admin)   |
| PUT    | /api/events/:id           | Update event (Admin)   |
| DELETE | /api/events/:id           | Delete event (Admin)   |

### Registrations
| Method | Route                              | Description                   |
|--------|------------------------------------|-------------------------------|
| POST   | /api/registrations/register        | Register student for event    |
| GET    | /api/registrations/event/:eventId  | Get all registrations (Admin) |
| GET    | /api/registrations/student/:sid    | Get student registrations     |
| GET    | /api/registrations/csv/:eventId    | Download CSV (Admin)          |

### Auth
| Method | Route               | Description      |
|--------|---------------------|------------------|
| POST   | /api/auth/login     | Admin login      |
| GET    | /api/auth/verify    | Verify JWT token |

---

## 🗄️ MongoDB Schemas

### Event Schema
```js
{
  title, description, date, venue,
  imageUrl, registrationDeadline,
  category, maxParticipants,
  createdAt, updatedAt
}
```

### Registration Schema
```js
{
  eventId, studentId, name,
  branch, year, email,
  qrCode, registeredAt
}
```

---

## 🎨 Sample Data

Run the seeder to populate sample events:
```bash
cd backend
node utils/seeder.js
```

---

## 📱 Responsive Design

- Mobile-first design
- Works on phones, tablets, and desktops
- Hamburger menu on mobile

---

## 👨‍💻 Developed For

**3rd Year B.Tech Mini Project**
Sumathi Reddy Institute of Technology for Women (SRITW)

---
