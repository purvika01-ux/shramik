# ShramikKhata – Digital Labour Register

A MERN stack web app for contractors to manage labourers, daily attendance, wages, advances, payments and monthly reports (with PDF download). It works on phones and on laptops, and is available in English, Hindi and Punjabi.

**Tech stack:** React (Vite), Tailwind CSS, Node.js, Express, MongoDB (Mongoose), JWT, bcrypt, Axios, jsPDF, Nodemailer

## Features

- **Two layouts:**
  - **Phone:** a mobile app style screen with big buttons on the home screen.
  - **Laptop (wide screens):** a landing page with About, Features, How it works and FAQs, and a left sidebar after login (Home, Labour, Attendance, Hisab-Kitab, Reports, Settings).
- **Contractor:**
  - Register, log in, and reset a forgotten password by email.
  - Edit their profile and change their password.
  - Add, edit, deactivate and delete labourers.
  - Mark daily attendance: full day, half day, by hours, or absent, plus extra hours.
  - Hisab-Kitab: add advances and payments, and see each labourer's balance and ledger.
  - View monthly reports, download them as PDF, print them, and create salary slips.
  - Settings: set the working hours in a day, download or restore a backup, reset demo data, or clear all data.
- **Admin:**
  - See totals: contractors, labourers, active and inactive accounts.
  - View all registered contractors.
  - Activate or deactivate their accounts.
  - Change their own password.
- Each contractor can only see their own data. This is checked on the server.

## Wage calculation

| Attendance | Wage |
|---|---|
| Full Day | Daily wage + extra hours × hourly rate |
| Half Day | Daily wage × 0.5 |
| By Hours | Hours worked × hourly rate |
| Absent | 0 |

- **Hourly rate** = Daily wage ÷ working hours in a day (default 8, can be changed in Settings)
- **Balance** = Wages − Advances − Payments

## Project structure

```
├── src/          React frontend
│   ├── pages/        Landing, login, dashboard, labour, attendance, Hisab-Kitab, reports, profile, admin
│   ├── components/   Shared UI, sidebar, forms, dialogs
│   ├── context/      Login and data state
│   ├── i18n/         English, Hindi and Punjabi text
│   └── utils/        Wage calculations, dates, currency, backup, salary slip PDF
└── server/       Express backend
    ├── models/       User, Labourer, Attendance, Transaction
    ├── controllers/  API logic
    ├── routes/       API routes
    ├── middleware/   JWT authentication and role check
    ├── utils/        Password reset emails
    └── scripts/      Create admin, add demo contractors
```

## How to run

**Requirements:** Node.js 18+ and MongoDB running locally.

**1. Install dependencies**

```powershell
npm install
```

```powershell
npm --prefix server install
```

**2. Set up the backend**

```powershell
copy server\.env.example server\.env
```

Open `server\.env` and set your own `JWT_SECRET` and `ADMIN_PASSWORD`. Then create the admin account:

```powershell
npm --prefix server run create-admin
```

Optional: add demo contractors (up to 12 in total) so the admin page has data. They log in with `SEED_PASSWORD` from `server\.env`, so set a strong one there first (at least 8 characters):

```powershell
npm --prefix server run seed-contractors
```

Optional: to send real password reset emails, fill in the `SMTP_*` and `MAIL_FROM` settings. Without them, the reset link is printed in the backend terminal instead.

**3. Start the backend and frontend** (in two terminals)

```powershell
npm run server
```

```powershell
npm run dev
```

Open http://localhost:5173. Use a laptop-sized window for the laptop layout, or a narrow window (or your phone) for the phone layout.

- **Admin:** log in with the `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `server\.env`.
- **Contractor:** click **Sign up** (or **Get started** on a phone) to create an account. Use Settings → **Reset demo data** to load sample labourers.
