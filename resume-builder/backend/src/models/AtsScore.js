import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';
import Resume from './Resume.js';

const AtsScore = sequelize.define('AtsScore', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  resumeId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: Resume,
      key: 'id',
    },
  },
  overallScore: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 0,
      max: 100,
    },
  },
  scores: {
    type: DataTypes.JSON,
    defaultValue: {
      formatting: 0,
      keywordMatch: 0,
      skillsCoverage: 0,
      experienceRelevance: 0,
      educationCompleteness: 0,
      sectionStructure: 0,
      readability: 0,
    },
  },
  suggestions: {
    type: DataTypes.JSON,
    defaultValue: [],
  },
  category: {
    type: DataTypes.ENUM('excellent', 'good', 'average', 'needsImprovement'),
  },
  jobDescription: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  matchPercentage: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  missingKeywords: {
    type: DataTypes.JSON,
    defaultValue: [],
  },
  missingSkills: {
    type: DataTypes.JSON,
    defaultValue: [],
  },
  createdAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
}, {
  tableName: 'ats_scores',
  timestamps: false,
});

AtsScore.belongsTo(Resume, { foreignKey: 'resumeId', onDelete: 'CASCADE' });
Resume.hasMany(AtsScore, { foreignKey: 'resumeId' });

export default AtsScore;
