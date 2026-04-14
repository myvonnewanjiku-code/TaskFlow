# ⚡ TaskFlow — Daily Work Planner

A full-stack Java web application for managing and planning your daily work tasks.

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Spring Boot 3.2, Spring Security, Spring Data JPA |
| Database | H2 (embedded, file-based) |
| Auth | JWT (JSON Web Tokens) |
| Frontend | HTML5, CSS3, Vanilla JavaScript |
| Build | Maven |
| Java | Java 17+ |

---

## 🚀 Getting Started in VS Code

### Prerequisites

1. **Java 17+** — [Download](https://adoptium.net/)
2. **Maven 3.8+** — [Download](https://maven.apache.org/) (or use the Maven wrapper)
3. **VS Code** with these extensions:
   - Extension Pack for Java (`vscjava.vscode-java-pack`)
   - Spring Boot Extension Pack (`vmware.vscode-spring-boot`)
   - Spring Boot Dashboard (`vscjava.vscode-spring-boot-dashboard`)

   > VS Code will prompt you to install recommended extensions automatically when you open this project.

### Run the Application

**Option 1 — Spring Boot Dashboard (easiest):**
1. Open VS Code in the `taskflow/` folder
2. Click the **Spring Boot Dashboard** icon in the Activity Bar (left sidebar)
3. Click ▶ next to `taskflow` to start the app

**Option 2 — Terminal:**
```bash
cd taskflow
./mvnw spring-boot:run
```

**Option 3 — VS Code Launch:**
1. Press `F5` or go to **Run > Start Debugging**
2. Select **TaskFlow Application**

### Access the App

- **Web UI:** http://localhost:8080
- **H2 Console (DB viewer):** http://localhost:8080/h2-console
  - JDBC URL: `jdbc:h2:file:./data/taskflowdb`
  - Username: `sa`
  - Password: `password`

---

## 📁 Project Structure

```
taskflow/
├── src/main/java/com/taskflow/
│   ├── TaskFlowApplication.java      # Entry point
│   ├── controller/
│   │   ├── AuthController.java       # Login & Register endpoints
│   │   └── TaskController.java       # Task CRUD endpoints
│   ├── model/
│   │   ├── User.java                 # User entity
│   │   └── Task.java                 # Task entity (Priority, Status enums)
│   ├── repository/
│   │   ├── UserRepository.java       # User DB operations
│   │   └── TaskRepository.java       # Task queries (overdue, due-soon, search)
│   ├── service/
│   │   ├── AuthService.java          # Registration & login logic
│   │   └── TaskService.java          # Task business logic & analytics
│   ├── security/
│   │   ├── SecurityConfig.java       # Spring Security + JWT config
│   │   ├── JwtUtils.java             # JWT generate/validate
│   │   ├── AuthTokenFilter.java      # JWT request filter
│   │   └── UserDetailsServiceImpl.java
│   └── dto/
│       ├── LoginRequest.java
│       ├── RegisterRequest.java
│       ├── JwtResponse.java
│       ├── TaskRequest.java
│       ├── TaskResponse.java
│       ├── DashboardStats.java
│       └── MessageResponse.java
├── src/main/resources/
│   ├── application.properties        # App config
│   └── static/
│       ├── index.html                # Single-page frontend
│       ├── css/styles.css
│       └── js/app.js
├── .vscode/
│   ├── launch.json                   # Debug config
│   ├── settings.json
│   └── extensions.json               # Recommended extensions
└── pom.xml                           # Maven dependencies
```

---

## 🔌 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Create new account |
| POST | `/api/auth/login` | Login, returns JWT |

### Tasks *(require Bearer token)*
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tasks` | Get all user tasks |
| POST | `/api/tasks` | Create a task |
| GET | `/api/tasks/{id}` | Get task by ID |
| PUT | `/api/tasks/{id}` | Update a task |
| PATCH | `/api/tasks/{id}/complete` | Mark as completed |
| DELETE | `/api/tasks/{id}` | Delete a task |
| GET | `/api/tasks/overdue` | Get overdue tasks |
| GET | `/api/tasks/due-soon` | Tasks due within 2 days |
| GET | `/api/tasks/search?keyword=X` | Search tasks |
| GET | `/api/tasks/dashboard` | Full analytics stats |

---

## 🎯 Features

### User Management
- ✅ Secure registration with email & username uniqueness check
- ✅ Bcrypt password hashing
- ✅ JWT-based stateless authentication
- ✅ Personal workspace (users only see their own tasks)

### Task Management
- ✅ Create tasks with: title, description, priority, due date, category, tags
- ✅ Priority levels: LOW / MEDIUM / HIGH / CRITICAL
- ✅ Status tracking: PENDING → IN_PROGRESS → COMPLETED / OVERDUE
- ✅ Edit & update any task field
- ✅ One-click complete
- ✅ Delete tasks
- ✅ Full-text search

### Smart Status Detection
- ✅ Automatic OVERDUE detection (tasks past due date)
- ✅ DUE SOON alerts (within 2 days)
- ✅ Status refreshed on every read

### Dashboard & Analytics
- ✅ Total, completed, pending, in-progress, overdue task counts
- ✅ Completion rate percentage
- ✅ Critical & high priority alerts
- ✅ Recent tasks panel
- ✅ Overdue & due-soon summaries
- ✅ Notification banner for urgent items

---

## 📝 Example API Usage (curl)

```bash
# Register
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"john","email":"john@example.com","password":"secret123","fullName":"John Doe"}'

# Login
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"john","password":"secret123"}'

# Create task (use token from login)
curl -X POST http://localhost:8080/api/tasks \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"Review quarterly report","priority":"HIGH","dueDate":"2024-12-20","category":"Work"}'
```
