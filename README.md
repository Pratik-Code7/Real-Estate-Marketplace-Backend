# 🏠 Real Estate Marketplace — Backend

> Backend API and real-time server for a full-stack **Real Estate Marketplace** built for property rental and real-estate management in Nepal.

The backend provides secure REST APIs, authentication, property management, image uploads, real-time messaging, payments, bookings, favorites, reviews, and role-based access control.

**Frontend:** [Real Estate Marketplace](https://www.pratikshakya.com)

**Backend Repository:** [GitHub](https://github.com/Pratik-Code7/Real-Estate-Marketplace-Backend)

---

## 🚀 Overview

The Real Estate Marketplace Backend is a **Node.js + Express.js** server that powers the complete backend functionality of the platform.

It is designed around three main user roles:

* 👤 **Tenant** — Search properties, save favorites, contact owners, book properties, make payments, and leave reviews.
* 🏠 **Owner** — Add and manage properties, communicate with tenants, manage bookings, and monitor property activity.
* 🛡️ **Admin** — Manage users, properties, bookings, and platform-level statistics.

The server also supports **real-time private messaging using Socket.IO** and integrates external services such as **Cloudinary, Google OAuth, and Khalti**.

---

## ✨ Features

### 🔐 Authentication & Authorization

* JWT-based authentication
* Secure password hashing using bcrypt
* HTTP-only cookie support
* Role-based authorization
* Tenant, Owner, and Admin roles
* Google OAuth authentication
* Protected API routes
* Authentication middleware

### 🏠 Property Management

Owners can:

* Create properties
* Update properties
* Delete properties
* View their own properties
* Manage property information
* Upload multiple property images
* Track property views
* Manage property status

Property information includes:

* Title
* Property type
* Price
* Location
* Address
* Bedrooms
* Bathrooms
* Area
* Floors
* Parking
* Year built
* Facilities
* Images
* Coordinates
* Availability/status

### 🔎 Property Search & Listings

Backend APIs support property discovery and filtering based on information such as:

* Location
* Property type
* Price
* Bedrooms
* Bathrooms
* Facilities
* Property status

### ❤️ Favorites

Users can:

* Add properties to favorites
* Remove properties from favorites
* Retrieve their favorite properties

### 💬 Real-Time Messaging

Built with **Socket.IO** for real-time communication.

Features include:

* Private messaging
* User socket registration
* User-specific rooms
* Tenant ↔ Owner communication
* Owner ↔ Tenant communication
* Admin communication
* Conversation persistence
* Property-specific conversations
* Unread message tracking

Messages are also stored in MongoDB for persistence.

### 💳 Khalti Payment Integration

Integrated with **Khalti ePayment** for property-related payments.

Payment functionality includes:

* Payment initiation
* Payment verification
* Transaction lookup
* Payment status handling
* Booking/payment workflow

### 📅 Booking System

Users can:

* Create property bookings
* Manage booking information
* Track booking status
* Connect bookings with payment transactions

### ⭐ Reviews

Users can submit and manage property reviews.

Review functionality helps tenants provide feedback about properties after their experience.

### 🖼️ Image Upload

Property images are uploaded using:

* Multer
* Cloudinary

The backend supports multiple image uploads and stores the resulting image URLs with the property.

### 🗺️ Location Support

Property data supports:

* Location
* Address
* Coordinates

This allows the frontend to display properties on interactive maps.

### 📊 Admin Dashboard APIs

The backend provides APIs for administrative statistics and management, including data related to:

* Users
* Properties
* Property views
* Bookings
* Platform activity

---

# 🛠️ Tech Stack

## Backend

| Technology          | Purpose               |
| ------------------- | --------------------- |
| Node.js             | JavaScript runtime    |
| Express.js          | REST API framework    |
| MongoDB             | Database              |
| Mongoose            | MongoDB ODM           |
| JWT                 | Authentication        |
| bcrypt              | Password hashing      |
| Socket.IO           | Real-time messaging   |
| Multer              | File uploads          |
| Cloudinary          | Image storage         |
| Axios               | External API requests |
| Cookie Parser       | Cookie handling       |
| CORS                | Cross-origin requests |
| dotenv              | Environment variables |
| Google Auth Library | Google authentication |

The current backend package configuration uses Express 5, Mongoose 9, Socket.IO 4, JWT, bcrypt, Cloudinary, Multer, Google Auth Library, Axios, and related packages.

---

# 🏗️ Architecture

```text
                    ┌──────────────────────┐
                    │      React Frontend  │
                    │  www.pratikshakya.com│
                    └──────────┬───────────┘
                               │
                  REST API / Socket.IO
                               │
                               ▼
                    ┌──────────────────────┐
                    │   Node.js Server     │
                    │      Express.js      │
                    └──────────┬───────────┘
                               │
             ┌─────────────────┼─────────────────┐
             │                 │                 │
             ▼                 ▼                 ▼
        ┌─────────┐       ┌──────────┐     ┌───────────┐
        │ MongoDB │       │Cloudinary│     │  Khalti   │
        │         │       │          │     │  Payment  │
        └─────────┘       └──────────┘     └───────────┘
             │
             ▼
       Persistent Data

                    ┌──────────────────────┐
                    │     Socket.IO        │
                    │ Real-Time Messaging  │
                    └──────────────────────┘
```

---

# 📁 Project Structure

```text
Real-Estate-Marketplace-Backend/
│
├── public/
│
├── src/
│   ├── controllers/
│   │
│   ├── models/
│   │   ├── user.model.js
│   │   ├── message.model.js
│   │   └── ...
│   │
│   ├── routes/
│   │   ├── auth.route.js
│   │   ├── property.route.js
│   │   ├── listing.route.js
│   │   ├── favorite.route.js
│   │   ├── admin.route.js
│   │   ├── message.route.js
│   │   ├── payment.route.js
│   │   ├── booking.route.js
│   │   ├── review.route.js
│   │   └── upload.route.js
│   │
│   ├── middleware/
│   │
│   ├── db/
│   │   └── db.js
│   │
│   └── app.js
│
├── server.js
├── package.json
├── .env
└── README.md
```

The Express application mounts dedicated API routes for authentication, listings, properties, favorites, administration, messaging, payments, bookings, reviews, and uploads.

---

# 🔌 API Structure

The backend exposes APIs under the `/api` prefix.

| Route            | Purpose                          |
| ---------------- | -------------------------------- |
| `/api/auth`      | Authentication & user management |
| `/api/listing`   | Property listing APIs            |
| `/api/property`  | Property management              |
| `/api/favorites` | Favorite properties              |
| `/api/admin`     | Admin operations                 |
| `/api/messages`  | Messaging                        |
| `/api/payment`   | Khalti payments                  |
| `/api/bookings`  | Property bookings                |
| `/api/reviews`   | Property reviews                 |
| `/api/upload`    | Image uploads                    |

---

# 🔑 Environment Variables

Create a `.env` file in the project root:

```env
PORT=3000

MONGO_URI=your_mongodb_connection_string

JWT_SECRET=your_jwt_secret

FRONTEND_URL=http://localhost:5173

GOOGLE_CLIENT_ID=your_google_client_id

CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

KHALTI_SECRET_KEY=your_khalti_secret_key
KHALTI_PUBLIC_KEY=your_khalti_public_key
```

> ⚠️ Never commit your `.env` file or expose secret API keys in GitHub.

---

# ⚙️ Installation

### 1. Clone the repository

```bash
git clone https://github.com/Pratik-Code7/Real-Estate-Marketplace-Backend.git
```

### 2. Enter the project

```bash
cd Real-Estate-Marketplace-Backend
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create:

```text
.env
```

and add your MongoDB, JWT, Google OAuth, Cloudinary, Khalti, and frontend configuration.

### 5. Start development server

```bash
npm run dev
```

### 6. Start production server

```bash
npm start
```

The backend currently uses `nodemon` for development and `node server.js` for production startup.

---

# 🔄 Development Workflow

```text
Client Request
      ↓
Express Router
      ↓
Authentication Middleware
      ↓
Controller
      ↓
Mongoose Model
      ↓
MongoDB
      ↓
Response
```

For real-time messaging:

```text
Frontend
   ↓
Socket.IO Client
   ↓
Socket.IO Server
   ↓
Permission Check
   ↓
Conversation
   ↓
MongoDB
   ↓
Recipient Socket
```

The Socket.IO server registers users by user ID, places them into personal rooms, validates messaging permissions, persists messages, and emits private messages to connected recipients.

---

# 🔐 Security

Security considerations implemented in the backend include:

* Password hashing with bcrypt
* JWT authentication
* HTTP-only cookies
* Role-based authorization
* Protected routes
* CORS configuration
* Environment-based secrets
* Server-side permission checks
* Authentication validation
* Restricted messaging based on user roles

Example messaging permissions:

```text
Admin
 ├── Tenant
 └── Owner

Tenant
 ├── Owner
 └── Admin

Owner
 ├── Tenant
 ├── Owner
 └── Admin
```

The Socket.IO layer performs server-side role checks before allowing private messages.

---

# 🌐 Frontend Integration

This backend is designed to work with the React frontend:

```text
Real-Estate-Marketplace-Frontend
```

Frontend:

```text
https://www.pratikshakya.com
```

Backend:

```text
Node.js + Express + Socket.IO
```

Communication:

```text
React
  │
  ├── Axios → REST APIs
  │
  └── Socket.IO → Real-Time Messaging
```

---

# 🧪 Available Scripts

```bash
# Development
npm run dev

# Production
npm start

# Test
npm test
```

---

# 📈 Future Improvements

Planned improvements include:

* [ ] API documentation with Swagger/OpenAPI
* [ ] Automated unit and integration tests
* [ ] Rate limiting
* [ ] Request validation with a schema-validation library
* [ ] Improved error handling
* [ ] Pagination and optimized database queries
* [ ] Advanced property search
* [ ] Property recommendation system
* [ ] Notification system
* [ ] Email notifications
* [ ] Refresh-token authentication
* [ ] Improved payment transaction handling
* [ ] Docker containerization
* [ ] CI/CD pipeline
* [ ] Production monitoring and logging
* [ ] Redis for scalable Socket.IO sessions
* [ ] API performance optimization

---

# 🚀 Deployment

The backend can be deployed using platforms such as:

* Render
* Railway
* AWS
* DigitalOcean
* VPS
* Docker-based hosting

Production deployment should use:

```text
NODE_ENV=production
```

and secure production environment variables.

---

# 💡 Engineering Highlights

This project demonstrates practical backend development concepts including:

* RESTful API design
* MVC-style architecture
* Authentication & authorization
* JWT
* Password hashing
* MongoDB database design
* Mongoose relationships
* File uploads
* Cloud storage
* OAuth authentication
* Payment gateway integration
* WebSocket communication
* Role-based access control
* API integration
* Environment configuration
* CORS
* Production deployment

---

# 👨‍💻 Developer

### Pratik Shakya

BCA Student & Full-Stack Web Developer

I built this project to develop practical experience in designing and deploying a full-stack real-estate marketplace with authentication, payments, real-time communication, property management, and cloud services.

### Connect

* GitHub: [Pratik-Code7](https://github.com/Pratik-Code7)
* Portfolio: [www.pratikshakya.com](https://www.pratikshakya.com)

---

# ⭐ Support

If you find this project useful, consider giving the repository a ⭐ on GitHub.

**Built with ❤️ using Node.js, Express, MongoDB and Socket.IO.**
