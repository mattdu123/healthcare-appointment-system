# 🏔️ Field Mountain AI - Backend

This is the backend service for the **Field Mountain AI** project. It is built using **Node.js**, **Prisma**, and **PostgreSQL**, and is containerized using **Docker Compose** for easy development and deployment.

---

## 🚀 Features

- RESTful API server powered by Node.js
- PostgreSQL database integration with Prisma ORM
- Dockerized environment for backend and database
- Environment-based configuration
- Easy setup with Docker Compose

---

## 📦 Tech Stack

- Nest.js
- PNPM
- Prisma ORM
- PostgreSQL
- Docker

---

## 🧪 Local Development

### 🔧 Prerequisites

- [Docker](https://www.docker.com/products/docker-desktop)
- [Docker Compose](https://docs.docker.com/compose/)
- (Optional) [PNPM](https://pnpm.io/) if running outside Docker

---

## ⚙️ Setup & Run

### 1. **Clone the Repository**

```bash
git clone https://github.com/your-username/Field-Mountain-AI.git
cd bcm-backend
```

### 2. **Configure Environment**

Create a .env file:

```
# Environment
NODE_ENV=development

# Public URLs
NEXT_PUBLIC_API_URL=http://localhost:4000
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# Tokens and Tenant
NEXT_PUBLIC_DOCKER_LONG_LIVE_TOKEN=temporary-token
NEXT_PUBLIC_X_TENANT_ID=1

# Database (used by Prisma)
DATABASE_URL=postgresql://postgres:postgres@bcm-postgres:5432/postgres
```

### 3. **Run with Docker Compose**

```bash
sudo docker compose up -d
```

Check Services

```bash
sudo docker compose ps
```

Backend should be live at http://localhost:4000/api-docs

### 4. **Authorization**

Click on Post/auth/login

Click Try it Now

Use this request body:

```
{
  "email": "admin@gmail.com",
  "password": "Admin123!"
}
```

Execute and copy token

Click Authorize

Paste token in access-token value and authorize
