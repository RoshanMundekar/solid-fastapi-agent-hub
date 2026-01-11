# ✨ Modern Full-Stack Todo App 🚀

A verified, production-ready Task Management application built with a **SolidJS** frontend and **FastAPI** backend. This project showcases a "Senior-Level" responsive UI/UX, JSON-driven rendering engine, and secure authentication.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![SolidJS](https://img.shields.io/badge/SolidJS-2c4f7c?style=flat&logo=solid&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-005571?style=flat&logo=fastapi)
![MySQL](https://img.shields.io/badge/MySQL-4479A1?style=flat&logo=mysql&logoColor=white)

## 🌟 Key Features

### 🎨 Frontend (SolidJS + TypeScript)
-   **JSON-Driven UI Engine**: Entire views (`Login`, `Register`, `Todo`) are rendered dynamically from JSON configuration files, allowing for rapid prototyping and A/B testing capability.
-   **Glassmorphism & Cyberpunk Design**: A polished, dark-mode "Glass" aesthetic with vibrant gradients, blurred backdrops, and smooth CSS transitions.
-   **Fully Responsive**:
    -   **Mobile-First Navbar**: Transforms into a sleek hamburger menu on small screens.
    -   **Adaptive Data Tables**: Automatically converts from a complex table view on desktop to a stacked "Card Layout" on mobile.
    -   **Grid Layouts**: Forms use CSS Grid/Flexbox to adapt input density based on screen width.
-   **Advanced UX**:
    -   **Toast Notifications**: Real-time feedback for actions (Success/Error).
    -   **Pagination**: Efficiently handles large datasets with server-side paging.
    -   **Filtering**: Filter tasks by Status or Priority.

### 🛠️ Backend (FastAPI + Python)
-   **Secure Authentication**: JWT (JSON Web Tokens) with `bcrypt` password hashing.
-   **Robust Data Model**: MySQL relation database using SQLAlchemy ORM.
-   **Pagination API**: Optimized endpoints returning metadata (`total`, `page`, `size`) for frontend consumption.
-   **RESTful Architecture**: Clean separation of concerns with dedicated routers for Users and Todos.

---

## 🏗️ Architecture

```mermaid
graph TD
    Client[SolidJS Client] -->|JSON Config| Renderer[JsonRenderer]
    Client -->|REST API (JWT)| API[FastAPI Backend]
    API -->|SQLAlchemy| DB[(MySQL Database)]
    API -->|Auth Logic| Auth[JWT Handler]
```

## � Screenshots

![App Screenshot 1](./screenshots/111.png)
![App Screenshot 2](./screenshots/112.png)
![App Screenshot 3](./screenshots/113.png)

## �🚀 Getting Started

### Prerequisites
-   **Node.js** (v16+)
-   **Python** (v3.9+)
-   **MySQL Server** running professionally.

### 1. Database Setup
Create a MySQL database named `helpings_hand`:
```sql
CREATE DATABASE helpings_hand;
```
*Note: The application will automatically create the necessary tables (`users`, `tasks`) on first startup.*

### 2. Backend Setup
Navigate to the `backend` folder:
```bash
cd backend
```

Create a virtual environment and install dependencies:
```bash
python -m venv venv
# Windows
.\venv\Scripts\activate
# Mac/Linux
source venv/bin/activate

pip install -r requirements.txt
```

**Configuration**:
Ensure `database.py` points to your local MySQL instance. Update the connection string if necessary:
`SQLALCHEMY_DATABASE_URL = "mysql+pymysql://root:password@localhost/helpings_hand"`

Run the server:
```bash
uvicorn main:app --reload
```
The API will be available at `http://localhost:8000`.

### 3. Frontend Setup
Navigate to the `frontend` folder:
```bash
cd frontend
```

Install dependencies:
```bash
npm install
```

Start the development server:
```bash
npm run dev
```
Access the application at `http://localhost:3000` (or the port shown in terminal).

---

## 📂 Project Structure

```
project/
├── backend/
│   ├── main.py           # Entry point
│   ├── models.py         # SQLAlchemy Models (User, Task)
│   ├── schemas.py        # Pydantic Schemas
│   ├── auth.py           # JWT & Security Logic
│   ├── database.py       # DB Connection
│   └── ...
├── frontend/
│   ├── src/
│   │   ├── renderer/     # The Core JSON Renderer Engine
│   │   │   └── JsonRenderer.tsx
│   │   ├── ui/           # JSON UI Configurations
│   │   │   ├── todo_ui.json
│   │   │   ├── login_ui.json
│   │   │   └── register_ui.json
│   │   ├── services/     # API Client
│   │   │   └── api.ts
│   │   ├── App.tsx       # Main Component & State Logic
│   │   └── index.css     # Global "Glassmorphism" Styles
│   └── ...
└── README.md
```

## 🧪 JSON UI System
The frontend uses a unique schema to render components. Example configuration (`todo_ui.json`):
```json
{
  "type": "input",
  "inputType": "text",
  "className": "input-lg width-full",
  "placeholder": "What needs doing?",
  "binding": "todoTitle"
}
```
This flexibility allows changing the UI structure without touching the core React/SolidJS logic.

---

## 🛡️ API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| **POST** | `/api/register` | Create a new user account |
| **POST** | `/api/login` | Authenticate and retrieve JWT |
| **GET** | `/api/todos` | Get paginated todos (supports `?page=1&size=10`) |
| **POST** | `/api/todos` | Create a new task |
| **PUT** | `/api/todos/{id}` | Update task status/details |
| **DELETE**| `/api/todos/{id}` | Delete a task |

---

Built with by **Roshu** for the **RJ** Project.
