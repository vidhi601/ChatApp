# Baatchit – Real-Time Chat Application

Baatchit is a full-stack real-time chat application built using the MERN stack. It allows users to create accounts, authenticate securely, find other users, and exchange messages in real time.

This project was built to gain practical experience in frontend development, backend APIs, database management, authentication, and real-time communication.

## Features

- **User Authentication:** Secure signup and login functionality.
- **Password Security:** Password hashing using bcrypt.
- **JWT Authentication:** Cookie-based authentication using JSON Web Tokens.
- **Protected Routes:** Restricts access to authenticated users.
- **Session Persistence:** Maintains the user's login session after refreshing the page.
- **User Listing:** Displays registered users.
- **User Search:** Search users by name or email.
- **Real-Time Messaging:** Send and receive messages instantly using Socket.IO.
- **Message Persistence:** Stores chat messages in MongoDB.
- **Online/Offline Status:** Displays users' real-time availability.
- **Logout:** Securely logs out users and clears the authentication cookie.
- **Responsive Chat Interface:** Separate chat panels for users and conversations.

## Tech Stack

### Frontend
- React.js
- JavaScript
- Tailwind CSS
- React Router DOM
- Socket.IO Client

### Backend
- Node.js
- Express.js
- Socket.IO
- MongoDB
- Mongoose
- JWT
- bcrypt
- Cookie-parser

## Project Structure

```text
ChatApp/
│
├── Frontend/
│   ├── src/
│   └── package.json
│
├── Backend/
│   ├── controller/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── jwt/
│   ├── index.js
│   └── package.json
│
└── README.md
```

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/vidhi601/ChatApp.git
cd ChatApp
```

### 2. Install Backend Dependencies

```bash
cd Backend
npm install
```

### 3. Configure Environment Variables

Create a `.env` file inside the `Backend` folder.

```env
PORT=3004
mongodb_url=YOUR_MONGODB_CONNECTION_STRING
JWT_SECRET=YOUR_SECRET_KEY
```

Replace the placeholder values with your own credentials.

### 4. Start the Backend

From the Backend folder, run:

```bash
node index.js
```

### 5. Install Frontend Dependencies

Open another terminal:

```bash
cd Frontend
npm install
```

### 6. Start the Frontend

```bash
npm run dev
```

Open the local URL provided by Vite in your browser.

## Real-Time Communication

Baatchit uses Socket.IO to establish real-time communication between connected users.

- Authenticated users establish socket connections.
- Messages are delivered instantly to the receiver.
- Online users are tracked through active socket connections.
- Messages are stored in MongoDB for future retrieval.

## Security

- Passwords are hashed before being stored.
- JWT tokens are stored in HTTP-only cookies.
- Protected routes verify user authentication.
- Environment variables are used for sensitive credentials.

**Never commit `.env` files, database credentials, JWT secrets, or passwords to GitHub.**

## Future Improvements

- User
