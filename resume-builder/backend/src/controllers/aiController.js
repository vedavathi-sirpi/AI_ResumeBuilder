import axios from 'axios';
import { ApiError } from '../middleware/errorHandler.js';

class AIService {
  constructor() {
    this.openaiKey = process.env.OPENAI_API_KEY;
  }

  async callOpenAI(messages, maxTokens = 250, temperature = 0.7) {
    if (!this.openaiKey) throw new Error('OpenAI key not configured');

    const payload = {
      model: 'gpt-3.5-turbo',
      messages,
      max_tokens: maxTokens,
      temperature,
    };

    const res = await axios.post('https://api.openai.com/v1/chat/completions', payload, {
      headers: {
        Authorization: `Bearer ${this.openaiKey}`,
        'Content-Type': 'application/json',
      },
      timeout: 20000,
    });

    return res.data?.choices?.[0]?.message?.content?.trim();
  }



  async generateExperienceDescription(jobTitle, company, responsibilities) {
    try {
      const prompt = `Write 3 concise, achievement-focused bullet points describing the responsibilities and accomplishments for the role ${jobTitle} at ${company}. Input responsibilities: ${responsibilities || ''}. Use action verbs, quantify where possible, and keep each bullet under 24 words.`;

      if (!this.openaiKey) {
        return this.generateMockDescription(jobTitle, company, responsibilities);
      }

      const messages = [
        { role: 'system', content: 'You are an expert resume writer creating clear, quantified experience bullets.' },
        { role: 'user', content: prompt },
      ];

      const raw = await this.callOpenAI(messages, 250, 0.6);
      if (!raw) return this.generateMockDescription(jobTitle, company, responsibilities);

      const lines = raw.split(/\n+/).map(l => l.replace(/^[-•\s]*/, '').trim()).filter(Boolean);
      return lines.join('\n');
    } catch (error) {
      throw new ApiError('Failed to generate description', 500);
    }
  }

  async generateProjectDescription(projectName, technologies, outcome) {
    try {
      const techText = Array.isArray(technologies) ? technologies.join(', ') : technologies;
      if (!this.openaiKey) {
        return this.generateMockProjectDescription(projectName, technologies, outcome);
      }

      const messages = [
        { role: 'system', content: 'You are an expert at writing concise project descriptions for resumes.' },
        { role: 'user', content: `Write a 2-sentence resume-friendly project description for project: ${projectName}. Technologies: ${techText}. Outcome: ${outcome || ''}. Emphasize measurable impact.` },
      ];

      const result = await this.callOpenAI(messages, 200, 0.6);
      return result || this.generateMockProjectDescription(projectName, technologies, outcome);
    } catch (error) {
      throw new ApiError('Failed to generate project description', 500);
    }
  }

  async suggestSkills(jobTitle, experienceLevel) {
    // Accepts jobTitle (string) and may also be passed an object in newer calls
    // where second param could be { experienceLevel, jobDescription, existingSkills }
    let desc = '';
    let level = experienceLevel || 'mid';
    let existing = [];

    if (typeof experienceLevel === 'object' && experienceLevel !== null) {
      desc = experienceLevel.jobDescription || '';
      level = experienceLevel.experienceLevel || 'mid';
      existing = Array.isArray(experienceLevel.existingSkills)
        ? experienceLevel.existingSkills
        : [];
    }

    const lowerTitle = (jobTitle || '').toLowerCase();
    const combined = `${lowerTitle} ${String(desc || '').toLowerCase()}`;

    const mapping = [
      { match: ['data analyst', 'data'], skills: ['SQL', 'Power BI', 'Python', 'Excel', 'Tableau', 'Data Visualization'] },
      { match: ['frontend', 'frontend developer', 'frontend engineer', 'react'], skills: ['React', 'JavaScript', 'HTML', 'CSS', 'TypeScript', 'Webpack'] },
      { match: ['backend', 'backend developer', 'node', 'express'], skills: ['Node.js', 'Express', 'SQL', 'MongoDB', 'REST APIs', 'Docker'] },
      { match: ['qa', 'tester', 'testing', 'qa engineer', 'test engineer'], skills: ['Selenium', 'Postman', 'API Testing', 'Jest', 'Cypress'] },
      { match: ['devops', 'platform', 'site reliability'], skills: ['Docker', 'Kubernetes', 'AWS', 'Terraform', 'CI/CD'] },
      { match: ['product manager', 'product'], skills: ['Product Strategy', 'Roadmapping', 'User Research', 'A/B Testing', 'Stakeholder Management'] },
      { match: ['data scientist', 'ml', 'machine learning'], skills: ['Python', 'Machine Learning', 'TensorFlow', 'Pandas', 'Scikit-learn'] },
    ];

    let suggestions = [];

    for (const entry of mapping) {
      for (const m of entry.match) {
        if (combined.includes(m)) {
          suggestions = entry.skills.slice();
          break;
        }
      }
      if (suggestions.length) break;
    }

    // Fallback generic skills for software roles
    if (!suggestions.length) {
      suggestions = ['Communication', 'Problem Solving', 'Collaboration', 'Git', 'Agile'];
    }

    // Merge with existing (but avoid duplicates and irrelevant)
    const result = Array.from(new Set([...(existing || []), ...suggestions])).slice(0, 15);

    // If OpenAI is available, request additional role-specific skill suggestions
    if (this.openaiKey && (!existing || existing.length === 0 || suggestions.length < 6)) {
      try {
        const messages = [
          { role: 'system', content: 'You are an assistant that suggests relevant resume skills given a job title and job description. Return a comma-separated list of skills.' },
          { role: 'user', content: `Suggest up to 10 concise, role-specific skills for: ${jobTitle}. Context: ${desc || ''}. Existing skills: ${(existing || []).join(', ')}` },
        ];

        const text = await this.callOpenAI(messages, 150, 0.6);
        if (text) {
          const parsed = text.split(/[\n,;]+/).map(s => s.trim()).filter(Boolean);
          const merged = Array.from(new Set([...(existing || []), ...parsed, ...result]));
          return merged.filter(s => typeof s === 'string' && s.length > 2).slice(0, 15);
        }
      } catch (e) {
        // ignore and return local suggestions
      }
    }

    // Filter out obviously unrelated items by length/type
    return result.filter(s => typeof s === 'string' && s.length > 2);
  }

  async generateProfessionalSummary(jobTitle, experienceLevel, skills = [], industry = '') {
    try {
      const skillsText = Array.isArray(skills) ? skills.slice(0, 8).join(', ') : String(skills || '');

      if (!this.openaiKey) {
        // Fallback mock summary when no API key is set
        const levelText = experienceLevel || 'mid-level';
        const industryText = industry ? `${industry} ` : '';
        return `${levelText.charAt(0).toUpperCase() + levelText.slice(1)} ${industryText}${jobTitle} skilled in ${skillsText}. Proven history of delivering measurable results, collaborating cross-functionally, and optimizing processes for scale. Focused on clear, impactful accomplishments tailored for ATS parsing.`;
      }

      const messages = [
        { role: 'system', content: 'You are a resume-writing assistant. Produce a concise, ATS-friendly professional summary tailored to the user inputs. Use 2-4 sentences, emphasize measurable outcomes and relevant keywords. Return only the summary text.' },
        { role: 'user', content: `Generate an ATS-friendly professional summary for a ${experienceLevel || 'mid-level'} ${jobTitle} in ${industry || 'general'} industry. Key skills: ${skillsText}. Keep it concise and highlight achievements.` },
      ];

      const result = await this.callOpenAI(messages, 220, 0.6);
      if (result) return result;

      // graceful fallback
      const levelText = experienceLevel || 'mid-level';
      const industryText = industry ? `${industry} ` : '';
      return `${levelText.charAt(0).toUpperCase() + levelText.slice(1)} ${industryText}${jobTitle} with expertise in ${skillsText}. Demonstrated ability to translate technical solutions into business impact.`;
    } catch (error) {
      throw new ApiError('Failed to generate summary', 500);
    }
  }

  generateMockSummary(jobTitle, experienceLevel) {
    const summaries = {
      junior: `I am a junior ${jobTitle} with strong foundational knowledge and eager to grow in the field. I have hands-on experience with modern technologies and a passion for solving problems. I'm committed to continuous learning and contributing to team success.`,
      mid: `Experienced ${jobTitle} with proven track record of delivering high-quality solutions. I combine technical expertise with strong communication skills and am adept at collaborating with cross-functional teams to achieve business objectives.`,
      senior: `Senior ${jobTitle} with extensive experience leading technical initiatives and mentoring teams. I specialize in architecting scalable solutions, driving innovation, and delivering strategic value. Proven ability to bridge technical and business needs while fostering collaborative team environments.`,
      executive: `Visionary executive with deep ${jobTitle} expertise and a track record of transforming organizations. I combine strategic thinking with hands-on technical knowledge to drive growth, innovation, and operational excellence across large teams and complex initiatives.`,
    };

    return summaries[experienceLevel] || summaries.mid;
  }

  generateMockDescription(jobTitle, company, responsibilities) {
    const descriptions = [
      `Served as ${jobTitle} at ${company}, where I ${responsibilities}. Successfully implemented key initiatives that improved efficiency and drove measurable business results.`,
      `In my role as ${jobTitle} at ${company}, I was responsible for ${responsibilities}. Collaborated effectively with stakeholders to deliver projects on time and exceeded performance expectations.`,
      `As ${jobTitle} at ${company}, I ${responsibilities}. Demonstrated strong technical acumen and leadership skills while managing multiple concurrent projects.`,
    ];

    return descriptions[Math.floor(Math.random() * descriptions.length)];
  }

  generateMockProjectDescription(projectName, technologies, outcome) {
    return `${projectName} - Developed using ${Array.isArray(technologies) ? technologies.join(', ') : technologies}. Successfully delivered with key achievements including ${outcome}. This project demonstrated my ability to solve complex problems and deliver results.`;
  }

  async enhanceBulletPoint(bulletPoint) {
    try {
      if (!this.openaiKey) {
        const enhancements = [
          bulletPoint.replace(/improved/i, 'Optimized').replace(/increased/i, 'Accelerated'),
          `Successfully ${bulletPoint.toLowerCase()}`,
          `Drove significant improvement in ${bulletPoint.toLowerCase()}`,
        ];

        return enhancements[Math.floor(Math.random() * enhancements.length)];
      }

      const messages = [
        { role: 'system', content: 'You are an assistant that rewrites resume bullet points to be concise, achievement-oriented and include metrics when possible.' },
        { role: 'user', content: `Enhance this resume bullet point to be achievement-focused and ATS-friendly: "${bulletPoint}". Return a single improved bullet.` },
      ];

      const res = await this.callOpenAI(messages, 120, 0.6);
      return res || bulletPoint;
    } catch (error) {
      throw new ApiError('Failed to enhance bullet point', 500);
    }
  }

  async checkGrammar(text) {
    // Use OpenAI to check grammar and style when available
    try {
      if (!this.openaiKey) {
        const issues = [];
        if (text.includes('  ')) issues.push({ type: 'spacing', message: 'Remove extra spaces' });
        if (!text.match(/[.!?]$/)) issues.push({ type: 'punctuation', message: 'Add ending punctuation' });
        return { issues, score: Math.max(60, 100 - issues.length * 10), corrected: text };
      }

      const messages = [
        { role: 'system', content: 'You are a grammar and style assistant. Return a JSON object with keys: issues (array of {type,message}), score (0-100), corrected (corrected text).' },
        { role: 'user', content: `Please analyze the following text for grammar, punctuation, spacing and clarity, and return only a JSON object: ${JSON.stringify({ text })}` },
      ];

      const raw = await this.callOpenAI(messages, 300, 0.0);
      if (!raw) return { issues: [], score: 95, corrected: text };

      const jsonStart = raw.indexOf('{');
      const jsonText = jsonStart !== -1 ? raw.slice(jsonStart) : raw;
      try {
        const parsed = JSON.parse(jsonText);
        return parsed;
      } catch (e) {
        return { issues: [], score: 90, corrected: raw };
      }
    } catch (error) {
      return { issues: [], score: 80, corrected: text };
    }
  }

  async quantifyAchievements(achievement) {
    try {
      if (!this.openaiKey) {
        const metrics = [
          `${achievement} resulting in a 20% improvement`,
          `${achievement} achieving a 30% increase in efficiency`,
          `${achievement} saving $50K annually`,
          `${achievement} reducing time by 40%`,
        ];
        return metrics[Math.floor(Math.random() * metrics.length)];
      }

      const messages = [
        { role: 'system', content: 'You are an assistant that converts achievement statements into quantified suggestions. Return a short list of 3 quantified variants.' },
        { role: 'user', content: `Provide 3 quantified versions of this achievement: "${achievement}". Return as newline-separated bullets.` },
      ];

      const raw = await this.callOpenAI(messages, 180, 0.6);
      if (!raw) return achievement;
      const lines = raw.split(/\n+/).map(l => l.replace(/^[-•\s]*/, '').trim()).filter(Boolean);
      return lines[0] || raw;
    } catch (error) {
      throw new ApiError('Failed to quantify achievement', 500);
    }
  }
}

export const generateSummary = async (req, res, next) => {
  try {
    const { jobTitle, experienceLevel, skills } = req.body;

    if (!jobTitle) {
      throw new ApiError('Job title required', 400);
    }

    const aiService = new AIService();
    const summary = await aiService.generateProfessionalSummary(jobTitle, experienceLevel, skills);

    res.json({ summary });
  } catch (error) {
    next(error);
  }
};

export const generateExperience = async (req, res, next) => {
  try {
    const { jobTitle, company, responsibilities } = req.body;

    if (!jobTitle || !company) {
      throw new ApiError('Job title and company required', 400);
    }

    const aiService = new AIService();
    const description = await aiService.generateExperienceDescription(jobTitle, company, responsibilities);

    res.json({ description });
  } catch (error) {
    next(error);
  }
};

export const generateProject = async (req, res, next) => {
  try {
    const { projectName, technologies, outcome } = req.body;

    if (!projectName) {
      throw new ApiError('Project name required', 400);
    }

    const aiService = new AIService();
    const description = await aiService.generateProjectDescription(projectName, technologies, outcome);

    res.json({ description });
  } catch (error) {
    next(error);
  }
};

export const suggestSkills = async (req, res, next) => {
  try {
    const { jobTitle, experienceLevel, jobDescription, existingSkills } = req.body;

    if (!jobTitle) {
      throw new ApiError('Job title required', 400);
    }

    const aiService = new AIService();
    const suggestions = await aiService.suggestSkills(jobTitle, {
      experienceLevel: experienceLevel || 'mid',
      jobDescription: jobDescription || '',
      existingSkills: Array.isArray(existingSkills) ? existingSkills : (existingSkills ? existingSkills.split(',').map(s=>s.trim()) : []),
    });

    res.json({ suggestions });
  } catch (error) {
    next(error);
  }
};

export const enhanceBulletPoint = async (req, res, next) => {
  try {
    const { bulletPoint } = req.body;

    if (!bulletPoint) {
      throw new ApiError('Bullet point required', 400);
    }

    const aiService = new AIService();
    const enhanced = await aiService.enhanceBulletPoint(bulletPoint);

    res.json({ enhanced });
  } catch (error) {
    next(error);
  }
};

export const checkGrammar = async (req, res, next) => {
  try {
    const { text } = req.body;

    if (!text) {
      throw new ApiError('Text required', 400);
    }

    const aiService = new AIService();
    const result = await aiService.checkGrammar(text);

    res.json(result);
  } catch (error) {
    next(error);
  }
};

export const quantifyAchievements = async (req, res, next) => {
  try {
    const { achievement } = req.body;

    if (!achievement) {
      throw new ApiError('Achievement required', 400);
    }

    const aiService = new AIService();
    const quantified = await aiService.quantifyAchievements(achievement);

    res.json({ quantified });
  } catch (error) {
    next(error);
  }
};

export default {
  generateSummary,
  generateExperience,
  generateProject,
  suggestSkills,
  enhanceBulletPoint,
  checkGrammar,
  quantifyAchievements,
};
