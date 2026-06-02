# Database Schema

## Overview

MySQL 8.0 database with 4 main tables supporting the Resume Builder application. All UUIDs are represented as `CHAR(36)` strings, managed automatically by Sequelize ORM.

## Tables

### users

Stores user account information and subscription details.

```sql
CREATE TABLE users (
  id CHAR(36) PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  firstName VARCHAR(100) NOT NULL,
  lastName VARCHAR(100) NOT NULL,
  profilePicture VARCHAR(255),
  subscription ENUM('free', 'premium', 'enterprise') DEFAULT 'free',
  subscriptionExpiry DATETIME,
  emailVerified BOOLEAN DEFAULT false,
  verificationToken VARCHAR(255),
  resetToken VARCHAR(255),
  resetTokenExpiry DATETIME,
  preferences JSON DEFAULT NULL, -- default is '{"theme": "light", "notifications": true}'
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE UNIQUE INDEX idx_users_email ON users(email);
```

### resumes

Stores resume documents and metadata.

```sql
CREATE TABLE resumes (
  id CHAR(36) PRIMARY KEY,
  userId CHAR(36) NOT NULL,
  title VARCHAR(255) DEFAULT 'Untitled Resume',
  template ENUM('modern', 'classic', 'minimal', 'creative', 'executive', 'technical') DEFAULT 'modern',
  content JSON DEFAULT NULL,
  atsScore INTEGER DEFAULT 0,
  lastModified DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  isPublished BOOLEAN DEFAULT false,
  downloadCount INTEGER DEFAULT 0,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX idx_resumes_userId ON resumes(userId);
CREATE INDEX idx_resumes_createdAt ON resumes(createdAt);
```

### ats_scores

Stores ATS analysis results and recommendations.

```sql
CREATE TABLE ats_scores (
  id CHAR(36) PRIMARY KEY,
  resumeId CHAR(36) NOT NULL,
  overallScore INTEGER NOT NULL,
  scores JSON NOT NULL,
  suggestions JSON DEFAULT NULL,
  category VARCHAR(50),
  jobDescription TEXT,
  matchPercentage INTEGER DEFAULT 0,
  missingKeywords JSON DEFAULT NULL,
  missingSkills JSON DEFAULT NULL,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (resumeId) REFERENCES resumes(id) ON DELETE CASCADE
);

CREATE INDEX idx_ats_scores_resumeId ON ats_scores(resumeId);
CREATE INDEX idx_ats_scores_createdAt ON ats_scores(createdAt);
```

### templates

Stores available resume templates.

```sql
CREATE TABLE templates (
  id CHAR(36) PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  slug VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  category VARCHAR(50) NOT NULL,
  thumbnail VARCHAR(255),
  structure JSON DEFAULT NULL,
  colors JSON DEFAULT NULL, -- default is '{"primary": "#000000", "secondary": "#666666"}'
  premium BOOLEAN DEFAULT false,
  popularity INTEGER DEFAULT 0
);

CREATE INDEX idx_templates_category ON templates(category);
```

---

## Relationships

```
users
  └── 1:N resumes

resumes
  └── 1:N ats_scores

templates
  (reference data, no direct foreign keys)
```

---

## Data Types Mapping

### JSON Fields Examples

**users.preferences:**

```json
{
  "theme": "light|dark",
  "notifications": true|false,
  "emailUpdates": true|false,
  "language": "en"
}
```

**resumes.content:**

```json
{
  "personalInfo": {
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "phone": "+1234567890",
    "location": "New York, NY",
    "linkedIn": "https://linkedin.com/in/johndoe"
  },
  "professionalSummary": "...",
  "workExperience": [
    {
      "title": "Software Engineer",
      "company": "Tech Corp",
      "startDate": "2020-01-01",
      "endDate": "2023-12-31",
      "description": "..."
    }
  ],
  "education": [
    {
      "school": "University",
      "degree": "Bachelor",
      "field": "Computer Science",
      "graduationDate": "2020-05-01"
    }
  ],
  "skills": ["JavaScript", "React", "Node.js"],
  "certifications": [],
  "projects": [],
  "achievements": [],
  "languages": [],
  "interests": []
}
```

**ats_scores.scores:**

```json
{
  "formatting": 90,
  "keywordMatch": 85,
  "skillsCoverage": 75,
  "experienceRelevance": 88,
  "educationCompleteness": 70,
  "sectionStructure": 95,
  "readability": 85
}
```

**ats_scores.suggestions:**

```json
[
  {
    "priority": "high",
    "category": "technical_skills",
    "message": "Add keywords: React, Node.js, ...",
    "keywords": ["React", "Node.js"]
  }
]
```

---

## Indexes

All foreign keys are indexed for performance. Additional indexes for frequently queried columns:

- users.email (unique)
- resumes.userId
- resumes.createdAt
- ats_scores.resumeId
- templates.category

---

## Performance Considerations

1. **Pagination**: Always use LIMIT/OFFSET for large result sets.
2. **Indexes**: Utilize indexes for fields frequently filtered on.
3. **JSON Fields**: Query optimizations can be achieved via `JSON_EXTRACT` or inline paths if supported.
4. **Caching**: Redis is utilized to store frequently accessed templates and analytics logs to keep MySQL load light.

---

## Backup Strategy

- Daily automated MySQL dumps (`mysqldump`).
- Point-in-time recovery enabled.
- Offsite secure storage of backups.

---

## Security

- All passwords hashed with bcrypt on the backend server.
- Transport Layer Security (TLS) used for database communication.
- Injection prevention using Sequelize parameterized queries and placeholders.
