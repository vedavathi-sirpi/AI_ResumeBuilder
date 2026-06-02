import pdfParse from 'pdf-parse';
import mammoth from 'mammoth';

/**
 * Extract text from PDF files
 */
export const extractTextFromPDF = async (filePath) => {
  try {
    const fileData = require('fs').readFileSync(filePath);
    const pdf = await pdfParse(fileData);
    return pdf.text;
  } catch (error) {
    console.error('Error extracting PDF:', error);
    throw new Error('Failed to parse PDF');
  }
};

/**
 * Extract text from DOCX files
 */
export const extractTextFromDOCX = async (filePath) => {
  try {
    const result = await mammoth.extractRawText({ path: filePath });
    return result.value;
  } catch (error) {
    console.error('Error extracting DOCX:', error);
    throw new Error('Failed to parse DOCX');
  }
};

/**
 * Parse resume text into structured format
 */
export const parseResumeText = (text) => {
  const sections = {
    personalInfo: {},
    professionalSummary: '',
    workExperience: [],
    education: [],
    skills: [],
    certifications: [],
    projects: [],
    achievements: [],
    languages: [],
    interests: [],
  };

  // Simple parsing logic - can be enhanced with NLP
  const lines = text.split('\n').filter(line => line.trim());

  let currentSection = null;
  const sectionKeywords = {
    personalInfo: ['contact', 'personal', 'information'],
    professionalSummary: ['professional summary', 'summary', 'objective'],
    workExperience: ['work experience', 'experience', 'employment'],
    education: ['education', 'academic'],
    skills: ['skills', 'technical skills'],
    certifications: ['certification', 'licenses'],
    projects: ['projects', 'portfolio'],
    achievements: ['achievements', 'awards'],
    languages: ['languages', 'language'],
    interests: ['interests', 'hobbies'],
  };

  lines.forEach(line => {
    const lowerLine = line.toLowerCase().trim();

    Object.entries(sectionKeywords).forEach(([section, keywords]) => {
      if (keywords.some(kw => lowerLine.includes(kw))) {
        currentSection = section;
      }
    });

    if (currentSection && line.trim()) {
      if (Array.isArray(sections[currentSection])) {
        sections[currentSection].push(line.trim());
      } else if (typeof sections[currentSection] === 'string') {
        sections[currentSection] += ` ${line.trim()}`;
      }
    }
  });

  return sections;
};

/**
 * Extract email from text
 */
export const extractEmail = (text) => {
  const emailRegex = /[^\s@]+@[^\s@]+\.[^\s@]+/g;
  const matches = text.match(emailRegex);
  return matches ? matches[0] : null;
};

/**
 * Extract phone number from text
 */
export const extractPhone = (text) => {
  const phoneRegex = /(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/;
  const match = text.match(phoneRegex);
  return match ? match[0] : null;
};

/**
 * Extract LinkedIn URL from text
 */
export const extractLinkedIn = (text) => {
  const linkedInRegex = /(https?:\/\/)?(www\.)?linkedin\.com\/in\/[a-zA-Z0-9-]+/i;
  const match = text.match(linkedInRegex);
  return match ? match[0] : null;
};

export default {
  extractTextFromPDF,
  extractTextFromDOCX,
  parseResumeText,
  extractEmail,
  extractPhone,
  extractLinkedIn,
};
