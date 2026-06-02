## Quick Start Guide

### 1. Clone and Setup

```bash
git clone <repository>
cd resume-builder
```

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env file
cp ../. env.example .env

# Update .env with your settings
# DB_HOST=localhost
# DB_PORT=3306
# DB_NAME=resume_builder
# DB_USER=root
# DB_PASSWORD=yourpassword

# Run migrations
npm run migrate

# Start server
npm run dev
```

Backend runs on: `http://localhost:5000`

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Create .env file
echo "VITE_API_URL=http://localhost:5000/api" > .env.local

# Start dev server
npm run dev
```

Frontend runs on: `http://localhost:3000`

### 4. Using Docker Compose

```bash
# From project root
docker-compose up

# Services will be available at:
# Frontend: http://localhost:3000
# Backend: http://localhost:5000
# PostgreSQL: localhost:5432
# Redis: localhost:6379
```

### 5. First Steps in App

1. **Sign Up**: Create account with email and password
2. **Create Resume**: Click "New Resume" in dashboard
3. **Choose Template**: Select from 6 available templates
4. **Fill Sections**: Add personal info, work experience, skills, etc.
5. **Get AI Suggestions**: Click AI enhancement buttons
6. **Analyze ATS**: Check ATS score and recommendations
7. **Download**: Export as PDF

### 6. Testing API Endpoints

Use Postman or curl:

```bash
# Sign Up
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Password123!",
    "firstName": "John",
    "lastName": "Doe"
  }'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Password123!"
  }'

# Create Resume (replace TOKEN)
curl -X POST http://localhost:5000/api/resumes \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "My Resume",
    "template": "modern"
  }'
```

### 7. Troubleshooting

**Port Already in Use:**

```bash
# Change port in backend/.env
BACKEND_PORT=5001

# Change port in vite.config.js
server: {
  port: 3001
}
```

**Database Connection Error:**

```bash
# Verify MySQL is running
mysql -u root -p

# Create database
CREATE DATABASE resume_builder;

# Run migrations
npm run migrate --workspace=backend
```

**Redis Connection Error:**

```bash
# Verify Redis is running
redis-cli ping
# Should return: PONG
```

**CORS Issues:**

```bash
# Check backend CORS settings in server.js
# Update CORS_ORIGIN in .env
CORS_ORIGIN=http://localhost:3000
```

### 8. Key Files to Know

- **Backend**: `backend/src/server.js` - Main server entry
- **Frontend**: `frontend/src/App.jsx` - Main app component
- **Config**: `.env.example` - Environment variables template
- **Database**: `docs/DATABASE.md` - Schema documentation
- **API**: `docs/API.md` - API endpoint documentation

### 9. Development Commands

```bash
# Frontend development
cd frontend && npm run dev

# Backend development
cd backend && npm run dev

# Run both (from root)
npm run dev

# Build for production
npm run build

# Lint code
npm run lint

# Run tests
npm run test
```

### 10. Environment Variables Cheatsheet

**Backend (.env)**

```
BACKEND_PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_NAME=resume_builder
DB_USER=root
DB_PASSWORD=your_password
JWT_SECRET=your-super-secret-key
REDIS_URL=redis://localhost:6379
OPENAI_API_KEY=sk-...
```

**Frontend (.env.local)**

```
VITE_API_URL=http://localhost:5000/api
```

### Next Steps

- Review [API Documentation](./API.md)
- Check [Database Schema](./DATABASE.md)
- Explore [Features](./FEATURES.md)
- Read backend and frontend README files
- Set up your IDE for better development experience

### Support

For issues, check:

1. Logs in `backend/logs/` directory
2. Browser console for frontend errors
3. GitHub issues
4. Contact support team
