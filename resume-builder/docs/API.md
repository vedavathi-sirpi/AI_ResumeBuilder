# API Documentation

## Base URL

`http://localhost:5000/api`

## Authentication

All protected endpoints require JWT token in Authorization header:

```
Authorization: Bearer <access_token>
```

## Endpoints

### Authentication

#### Sign Up

```
POST /auth/signup
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePass123!",
  "firstName": "John",
  "lastName": "Doe"
}

Response: {
  "accessToken": "...",
  "refreshToken": "...",
  "user": { ... }
}
```

#### Login

```
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePass123!"
}

Response: {
  "accessToken": "...",
  "refreshToken": "...",
  "user": { ... }
}
```

#### Get Profile

```
GET /auth/profile
Authorization: Bearer <token>

Response: {
  "id": "uuid",
  "email": "user@example.com",
  "firstName": "John",
  "lastName": "Doe",
  "subscription": "free"
}
```

### Resumes

#### Create Resume

```
POST /resumes
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "My Resume",
  "template": "modern",
  "content": {
    "personalInfo": {...},
    "professionalSummary": "...",
    ...
  }
}

Response: {
  "message": "Resume created successfully",
  "resume": { ... }
}
```

#### Get All Resumes

```
GET /resumes?page=1&limit=10
Authorization: Bearer <token>

Response: {
  "resumes": [...],
  "total": 5,
  "pages": 1,
  "currentPage": 1
}
```

#### Get Resume by ID

```
GET /resumes/:id
Authorization: Bearer <token>

Response: {
  "id": "uuid",
  "userId": "uuid",
  "title": "My Resume",
  ...
}
```

#### Update Resume

```
PUT /resumes/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Updated Title",
  "content": { ... }
}

Response: {
  "message": "Resume updated successfully",
  "resume": { ... }
}
```

#### Delete Resume

```
DELETE /resumes/:id
Authorization: Bearer <token>

Response: {
  "message": "Resume deleted successfully"
}
```

#### Download Resume (PDF)

```
GET /resumes/:id/download
Authorization: Bearer <token>

Response: Binary PDF file
```

### ATS Analysis

#### Analyze Resume

```
POST /ats/analyze
Authorization: Bearer <token>
Content-Type: application/json

{
  "resumeId": "uuid",
  "jobDescription": "Optional job description text"
}

Response: {
  "atsScore": {
    "id": "uuid",
    "overallScore": 85,
    "scores": {
      "formatting": 90,
      "keywordMatch": 85,
      ...
    },
    "suggestions": [...],
    "category": "good"
  }
}
```

#### Upload and Analyze

```
POST /ats/upload-and-analyze
Authorization: Bearer <token>
Content-Type: multipart/form-data

Form Data:
- resume: <file> (PDF, DOC, DOCX)

Response: {
  "message": "Resume uploaded and analyzed successfully",
  "resume": { ... },
  "atsScore": { ... },
  "suggestions": [...]
}
```

#### Compare with Job Description

```
POST /ats/compare/:resumeId
Authorization: Bearer <token>
Content-Type: application/json

{
  "jobDescription": "Full job description text"
}

Response: {
  "matchPercentage": 78,
  "missingKeywords": ["keyword1", "keyword2", ...],
  "suggestions": [...],
  "scoreData": { ... }
}
```

### AI Features

#### Generate Summary

```
POST /ai/generate-summary
Authorization: Bearer <token>
Content-Type: application/json

{
  "jobTitle": "Software Engineer",
  "experienceLevel": "senior",
  "skills": ["JavaScript", "React", "Node.js"]
}

Response: {
  "summary": "Generated professional summary..."
}
```

#### Suggest Skills

```
POST /ai/suggest-skills
Authorization: Bearer <token>
Content-Type: application/json

{
  "jobTitle": "Product Manager",
  "experienceLevel": "mid"
}

Response: {
  "suggestions": ["skill1", "skill2", "skill3", ...]
}
```

#### Generate Experience Description

```
POST /ai/generate-experience
Authorization: Bearer <token>
Content-Type: application/json

{
  "jobTitle": "Software Engineer",
  "company": "Tech Company",
  "responsibilities": "List of key responsibilities"
}

Response: {
  "description": "Generated experience description..."
}
```

#### Enhance Bullet Point

```
POST /ai/enhance-bullet
Authorization: Bearer <token>
Content-Type: application/json

{
  "bulletPoint": "Improved code quality"
}

Response: {
  "enhanced": "Optimized codebase quality by 30%"
}
```

### Dashboard

#### Get Dashboard Stats

```
GET /dashboard/stats
Authorization: Bearer <token>

Response: {
  "stats": {
    "totalResumes": 5,
    "averageAtsScore": 82,
    "totalDownloads": 12
  },
  "recentResumes": [...],
  "atsScores": [...],
  "scoreDistribution": { ... }
}
```

#### Get Resume History

```
GET /dashboard/resume-history?page=1&limit=20
Authorization: Bearer <token>

Response: {
  "resumes": [...],
  "total": 5,
  "pages": 1,
  "currentPage": 1
}
```

## Error Responses

### 400 Bad Request

```json
{
  "error": "Invalid request data"
}
```

### 401 Unauthorized

```json
{
  "error": "Invalid or expired token"
}
```

### 404 Not Found

```json
{
  "error": "Resource not found"
}
```

### 500 Internal Server Error

```json
{
  "error": "Internal server error"
}
```

## Rate Limiting

- 100 requests per 15 minutes per IP
- Exceeding limit returns 429 status code

## Content Types

All endpoints accept and return `application/json` unless otherwise specified.
