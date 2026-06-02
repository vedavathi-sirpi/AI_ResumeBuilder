import Resume from '../models/Resume.js';
import AtsScore from '../models/AtsScore.js';
import Template from '../models/Template.js';
import { ApiError } from '../middleware/errorHandler.js';
import { Op, fn, col } from 'sequelize';

export const getDashboardStats = async (req, res, next) => {
  try {
    const userId = req.user.userId;

    // Get resumes
    const totalResumes = await Resume.count({ where: { userId } });
    const recentResumes = await Resume.findAll({
      where: { userId },
      order: [['updatedAt', 'DESC']],
      limit: 5,
    });

    // Get ATS scores
    const atsScores = await AtsScore.findAll({
      include: [{
        model: Resume,
        where: { userId },
        attributes: ['id', 'title'],
      }],
      order: [['createdAt', 'DESC']],
      limit: 10,
    });

    // Calculate average ATS score
    const avgAtsScore = await AtsScore.findOne({
      attributes: [[fn('AVG', col('overallScore')), 'averageScore']],
      include: [{
        model: Resume,
        where: { userId },
        attributes: [],
      }],
      raw: true,
    });

    // Get ATS score distribution
    const scoreDistribution = await AtsScore.findAll({
      attributes: [
        'category',
        [fn('COUNT', col('AtsScore.id')), 'count'],
      ],
      include: [{
        model: Resume,
        where: { userId },
        attributes: [],
      }],
      group: ['category'],
      raw: true,
    });

    // Get download count
    const totalDownloads = await Resume.sum('downloadCount', {
      where: { userId },
    });

    res.json({
      stats: {
        totalResumes,
        averageAtsScore: Math.round(avgAtsScore?.averageScore || 0),
        totalDownloads: totalDownloads || 0,
      },
      recentResumes,
      atsScores: atsScores.slice(0, 5),
      scoreDistribution: scoreDistribution.reduce((acc, item) => {
        acc[item.category] = item.count;
        return acc;
      }, {}),
    });
  } catch (error) {
    next(error);
  }
};

export const getResumeHistory = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { page = 1, limit = 20 } = req.query;

    const offset = (page - 1) * limit;

    const resumes = await Resume.findAndCountAll({
      where: { userId },
      order: [['updatedAt', 'DESC']],
      limit: parseInt(limit),
      offset,
      attributes: ['id', 'title', 'template', 'atsScore', 'downloadCount', 'updatedAt', 'createdAt'],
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

export const getAtsReports = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { page = 1, limit = 20 } = req.query;

    const offset = (page - 1) * limit;

    const reports = await AtsScore.findAndCountAll({
      include: [{
        model: Resume,
        where: { userId },
        attributes: ['id', 'title'],
      }],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset,
    });

    res.json({
      reports: reports.rows,
      total: reports.count,
      pages: Math.ceil(reports.count / limit),
      currentPage: page,
    });
  } catch (error) {
    next(error);
  }
};

export const getAnalytics = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { period = 'month' } = req.query;

    let dateFrom;
    const dateTo = new Date();

    if (period === 'week') {
      dateFrom = new Date(dateTo.getTime() - 7 * 24 * 60 * 60 * 1000);
    } else if (period === 'month') {
      dateFrom = new Date(dateTo.getFullYear(), dateTo.getMonth(), 1);
    } else if (period === 'quarter') {
      dateFrom = new Date(dateTo.getFullYear(), Math.floor(dateTo.getMonth() / 3) * 3, 1);
    } else {
      dateFrom = new Date(dateTo.getFullYear() - 1, 0, 1);
    }

    // Get daily ATS scores
    const dailyScores = await AtsScore.findAll({
      attributes: [
        [fn('DATE', col('AtsScore.createdAt')), 'date'],
        [fn('AVG', col('overallScore')), 'averageScore'],
        [fn('COUNT', col('AtsScore.id')), 'count'],
      ],
      where: {
        createdAt: { [Op.gte]: dateFrom },
      },
      include: [{
        model: Resume,
        where: { userId },
        attributes: [],
      }],
      group: [fn('DATE', col('AtsScore.createdAt'))],
      order: [[fn('DATE', col('AtsScore.createdAt')), 'ASC']],
      raw: true,
    });

    // Get skill trends
    const resumes = await Resume.findAll({
      where: {
        userId,
        updatedAt: { [Op.gte]: dateFrom },
      },
      attributes: ['id', 'content'],
    });

    const skillsTrend = {};
    resumes.forEach(resume => {
      if (resume.content.skills) {
        resume.content.skills.forEach(skill => {
          skillsTrend[skill] = (skillsTrend[skill] || 0) + 1;
        });
      }
    });

    res.json({
      dailyScores,
      skillsTrend: Object.entries(skillsTrend)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 10)
        .reduce((obj, [key, val]) => {
          obj[key] = val;
          return obj;
        }, {}),
      period,
    });
  } catch (error) {
    next(error);
  }
};

export const getSavedTemplates = async (req, res, next) => {
  try {
    const templates = await Template.findAll({
      attributes: ['id', 'name', 'slug', 'description', 'category', 'thumbnail', 'colors', 'premium'],
      order: [['popularity', 'DESC'], ['name', 'ASC']],
      raw: true,
    });

    res.json(templates);
  } catch (error) {
    next(error);
  }
};

export default {
  getDashboardStats,
  getResumeHistory,
  getAtsReports,
  getAnalytics,
  getSavedTemplates,
};
