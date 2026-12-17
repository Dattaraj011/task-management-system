# Full Stack Task Management System

A full-stack Task Management System that helps users organize, manage, and track their daily tasks. The application provides secure authentication and allows each user to manage their own tasks.

## Live Demo

The application is deployed on Railway.

- **Frontend:** https://merry-stillness-production-39676537.up.railway.app
- **Backend API:** https://task-management-system-production-f19c2fb4.up.railway.app
- **Swagger API Documentation:** https://task-management-system-production-f19c2fb4.up.railway.app/swagger-ui/index.html

## Features

- User registration and login
- Secure password hashing using BCrypt
- JWT-based authentication and authorization
- Create, read, update, and delete tasks
- Search tasks by title
- Filter tasks by status
- Dashboard with task statistics
- User-specific task access
- Input validation and structured error handling
- REST API documentation using Swagger
- Responsive React frontend
- Docker-based application setup

## Tech Stack

### Backend

- Java 17
- Spring Boot
- Spring Security
- Spring Data JPA
- Hibernate
- MySQL
- JWT
- Maven
- Swagger / OpenAPI

### Frontend

- React 19
- TypeScript
- Vite
- Tailwind CSS
- React Router
- Axios
- TanStack Query
- Vitest
- React Testing Library

### Tools and Technologies

- Git and GitHub
- Docker and Docker Compose
- Railway
- IntelliJ IDEA
- Visual Studio Code
- Postman / Swagger UI

## Project Architecture

The application follows a layered backend architecture.

- **Controller Layer:** Handles HTTP requests and responses using DTOs.
- **Service Layer:** Contains business logic and application operations.
- **Repository Layer:** Communicates with the database using Spring Data JPA.
- **Entity Layer:** Represents database tables.
- **DTO Layer:** Transfers data between the frontend and backend.

The frontend communicates with the backend through REST APIs.

## Authentication and Security

- Passwords are hashed using BCrypt.
- JWT tokens are generated after successful login.
- Protected API endpoints require a valid JWT.
- Each user can access and manage only their own tasks.
- Spring Security handles authentication and authorization.

## Task Status

Tasks support three statuses:

- `TODO`
- `IN_PROGRESS`
- `COMPLETED`

## Project Structure

```text
task-management-api/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   └── hooks/
│   ├── Dockerfile
│   └── nginx.conf
│
├── task-management-api/
│   ├── src/
│   │   ├── main/
│   │   │   └── java/
│   │   │       └── com/example/taskmanagement/
│   │   └── test/
│   ├── Dockerfile
│   └── pom.xml
│
├── screenshots/
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- Docker Desktop
- Git

### 1. Clone the repository

```bash
git clone https://github.com/Dattaraj011/task-management-system.git
```

### 2. Navigate to the project directory

```bash
cd task-management-system
```

### 3. Configure environment variables

Create a `.env` file in the project root using `.env.example` as a reference.

Provide your own values for:

```env
DB_PASSWORD=your_mysql_password
JWT_SECRET=your_base64_jwt_secret
```

Do not commit your `.env` file or expose your secrets.

### 4. Start the application

Make sure Docker Desktop is running, then execute:

```bash
docker compose up --build -d
```

This starts the MySQL database, Spring Boot backend, and React frontend.

### 5. Access the application

| Service     | URL                                         |
| ----------- | ------------------------------------------- |
| Frontend    | http://localhost:3000                       |
| Backend API | http://localhost:8080                       |
| Swagger UI  | http://localhost:8080/swagger-ui/index.html |

### 6. Stop the application

```bash
docker compose down
```

The database volume is retained when you use this command.

## API Endpoints

### Authentication

| Method | Endpoint         | Description         |
| ------ | ---------------- | ------------------- |
| POST   | `/auth/register` | Register a new user |
| POST   | `/auth/login`    | Authenticate a user |

### Tasks

| Method | Endpoint      | Description                             |
| ------ | ------------- | --------------------------------------- |
| GET    | `/tasks`      | Retrieve the authenticated user's tasks |
| GET    | `/tasks/{id}` | Retrieve a task by ID                   |
| POST   | `/tasks`      | Create a new task                       |
| PUT    | `/tasks/{id}` | Update a task                           |
| DELETE | `/tasks/{id}` | Delete a task                           |

Protected task endpoints require a valid JWT in the Authorization header.

```text
Authorization: Bearer <your_jwt_token>
```

## Testing

The project includes backend unit and controller tests using JUnit and Mockito, and frontend tests using Vitest and React Testing Library.

### Backend tests

From the backend directory:

```bash
mvn clean test
```

### Frontend tests

From the frontend directory:

```bash
npm install
npm run test
```

### Frontend production build

```bash
npm run build
```

## Deployment

The application is deployed on Railway using separate services.

- **Frontend:** React application served using Nginx.
- **Backend:** Spring Boot REST API.
- **Database:** MySQL.

Docker is used to package the frontend and backend applications.

Environment variables are configured in Railway for database connectivity, JWT authentication, and frontend-backend communication.

## Screenshots

### Dashboard

![Task Management Dashboard](screenshots/dashboard.png)

### Task Management

![Task Management Page](screenshots/tasks.png)

### Login

![Login Page](screenshots/login.png)

### Registration

![Registration Page](screenshots/register.png)

## Future Improvements

- Implement automated CI/CD workflows.
- Add task due dates and reminders.
- Introduce task priority management.
- Add pagination for large task lists.
- Improve dashboard analytics and reporting.

## Author

Dattaraj

- GitHub: https://github.com/Dattaraj011

---

If you find this project useful, feel free to explore the repository and its implementation.
