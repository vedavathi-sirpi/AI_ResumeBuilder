import Resume from '../models/Resume.js';
import AtsScore from '../models/AtsScore.js';
import atsCalculator from '../utils/atsCalculator.js';
import resumeParser from '../utils/resumeParser.js';
import pdfGenerator from '../utils/pdfGenerator.js';
import { ApiError } from '../middleware/errorHandler.js';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs';
import path from 'path';

export const analyzeResume = async (req, res, next) => {
  try {
    const { resumeId, jobDescription } = req.body;
    const userId = req.user.userId;

    const resume = await Resume.findByPk(resumeId);

    if (!resume || resume.userId !== userId) {
      throw new ApiError('Resume not found', 404);
    }

    // Calculate ATS score
    const scoreData = atsCalculator.calculateScore(resume, jobDescription);
    const suggestions = atsCalculator.generateSuggestions(resume, jobDescription);

    // Save ATS score to database
    const atsScore = await AtsScore.create({
      resumeId,
      overallScore: scoreData.overallScore,
      scores: scoreData.scores,
      suggestions,
      category: scoreData.category,
      jobDescription,
      matchPercentage: jobDescription ? scoreData.scores.keywordMatch : 0,
    });

    // Update resume ATS score
    await resume.update({ atsScore: scoreData.overallScore });

    res.json({
      atsScore: atsScore,
      scoreData,
      suggestions,
    });
  } catch (error) {
    next(error);
  }
};

export const uploadAndAnalyze = async (req, res, next) => {
  try {
    if (!req.file) {
      throw new ApiError('No file uploaded', 400);
    }

    const userId = req.user.userId;
    const filepath = req.file.path;
    const ext = path.extname(filepath).toLowerCase();

    // Extract text from file
    let resumeText;
    if (ext === '.pdf') {
      resumeText = await resumeParser.extractTextFromPDF(filepath);
    } else if (ext === '.docx') {
      resumeText = await resumeParser.extractTextFromDOCX(filepath);
    } else {
      throw new ApiError('Unsupported file format', 400);
    }

    // Parse resume
    const parsedContent = resumeParser.parseResumeText(resumeText);

    // Extract contact info
    const email = resumeParser.extractEmail(resumeText);
    const phone = resumeParser.extractPhone(resumeText);
    const linkedIn = resumeParser.extractLinkedIn(resumeText);

    // Create resume record
    const resume = await Resume.create({
      userId,
      title: `Uploaded Resume - ${new Date().toLocaleDateString()}`,
      template: 'modern',
      content: {
        ...parsedContent,
        personalInfo: {
          email,
          phone,
          linkedIn,
        },
      },
    });

    // Calculate ATS score
    const jobDescription = req.body.jobDescription || null;
    const scoreData = atsCalculator.calculateScore(resume, jobDescription);
    const suggestions = atsCalculator.generateSuggestions(resume, jobDescription);

    const atsScore = await AtsScore.create({
      resumeId: resume.id,
      overallScore: scoreData.overallScore,
      scores: scoreData.scores,
      suggestions,
      category: scoreData.category,
      jobDescription,
    });

    // Update resume ATS score
    await resume.update({ atsScore: scoreData.overallScore });

    // Clean up uploaded file
    fs.unlink(filepath, () => {});

    res.json({
      message: 'Resume uploaded and analyzed successfully',
      resume,
      atsScore,
      suggestions,
    });
  } catch (error) {
    next(error);
  }
};

export const getATSScores = async (req, res, next) => {
  try {
    const { resumeId } = req.params;
    const userId = req.user.userId;

    const resume = await Resume.findByPk(resumeId);

    if (!resume || resume.userId !== userId) {
      throw new ApiError('Resume not found', 404);
    }

    const scores = await AtsScore.findAll({
      where: { resumeId },
      order: [['createdAt', 'DESC']],
    });

    res.json(scores);
  } catch (error) {
    next(error);
  }
};

export const getATSScore = async (req, res, next) => {
  try {
    const { scoreId } = req.params;
    const userId = req.user.userId;

    const atsScore = await AtsScore.findByPk(scoreId, {
      include: [{
        model: Resume,
        where: { userId },
      }],
    });

    if (!atsScore) {
      throw new ApiError('ATS Score not found', 404);
    }

    res.json(atsScore);
  } catch (error) {
    next(error);
  }
};

export const downloadATSReport = async (req, res, next) => {
  try {
    const { scoreId } = req.params;
    const userId = req.user.userId;

    const atsScore = await AtsScore.findByPk(scoreId, {
      include: [{
        model: Resume,
        where: { userId },
      }],
    });

    if (!atsScore) {
      throw new ApiError('ATS Score not found', 404);
    }

    // Generate PDF report
    const filename = `ats-report-${uuidv4()}.pdf`;
    const filepath = path.join('uploads', filename);

    await pdfGenerator.generateATSReportPDF(atsScore, filepath);

    res.download(filepath, 'ATS-Report.pdf', (err) => {
      if (err) console.error(err);
      // Clean up file after download
      fs.unlink(filepath, () => {});
    });
  } catch (error) {
    next(error);
  }
};

export const compareWithJobDescription = async (req, res, next) => {
  try {
    const { resumeId } = req.params;
    const { jobDescription } = req.body;
    const userId = req.user.userId;

    if (!jobDescription) {
      throw new ApiError('Job description required', 400);
    }

    const resume = await Resume.findByPk(resumeId);

    if (!resume || resume.userId !== userId) {
      throw new ApiError('Resume not found', 404);
    }

    // Calculate match
    const scoreData = atsCalculator.calculateScore(resume, jobDescription);
    const suggestions = atsCalculator.generateSuggestions(resume, jobDescription);

    // Extract missing keywords and skills
    const jobKeywords = jobDescription.match(/\b\w{4,}\b/g) || [];
    const resumeText = JSON.stringify(resume.content).toLowerCase();
    const missingKeywords = [...new Set(jobKeywords)].filter(
      kw => !resumeText.includes(kw.toLowerCase())
    );

    res.json({
      matchPercentage: scoreData.scores.keywordMatch,
      missingKeywords: missingKeywords.slice(0, 20),
      suggestions,
      scoreData,
    });
  } catch (error) {
    next(error);
  }
};

export default {
  analyzeResume,
  uploadAndAnalyze,
  getATSScores,
  getATSScore,
  downloadATSReport,
  compareWithJobDescription,
};
