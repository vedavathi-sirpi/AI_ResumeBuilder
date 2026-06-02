/**
 * Advanced ATS Score Calculator
 * Analyzes resume against ATS-friendly standards
 */

const FORMATTING_KEYWORDS = {
  good: [
    '.pdf',
    'single column',
    'standard fonts',
    'no images',
    'no tables',
    'simple structure',
  ],
  bad: ['.doc', 'multi column', 'graphics', 'images', 'tables', 'headers', 'footers'],
};

const TECHNICAL_KEYWORDS = [
  'javascript',
  'python',
  'java',
  'c++',
  'c#',
  'react',
  'vue',
  'angular',
  'node',
  'express',
  'django',
  'flask',
  'sql',
  'mongodb',
  'postgresql',
  'aws',
  'azure',
  'gcp',
  'docker',
  'kubernetes',
  'git',
  'agile',
  'scrum',
  'ci/cd',
  'rest api',
  'graphql',
  'microservices',
];

const SOFT_SKILLS = [
  'leadership',
  'communication',
  'teamwork',
  'problem solving',
  'critical thinking',
  'creativity',
  'time management',
  'adaptability',
];

const ACHIEVEMENT_INDICATORS = [
  'improved',
  'increased',
  'decreased',
  'optimized',
  'developed',
  'led',
  'managed',
  'achieved',
  'delivered',
  'launched',
  'implemented',
];

class ATSScoreCalculator {
  calculateScore(resume, jobDescription = null) {
    const scores = {
      formatting: this.calculateFormattingScore(resume),
      keywordMatch: this.calculateKeywordMatch(resume, jobDescription),
      skillsCoverage: this.calculateSkillsCoverage(resume),
      experienceRelevance: this.calculateExperienceRelevance(resume),
      educationCompleteness: this.calculateEducationCompleteness(resume),
      sectionStructure: this.calculateSectionStructure(resume),
      readability: this.calculateReadability(resume),
    };

    const overallScore = Math.round(
      Object.values(scores).reduce((a, b) => a + b, 0) / Object.keys(scores).length
    );

    return {
      overallScore,
      scores,
      category: this.getCategory(overallScore),
    };
  }

  calculateFormattingScore(resume) {
    let score = 100;
    try {
      const personalInfoStr = JSON.stringify(resume.content.personalInfo || {});
      if (personalInfoStr.length > 5000) score -= 20; // Too long
    } catch (e) {
      // ignore
    }
    if (!resume.content.professionalSummary) score -= 15;
    if (resume.template === 'creative') score -= 10; // Creative templates often have ATS issues

    return Math.max(0, score);
  }

  calculateKeywordMatch(resume, jobDescription) {
    if (!jobDescription) return 70;

    const resumeText = this.extractText(resume).toLowerCase();
    const jobText = jobDescription.toLowerCase();

    const jobKeywords = jobText.match(/\b\w+\b/g) || [];
    const uniqueJobKeywords = [...new Set(jobKeywords)].filter(w => w.length > 4);

    let matches = 0;
    uniqueJobKeywords.forEach(keyword => {
      if (resumeText.includes(keyword)) matches++;
    });

    return Math.round((matches / uniqueJobKeywords.length) * 100);
  }

  calculateSkillsCoverage(resume) {
    let score = 0;

    if (resume.content.skills && resume.content.skills.length > 0) score += 30;
    if (resume.content.skills && resume.content.skills.length >= 10) score += 20;
    if (resume.content.certifications && resume.content.certifications.length > 0) score += 20;
    if (resume.content.projects && resume.content.projects.length > 0) score += 15;
    if (resume.content.languages && resume.content.languages.length > 0) score += 15;

    return Math.min(100, score);
  }

  calculateExperienceRelevance(resume) {
    let score = 0;
    const workExp = resume.content.workExperience || [];

    if (workExp.length === 0) return 0;

    score += Math.min(40, workExp.length * 10);

    workExp.forEach(exp => {
      if (exp.description && this.hasAchievementIndicators(exp.description)) {
        score += 10;
      }
    });

    return Math.min(100, score);
  }

  calculateEducationCompleteness(resume) {
    let score = 0;
    const education = resume.content.education || [];

    if (education.length > 0) score += 50;
    if (education.some(e => e.degree === 'Bachelor')) score += 25;
    if (education.some(e => e.degree === 'Master')) score += 15;
    if (education.some(e => e.degree === 'PhD')) score += 10;

    return Math.min(100, score);
  }

  calculateSectionStructure(resume) {
    let score = 0;
    const content = resume.content;

    const sections = [
      'personalInfo',
      'professionalSummary',
      'workExperience',
      'education',
      'skills',
    ];

    sections.forEach(section => {
      if (content[section] && (Array.isArray(content[section]) 
          ? content[section].length > 0 
          : Object.keys(content[section]).length > 0)) {
        score += 20;
      }
    });

    return Math.min(100, score);
  }

  calculateReadability(resume) {
    let score = 100;
    const text = this.extractText(resume);

    const avgSentenceLength = text.split(/[.!?]+/).length;
    if (avgSentenceLength > 20) score -= 15;

    const avgWordLength = text.split(/\s+/).reduce((sum, word) => sum + word.length, 0) 
      / text.split(/\s+/).length;
    if (avgWordLength > 6) score -= 10;

    return Math.max(0, score);
  }

  hasAchievementIndicators(text) {
    return ACHIEVEMENT_INDICATORS.some(indicator => 
      text.toLowerCase().includes(indicator)
    );
  }

  extractText(resume) {
    let text = '';
    const content = resume.content;

    Object.values(content).forEach(section => {
      if (typeof section === 'string') {
        text += ` ${section}`;
      } else if (Array.isArray(section)) {
        section.forEach(item => {
          text += ` ${JSON.stringify(item)}`;
        });
      } else if (typeof section === 'object') {
        text += ` ${JSON.stringify(section)}`;
      }
    });

    return text;
  }

  getCategory(score) {
    if (score >= 90) return 'excellent';
    if (score >= 75) return 'good';
    if (score >= 60) return 'average';
    return 'needsImprovement';
  }

  generateSuggestions(resume, jobDescription = null) {
    const suggestions = [];
    const resumeText = this.extractText(resume).toLowerCase();

    // Check for missing keywords
    const technicalInResume = TECHNICAL_KEYWORDS.filter(kw => 
      resumeText.includes(kw)
    );
    const missingTechnical = TECHNICAL_KEYWORDS.filter(kw => 
      !resumeText.includes(kw)
    );

    if (missingTechnical.length > 0) {
      suggestions.push({
        priority: 'high',
        category: 'technical_skills',
        message: `Add technical keywords: ${missingTechnical.slice(0, 5).join(', ')}`,
        keywords: missingTechnical.slice(0, 5),
      });
    }

    // Check for achievements
    const workExp = resume.content.workExperience || [];
    if (!workExp.some(exp => this.hasAchievementIndicators(exp.description || ''))) {
      suggestions.push({
        priority: 'high',
        category: 'achievements',
        message: 'Add quantified achievements with action verbs (improved, increased, optimized, etc.)',
      });
    }

    // Check for professional summary
    if (!resume.content.professionalSummary || resume.content.professionalSummary.length < 50) {
      suggestions.push({
        priority: 'medium',
        category: 'summary',
        message: 'Write a compelling professional summary (100-150 words)',
      });
    }

    // Check for skills section
    if (!resume.content.skills || resume.content.skills.length < 5) {
      suggestions.push({
        priority: 'high',
        category: 'skills',
        message: 'Add at least 10-15 relevant skills',
      });
    }

    // Check for formatting
    if (resume.template === 'creative') {
      suggestions.push({
        priority: 'medium',
        category: 'formatting',
        message: 'Consider using a simpler template for better ATS compatibility',
      });
    }

    // Job description matching
    if (jobDescription) {
      const jobKeywords = jobDescription.match(/\b\w{4,}\b/g) || [];
      const uniqueJobKeywords = [...new Set(jobKeywords)].slice(0, 20);
      const missingKeywords = uniqueJobKeywords.filter(kw => 
        !resumeText.includes(kw.toLowerCase())
      );

      if (missingKeywords.length > 0) {
        suggestions.push({
          priority: 'high',
          category: 'job_match',
          message: `Missing job description keywords: ${missingKeywords.slice(0, 5).join(', ')}`,
          keywords: missingKeywords.slice(0, 5),
        });
      }
    }

    return suggestions.sort((a, b) => {
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });
  }
}

export default new ATSScoreCalculator();
