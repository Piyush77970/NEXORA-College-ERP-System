# NEXORA — College ERP System

**Learn • Manage • Grow**

A full-stack College ERP platform with **Web (React + TypeScript)**, **Windows Desktop Software (Electron)**, **Android Studio / APK Support (Capacitor)**, and a **Node.js + Express + PostgreSQL (Drizzle ORM)** backend.

## Features

- **Authentication & Role-Based Access Control:** Sign In (Institutional ID or Email), Campus SSO / Google Auth (Firebase), Signed Out confirmation screen, Forgot Password, Terms & Privacy, and 3-step Student Onboarding.
- **Light & Dark Themes:** Persistent theme toggle across all Auth, Onboarding, and Dashboard screens.
- **Student Portal:** Overview Dashboard, Attendance & Timetable, Academics, Examinations & Gradebook, Assignments, Study Resources, Fees & Finance, Library, Notices, Profile, Settings, and AI Student Assistant.
- **Faculty Portal:** Class rosters, Attendance marking, Assignments & Grading, Resource uploads, and Marks entry.
- **Admin Portal:** Institution overview, **Login IDs & Passwords provisioning** (for Student, Staff/Faculty, Parent, and Admin), Student & Faculty directories, Departments, Fees, Notices, Reports, and System Settings.

## Running Locally

### Frontend (Web)
```bash
npm install
npm run dev
```

### Backend (Node.js + Express + PostgreSQL)
```bash
cd server
npm install
cp .env.example .env
npm run dev
```

### Windows Desktop Software (Electron)
```bash
npm run desktop:build
```
Outputs `NEXORA-Setup-1.0.0-x64.exe` and `NEXORA-Portable-1.0.0-x64.exe` in `release/`.

### Android Studio (Capacitor)
```bash
npm run android:sync
npm run android:open
```

## Demo Credentials (when Firebase is not configured)
- **Student:** `aarav@nexora.edu` (or `CS-2024-0418`) / `nexora123`
- **Faculty:** `faculty@nexora.edu` (or `FAC-2021-0109`) / `nexora123`
- **Admin:** `admin@nexora.edu` (or `ADM-2020-0012`) / `nexora123`
- **Parent:** `parent@nexora.edu` (or `PAR-2024-0418`) / `nexora123`
