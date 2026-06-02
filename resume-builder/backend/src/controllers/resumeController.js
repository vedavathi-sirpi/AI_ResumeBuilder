import Resume from '../models/Resume.js';
import AtsScore from '../models/AtsScore.js';
import atsCalculator from '../utils/atsCalculator.js';
import pdfGenerator from '../utils/pdfGenerator.js';
import { ApiError } from '../middleware/errorHandler.js';
import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

export const createResume = async (req, res, next) => {
  try {
    const { title, template, content } = req.body;
    const userId = req.user.userId;

    const resume = await Resume.create({
      userId,
      title: title || 'itled Resume',
      template: template || 'modern',
      content: content || {},
    });

    res.status(201).json({
      message: 'Resume created successfully',
      resume,
    });
  } catch (error) {
    next(error);
  }
};

export const getResumes = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { page = 1, limit = 10 } = req.query;

    const offset = (page - 1) * limit;

    const resumes = await Resume.findAndCountAll({
      where: { userId },
      limit: parseInt(limit),
      offset,
      order: [['updatedAt', 'DESC']],
    });

    res.json({
      resumes: resumes.rows,
      total: resumes.count,
      pages: Math.ceil(resumes.count / limit),
      currentPage: page,
    });
  } catch (error) {
    next(error);
  }
};

export const getResumeById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    const resume = await Resume.findByPk(id);

    if (!resume || resume.userId !== userId) {
      throw new ApiError('Resume not found', 404);
    }

    res.json(resume);
  } catch (error) {
    next(error);
  }
};

export const updateResume = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, template, content } = req.body;
    const userId = req.user.userId;

    const resume = await Resume.findByPk(id);

    if (!resume || resume.userId !== userId) {
      throw new ApiError('Resume not found', 404);
    }

    await resume.update({
      title: title || resume.title,
      template: template || resume.template,
      content: content || resume.content,
      lastModified: new Date(),
    });

    res.json({
      message: 'Resume updated successfully',
      resume,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteResume = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    const resume = await Resume.findByPk(id);

    if (!resume || resume.userId !== userId) {
      throw new ApiError('Resume not found', 404);
    }

    await resume.destroy();

    res.json({ message: 'Resume deleted successfully' });
  } catch (error) {
    next(error);
  }
};

export const downloadResume = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    const resume = await Resume.findByPk(id);

    if (!resume || resume.userId !== userId) {
      throw new ApiError('Resume not found', 404);
    }

    // Generate PDF
    const filename = `${resume.title.replace(/\s+/g, '-')}-${uuidv4()}.pdf`;
    const filepath = path.join('uploads', filename);

    await pdfGenerator.generateResumePDF(resume, filepath);

    // Update download count
    await resume.increment('downloadCount');

    res.download(filepath, `${resume.title}.pdf`, (err) => {
      if (err) console.error(err);
      // Clean up file after download
      fs.unlink(filepath, () => {});
    });
  } catch (error) {
    next(error);
  }
};

export const duplicateResume = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    const original = await Resume.findByPk(id);

    if (!original || original.userId !== userId) {
      throw new ApiError('Resume not found', 404);
    }

    const duplicate = await Resume.create({
      userId,
      title: `${original.title} (Copy)`,
      template: original.template,
      content: JSON.parse(JSON.stringify(original.content)),
    });

    res.status(201).json({
      message: 'Resume duplicated successfully',
      resume: duplicate,
    });
  } catch (error) {
    next(error);
  }
};

export default {
  createResume,
  getResumes,
  getResumeById,
  updateResume,
  deleteResume,
  downloadResume,
  duplicateResume,
};
