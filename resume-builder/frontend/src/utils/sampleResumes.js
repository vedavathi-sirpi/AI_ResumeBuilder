const defaultSample = {
  personalInfo: {
    firstName: 'Alex',
    lastName: 'Johnson',
    email: 'alex.johnson@example.com',
    phone: '(555) 123-4567',
    location: 'San Francisco, CA',
  },
  jobTitle: 'Senior Software Engineer',
  summary: 'Senior Software Engineer with 8+ years building scalable web applications, leading cross-functional teams, and shipping customer-facing features that increased revenue by 15%. Skilled in React, Node.js, and cloud infrastructure.',
  workExperience: [
    { title: 'Senior Software Engineer', company: 'Acme Corp', startDate: '2020', endDate: 'Present', description: 'Led the migration to microservices and improved system throughput by 40%.' },
    { title: 'Software Engineer', company: 'Beta Inc', startDate: '2016', endDate: '2020', description: 'Built customer-facing dashboards and reduced load times by 60%.' },
  ],
  education: [
    { degree: 'B.S. Computer Science', institution: 'State University', year: '2016' },
  ],
  skills: ['React', 'Node.js', 'TypeScript', 'AWS', 'SQL', 'Docker'],
  projects: [
    { name: 'Analytics Platform', tech: ['React', 'Node.js', 'Postgres'], summary: 'Developed real-time analytics pipeline and dashboards used by customers to monitor key metrics.' },
  ],
  certifications: ['AWS Certified Developer'],
};

const creative = {
  ...defaultSample,
  personalInfo: { firstName: 'Maya', lastName: 'Carter', email: 'maya.carter@example.com', phone: '(555) 987-6543', location: 'New York, NY' },
  jobTitle: 'Product Designer',
  summary: 'Product Designer crafting intuitive interfaces and driving user engagement through research-driven design. Experienced with Figma, prototyping, and cross-team collaboration.',
  skills: ['Design Systems', 'Figma', 'Prototyping', 'User Research'],
  workExperience: [
    { title: 'Senior Product Designer', company: 'StudioX', startDate: '2019', endDate: 'Present', description: 'Led design for mobile app redesign, improving retention by 18%.' },
  ],
};

const executive = {
  ...defaultSample,
  personalInfo: { firstName: 'Jordan', lastName: 'Lee', email: 'jordan.lee@example.com', phone: '(555) 222-3333', location: 'Seattle, WA' },
  jobTitle: 'VP of Engineering',
  summary: 'VP of Engineering with 12+ years of experience building high-performing teams, scaling products, and delivering multi-million dollar projects on time.',
  skills: ['Leadership', 'Roadmapping', 'Scaling Teams', 'Cloud Architecture'],
  workExperience: [
    { title: 'VP of Engineering', company: 'GlobalTech', startDate: '2018', endDate: 'Present', description: 'Scaled engineering org from 20 to 120 engineers and launched three flagship products.' },
  ],
};

export default {
  default: defaultSample,
  modern: defaultSample,
  executive,
  minimal: defaultSample,
  creative,
  corporate: defaultSample,
  tech: defaultSample,
};
