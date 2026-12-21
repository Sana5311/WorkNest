# ProjectFlow – Multi-User Project & Task Management System

ProjectFlow is a full-stack web application designed to help organizations manage projects, assign tasks, monitor deadlines, track team performance and improve collaboration.

This project is being developed as part of the DevSphere Talent Network Technical Assessment by DevSphere Solutions Private Limited.

## Project Status

Under Development — Phase 1: Authentication and Application Setup completed.

## Implemented Features

- User registration and login
- JWT-based authentication
- Password hashing using bcrypt
- Role-based access control
- Administrator, Project Manager and Developer dashboards
- Protected frontend routes and backend APIs
- Session persistence and logout
- Duplicate email validation
- Responsive user interface
- Toast notifications
- MongoDB Atlas integration

## Planned Features

- Project creation, editing and deletion
- Project and team member assignment
- Task management and prioritization
- Task approval and rejection workflow
- Deadline and progress tracking
- Dashboard analytics and charts
- Real-time notifications using Socket.IO
- Activity logs
- File attachments
- Search, filtering, sorting and pagination

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas |
| ODM | Mongoose |
| Authentication | JWT, bcryptjs |
| API Integration | Axios |
| Routing | React Router |
| Icons | Lucide React |
| Notifications | React Hot Toast |
| API Testing | Postman |
| Version Control | Git and GitHub |

## User Roles

### Administrator

- Organization-level dashboard
- Project and user management (planned)
- Team performance monitoring (planned)

### Project Manager

- Manager-specific dashboard
- Assigned project management (planned)
- Task assignment and approval (planned)

### Developer

- Developer-specific dashboard
- Assigned task management (planned)
- Progress updates and task submission (planned)

## Project Structure

```text
ProjectFlow/
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   ├── utils/
│   ├── .env.example
│   ├── server.js
│   └── package.json
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites

- Node.js
- npm
- Git
- MongoDB Atlas account

### Backend Setup

```bash
cd server
npm install
```

Create a `.env` file using `.env.example` as a reference. Configure the MongoDB connection URI, JWT secret, frontend URL and demo account passwords.

Create demo users:

```bash
npm run seed
```

Start the backend:

```bash
npm run dev
```

Backend URL: http://localhost:5000

### Frontend Setup

Open a separate terminal:

```bash
cd client
npm install
```

Create a `.env` file using `.env.example` as a reference.

Start the frontend:

```bash
npm run dev
```

Frontend URL: http://localhost:5173

## Authentication API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/health | Backend health check |
| POST | /api/auth/register | Register a developer |
| POST | /api/auth/login | Authenticate a user |
| GET | /api/auth/me | Retrieve authenticated user |
| GET | /api/auth/admin | Administrator access |
| GET | /api/auth/manager | Manager access |
| GET | /api/auth/developer | Developer access |

## Database

Database name: `taskproject`

Current collection: `users`

User attributes:

- _id
- name
- email
- password
- role
- isActive
- createdAt
- updatedAt

## Demo Accounts

| Role | Email |
|---|---|
| Administrator | admin@projectflow.demo |
| Project Manager | manager@projectflow.demo |
| Developer | developer@projectflow.demo |

Demo passwords are configured locally through environment variables.

## Security

- Password hashing using bcrypt
- JWT-based authentication
- Backend role-based authorization
- Protected frontend routes
- Authentication rate limiting
- Helmet security middleware
- CORS configuration
- Environment variable protection

## Testing

Authentication APIs have been tested using Postman. Frontend authentication, registration, role-based redirection, session persistence and logout have been manually tested.

## Developer

**Sana Mamnoon**

MCA Student | Aligarh Muslim University

Full-Stack Development and UI/UX Design

## Acknowledgement

DevSphere Solutions Private Limited — DevSphere Talent Network Technical Assessment.