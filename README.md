# 🩸 Blood Bank Management System

A complete, production-ready Blood Bank Management System with JWT authentication, real-time inventory tracking, and emergency request handling.

## ✨ Features

- **JWT Authentication** - Secure login/register with role-based access
- **Role-Based Access** - Admin, Staff, Doctor roles with different permissions
- **Donor Management** - CRUD operations for donors
- **Real-time Inventory** - Track blood stock levels with low stock alerts
- **Emergency Requests** - Submit and manage urgent blood requests
- **Analytics Dashboard** - Charts and statistics for insights
- **Responsive Design** - Works on all devices

## 🛠️ Tech Stack

**Backend:**
- Node.js + Express.js
- MySQL 8.0
- JWT Authentication
- bcrypt for password hashing

**Frontend:**
- HTML5, CSS3, JavaScript
- Chart.js for analytics
- Font Awesome icons
- Glass-morphism design

## 🚀 Quick Start

### Prerequisites
- Node.js (v14+)
- MySQL (v8.0+)
- XAMPP (or any MySQL server)

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/blood-bank-system.git
cd blood-bank-system

# Install backend dependencies
cd backend
npm install

# Configure environment
cp .env.example .env
# Edit .env with your database credentials

# Import database
# Open phpMyAdmin and import database/schema.sql

# Start backend
npm start

# Open frontend
# Double-click frontend/index.html or use Live Server