# Smart Leads Dashboard

A full-stack Lead Management Dashboard built using the MERN stack (MongoDB, Express, React, Node.js) with TypeScript and TailwindCSS. The application supports secure secure JWT authentication, role-based access control, CRUD operations for leads, advanced filtering, searching, pagination, and a responsive UI with dark mode support.

## Table of Contents
- [Tech Stack](#tech-stack)
- [Features](#features)
- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
  - [Environment Variables](#environment-variables)
  - [Run with Docker (Recommended)](#run-with-docker-recommended)
  - [Manual Setup](#manual-setup)
- [Project Structure](#project-structure)

## Tech Stack
- **Frontend**: React (Vite), TypeScript, TailwindCSS, React Router, Axios, Lucide React
- **Backend**: Node.js, Express, TypeScript, MongoDB, Mongoose, JWT authentication, bcrypt
- **Containerization**: Docker & Docker Compose

## Features
- **Authentication**: Secure JWT-based authentication
- **Lead Management**: Full CRUD (Create, Read, Update, Delete) for your leads
- **Role-Based Access Control**: Different permissions for users and admins
- **Advanced Filtering & Pagination**: Filter by criteria, search, and navigate through paginated leads
- **Responsive UI**: Built with TailwindCSS to work seamlessly on mobile and desktop devices
- **Export Functionality**: Export your leads to CSV

## Prerequisites
Ensure you have the following installed on your machine:
- [Node.js](https://nodejs.org/en/) (v18 or higher)
- [MongoDB](https://www.mongodb.com/) (if running locally without Docker)
- [Docker & Docker Compose](https://www.docker.com/products/docker-desktop) (optional but recommended for setup)

## Getting Started

### Environment Variables
Before running the application, you need to configure the environment variables for both the backend and frontend.

**Backend (`backend/.env`):**
Create a `.env` file in the `backend` directory.
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://admin:password@localhost:27017/smart_leads?authSource=admin
JWT_SECRET=supersecret123
```
*(Note: If you run with Docker, adjust the `MONGO_URI` to use the docker container hostname for mongo, e.g., `mongodb://admin:password@mongodb:27017/smart_leads?authSource=admin` - though Docker Compose handles this via injecting its own environment variables.)*

**Frontend (`frontend/.env`):**
Create a `.env` file in the `frontend` directory.
```env
VITE_API_URL=http://localhost:5000/api
```

### Run with Docker (Recommended)
You can build and spin up the entire application (Backend, Frontend, and MongoDB base) via Docker Compose:

1. Build and run the containers:
   ```bash
   docker-compose up --build
   ```
2. The services will be exposed at:
   - **Frontend**: [http://localhost:5173](http://localhost:5173)
   - **Backend API**: [http://localhost:5000](http://localhost:5000)
   - **MongoDB**: `localhost:27017`

### Manual Setup
If you prefer running the application without Docker, you can start the frontend and backend manually.

#### 1. Setup Backend
```bash
cd backend
npm install
npm run dev
```
The backend server will start at `http://localhost:5000`.

#### 2. Setup Frontend
Open a new terminal session.
```bash
cd frontend
npm install
npm run dev
```
The frontend will start at `http://localhost:5173` (or the port defined by Vite).

## Project Structure
```text
Smart Leads Dashboard/
├── backend/
│   ├── src/
│   │   ├── config/       # Database and other configuration
│   │   ├── controllers/  # Route handlers
│   │   ├── middlewares/  # Express middlewares (Auth, Error handler)
│   │   ├── models/       # Mongoose Schemas (User, Lead)
│   │   ├── routes/       # Express API routes
│   │   └── server.ts     # Entry point
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/   # Reusable UI components
│   │   ├── context/      # React Context (AuthContext)
│   │   ├── pages/        # Dashboard, Login, Register
│   │   └── App.tsx       # Main React application
│   ├── Dockerfile
│   └── package.json
└── docker-compose.yml
```
