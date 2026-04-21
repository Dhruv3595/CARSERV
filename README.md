# CarServ - Car Wash Booking System
## 👨‍💻 Developed By
Dhruv Pandya  
Full Stack Developer  

- GitHub: https://github.com/Dhruv3595
- LinkedIn: https://linkedin.com/in/dhruv-pandya07

## 🚀 Full-Stack: React + Node.js + PostgreSQL

This is the converted version of the PHP car wash booking system, rebuilt with:
- **Frontend**: React.js (Vite) — Premium dark UI
- **Backend**: Node.js + Express REST API
- **Database**: PostgreSQL
- **Email**: Nodemailer (Gmail SMTP)

---

## 📁 Project Structure

```
car_wash/
├── backend/          ← Node.js + Express API
│   ├── db/
│   │   ├── schema.sql    ← Run this to create tables
│   │   └── db.js         ← PostgreSQL connection
│   ├── middleware/
│   │   └── auth.js       ← JWT middleware
│   ├── routes/           ← auth, vehicles, services, prices, providers, bookings, feedback, users, dashboard
│   ├── services/
│   │   └── emailService.js  ← Nodemailer
│   ├── server.js
│   └── .env              ← ⚠️ Update credentials here
└── frontend/         ← React + Vite app
    └── src/
        ├── pages/        ← All pages including admin & provider
        ├── components/   ← Navbar, Footer, ProtectedRoute
        ├── context/      ← AuthContext (JWT)
        ├── api/          ← axiosInstance
        └── index.css     ← Premium CSS
```

---

## ⚙️ Setup Instructions

### Step 1: Setup PostgreSQL Database

1. Install PostgreSQL from https://www.postgresql.org/download/
2. Open pgAdmin or psql and create a database:
   ```sql
   CREATE DATABASE car_wash;
   ```
3. Run the schema file:
   ```
   psql -U postgres -d car_wash -f "e:\xampp\htdocs\car_wash\backend\db\schema.sql"
   ```

### Step 2: Configure Backend

Edit `e:\xampp\htdocs\car_wash\backend\.env`:
```env
PORT=5000
DATABASE_URL=postgresql://postgres:YOUR_POSTGRES_PASSWORD@localhost:5432/car_wash
JWT_SECRET=carwash_jwt_super_secret_key_2024
SMTP_USER=your_gmail@gmail.com
SMTP_PASS=your_gmail_app_password    ← Google App Password (not your Gmail password)
FRONTEND_URL=http://localhost:5173
```

### Step 3: Start Backend
```powershell
cd e:\xampp\htdocs\car_wash\backend
node server.js
```
✅ Should print: `🚀 CarServ API running on http://localhost:5000`

### Step 4: Start Frontend
```powershell
cd e:\xampp\htdocs\car_wash\frontend
npm run dev
```
✅ Open: http://localhost:5173

---

## 👤 Default Admin Account

After running schema.sql, use these credentials to login as admin:
- **Email**: `admin@carwash.com`
- **Password**: `password`

> ⚠️ Change this password immediately after first login via Admin → Change Password

---

## 🔑 Gmail App Password Setup

1. Go to https://myaccount.google.com/security
2. Enable 2-Step Verification
3. Go to App Passwords → Create a new app password
4. Use the generated 16-character password in `.env` as `SMTP_PASS`

---

## 🌐 Application Routes

| URL | Description | Access |
|---|---|---|
| `/` | Home page | Public |
| `/login` | Login | Public |
| `/register` | Sign up + OTP | Public |
| `/forgot-password` | Password reset | Public |
| `/providers` | Find providers | Public |
| `/booking/:id` | Book appointment | User only |
| `/my-bookings` | Booking history | User only |
| `/admin` | Admin dashboard | Admin only |
| `/admin/bookings` | Manage bookings | Admin only |
| `/provider` | Provider dashboard | Provider only |

---

## 📋 Features

- ✅ Email OTP verification on registration
- ✅ JWT authentication (7-day tokens)
- ✅ 3 roles: User, Admin, Provider
- ✅ Booking: Vehicle → Service → Auto-price → Schedule
- ✅ Email notifications for booking confirm/cancel
- ✅ Password recovery via email
- ✅ Admin CRUD: vehicles, services, prices, providers, users
- ✅ Provider booking management panel
- ✅ Feedback system
- ✅ Responsive dark theme UI
