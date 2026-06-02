# Component Architecture

## Project Structure

```
frontend/src/
├── components/
│   ├── Header.jsx
│   ├── Footer.jsx
│   ├── PrivateRoute.jsx
│   ├── ResumePreview/
│   │   ├── PreviewPanel.jsx
│   │   ├── TemplateRenderer.jsx
│   ├── Forms/
│   │   ├── PersonalInfoForm.jsx
│   │   ├── WorkExperienceForm.jsx
│   │   ├── EducationForm.jsx
│   │   ├── SkillsForm.jsx
│   │   ├── CertificationsForm.jsx
│   ├── ATS/
│   │   ├── ATSScoreCard.jsx
│   │   ├── SuggestionsPanel.jsx
│   │   ├── KeywordAnalyzer.jsx
│   ├── AI/
│   │   ├── AIGeneratorModal.jsx
│   │   ├── SuggestionButtons.jsx
│   ├── UI/
│   │   ├── Button.jsx
│   │   ├── Modal.jsx
│   │   ├── Loading.jsx
│   │   ├── Toast.jsx
│
├── pages/
│   ├── LandingPage.jsx
│   ├── LoginPage.jsx
│   ├── SignupPage.jsx
│   ├── DashboardPage.jsx
│   ├── ResumeEditorPage.jsx
│   ├── ATSAnalyzerPage.jsx
│   ├── UploadResumePage.jsx
│   ├── NotFoundPage.jsx
│
├── store/
│   └── store.js (Zustand stores)
│
├── hooks/
│   ├── useApi.js
│   ├── useAsync.js
│   ├── useLocalStorage.js
│
├── utils/
│   ├── api.js (Axios instance)
│   ├── helpers.js (Utility functions)
│
├── styles/
│   └── globals.css (Tailwind + custom)
│
└── App.jsx

```

## Component Categories

### Layout Components

- **Header**: Navigation bar with auth state
- **Footer**: Application footer
- **PrivateRoute**: Route protection wrapper

### Form Components

- **PersonalInfoForm**: Collect user personal details
- **WorkExperienceForm**: Add/edit work experiences
- **EducationForm**: Add educational background
- **SkillsForm**: Manage skills
- **CertificationsForm**: Add certifications

### Resume Components

- **PreviewPanel**: Real-time resume preview
- **TemplateRenderer**: Renders resume template
- **ResumeEditor**: Main editor interface

### ATS Components

- **ATSScoreCard**: Display ATS score with gauge
- **SuggestionsPanel**: Show improvement suggestions
- **KeywordAnalyzer**: Highlight matched keywords

### AI Components

- **AIGeneratorModal**: Modal for AI content generation
- **SuggestionButtons**: Quick AI action buttons

### UI Components

- **Button**: Reusable button component
- **Modal**: Reusable modal dialog
- **Loading**: Loading state component
- **Toast**: Notification component

## State Management

### Stores (Zustand)

```javascript
// Auth Store
useAuthStore: {
  (user, accessToken, refreshToken, signup(), login(), logout(), getProfile());
}

// Resume Store
useResumeStore: {
  (resumes,
    currentResume,
    createResume(),
    getResumes(),
    updateResume(),
    deleteResume(),
    downloadResume());
}

// ATS Store
useATSStore: {
  (atsScores, currentScore, analyzeResume(), uploadAndAnalyze(), compareWithJobDescription());
}

// AI Store
useAIStore: {
  (generateSummary(), generateExperience(), suggestSkills(), enhanceBulletPoint());
}

// Dashboard Store
useDashboardStore: {
  (stats, getDashboardStats());
}
```

## Hooks

### useApi

Provides authenticated API headers and token management.

```javascript
const { getAuthHeader, accessToken } = useApi();
```

### useAsync

Generic async operation handler.

```javascript
const { data, loading, error } = useAsync(asyncFunction);
```

### useLocalStorage

React hook for localStorage operations.

```javascript
const [value, setValue] = useLocalStorage('key');
```

## Styling System

### Tailwind CSS + Custom Classes

```css
.btn-primary     /* Primary button style */
.btn-secondary   /* Secondary button style */
.btn-ghost       /* Ghost button style */
.input-base      /* Base input style */
.card            /* Card container */
.badge           /* Badge styles */
```

### Color Palette

- **Primary**: Blue (#2563eb)
- **Secondary**: Gray (#64748b)
- **Success**: Green (#10b981)
- **Warning**: Yellow (#f59e0b)
- **Error**: Red (#ef4444)

## Data Flow

```
User Input → Component → Store (Zustand)
                           ↓
                        API Call
                           ↓
                    Update Store State
                           ↓
                    Component Re-render
```

## Performance Optimization

1. **Code Splitting**: Dynamic imports for pages
2. **Memoization**: React.memo for heavy components
3. **Lazy Loading**: useCallback and useMemo
4. **Image Optimization**: Compressed assets
5. **Bundle Analysis**: Tree-shaking enabled

## Testing Strategy

```
components/
├── Header.test.jsx
├── Button.test.jsx

pages/
├── LoginPage.test.jsx
├── DashboardPage.test.jsx

store/
└── store.test.js

utils/
└── helpers.test.js
```

## Best Practices

1. **Component Files**: One component per file
2. **Naming**: PascalCase for components, camelCase for functions
3. **Props**: Validate with TypeScript or PropTypes
4. **State**: Use stores for global, hooks for local
5. **Styling**: Tailwind first, custom CSS for complex
6. **Comments**: Add JSDoc comments for complex logic
7. **Error Handling**: Always handle API errors gracefully
8. **Loading States**: Show loading UI during async operations
9. **Accessibility**: Add ARIA labels and semantic HTML
10. **Mobile First**: Design responsive from mobile up

## Component Templates

### Functional Component

```javascript
import React from 'react';

export default function ComponentName({ prop1, prop2 }) {
  return <div>{/* Component content */}</div>;
}
```

### Component with Hooks

```javascript
import React, { useState, useEffect } from 'react';
import { useStore } from '../store/store';

export default function ComponentName() {
  const [localState, setLocalState] = useState(null);
  const globalState = useStore();

  useEffect(() => {
    // Setup
    return () => {
      // Cleanup
    };
  }, []);

  return <div>{/* Component content */}</div>;
}
```

## Common Patterns

### Async Data Loading

```javascript
const [data, setData] = useState(null);
const [loading, setLoading] = useState(false);
const [error, setError] = useState(null);

useEffect(() => {
  setLoading(true);
  fetchData()
    .then(setData)
    .catch(setError)
    .finally(() => setLoading(false));
}, []);
```

### Form Handling

```javascript
const [formData, setFormData] = useState({});

const handleChange = (e) => {
  const { name, value } = e.target;
  setFormData((prev) => ({ ...prev, [name]: value }));
};

const handleSubmit = async (e) => {
  e.preventDefault();
  try {
    await submitForm(formData);
  } catch (error) {
    // Handle error
  }
};
```

### Conditional Rendering

```javascript
{
  loading ? (
    <Loading />
  ) : error ? (
    <Error message={error} />
  ) : data ? (
    <Data data={data} />
  ) : (
    <Empty />
  );
}
```
