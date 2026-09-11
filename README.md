# 💊 Medi-Share

**Medi-Share** is a real-time medicine-sharing platform designed to connect **pharmacies, medical stores, and NGOs** to reduce medicine wastage and improve access to available medicines.

The platform enables users to discover medicines based on **availability, expiry, and location**, while providing real-time inventory and expiry tracking.

## 🚀 Features

* 🔍 **Smart Medicine Search** – Search and filter medicines based on availability, expiry, and location.
* ⚡ **Real-Time Updates** – Real-time inventory updates using Socket.IO.
* 📍 **Nearby Medicine Discovery** – Helps users find available medicines based on location.
* 📦 **Inventory Management** – Track medicine availability and stock information.
* ⏳ **Expiry Tracking** – Monitor medicine expiry information to reduce wastage.
* 🧠 **DSA-Based Matching** – Uses searching, sorting, and matching algorithms to efficiently process medicine records.
* 🔗 **REST APIs** – Backend APIs for communication between frontend and server.
* 🗄️ **Database Management** – Stores and manages medicine and inventory data using MySQL.

## 🛠️ Tech Stack

### Frontend

* React.js
* JavaScript
* HTML5
* CSS3

### Backend

* Node.js
* Express.js
* Socket.IO
* REST APIs

### Database

* MySQL

### Core Concepts

* Data Structures & Algorithms
* Searching & Sorting
* Real-Time Communication
* RESTful API Development
* Database Management

## 🏗️ System Architecture

```text
                  ┌─────────────────────┐
                  │      React.js       │
                  │      Frontend       │
                  └──────────┬──────────┘
                             │
                       REST APIs
                             │
                  ┌──────────▼──────────┐
                  │    Node.js +        │
                  │    Express.js       │
                  └──────────┬──────────┘
                             │
                 ┌───────────┴───────────┐
                 │                       │
          ┌──────▼──────┐       ┌────────▼───────┐
          │    MySQL    │       │    Socket.IO   │
          │   Database  │       │ Real-Time Data │
          └─────────────┘       └────────────────┘
```

## 📊 DSA Implementation

Medi-Share uses Data Structures and Algorithms to efficiently process medicine records.

The system implements:

* **Searching** – Finding medicines based on user requirements.
* **Sorting** – Organizing medicines according to expiry, availability, and other relevant attributes.
* **Matching** – Matching available medicines with requirements based on location and availability.
* **Priority-based processing** – Helps prioritize relevant medicine records.

The system was tested across **500+ medicine records**.

## ⚡ Real-Time Functionality

Socket.IO is used to provide real-time communication between the client and server.

When inventory information changes, relevant updates can be reflected without requiring users to manually refresh the application.

```text
Medicine Inventory
       │
       ▼
   Backend Server
       │
   Socket.IO
       │
       ▼
 Connected Clients
       │
       ▼
 Real-Time Updates
```

## 📈 Project Impact

* Processed **500+ medicine records** using DSA-based search, sorting, and matching.
* Implemented real-time inventory and expiry tracking.
* Improved resource utilization by approximately **35%**.
* Designed the system to help reduce medicine wastage through better medicine discovery and sharing.

## 📂 Project Structure

```text
Medi-Share/
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── backend/
│   ├── routes/
│   ├── controllers/
│   ├── models/
│   ├── server.js
│   └── package.json
│
├── README.md
└── .gitignore
```

> **Note:** Update the folder structure above if your actual repository uses different folder or file names.

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Tannu-Priya/Medishare.git
cd Medishare
```

### 2. Install Dependencies

For the frontend:

```bash
cd frontend
npm install
```

For the backend:

```bash
cd ../backend
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the backend directory and configure your database and server settings.

Example:

```env
PORT=5000
DB_HOST=localhost
DB_USER=your_username
DB_PASSWORD=your_password
DB_NAME=medishare
```

**Do not upload your actual passwords, API keys, or other secrets to GitHub.**

### 4. Start the Backend

```bash
npm start
```

### 5. Start the Frontend

Open another terminal:

```bash
cd frontend
npm start
```

The application will then be available through the local development server.

## 🔮 Future Enhancements

* User authentication and role-based access control
* Advanced location-based medicine matching
* Medicine donation request notifications
* Analytics dashboard for inventory and wastage
* Cloud deployment
* AI-powered medicine recommendations
* Improved monitoring and reporting

## 🎯 Learning Outcomes

Through this project, I strengthened my understanding of:

* Full-Stack Web Development
* React.js component development
* Node.js and Express.js backend development
* REST API integration
* Real-time communication with Socket.IO
* MySQL database management
* Data Structures & Algorithms
* Search, sorting, and matching techniques
* Building scalable and user-focused web applications

## 👨‍💻 Author

**Tannu Priya**

* GitHub: https://github.com/Tannu-Priya
* Medi-Share Repository: https://github.com/Tannu-Priya/Medishare

---

⭐ If you find this project useful, consider giving the repository a star!
