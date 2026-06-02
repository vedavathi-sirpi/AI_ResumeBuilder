import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';
import User from './User.js';

const Resume = sequelize.define('Resume', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: User,
      key: 'id',
    },
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'Untitled Resume',
  },
  template: {
    type: DataTypes.ENUM(
      'modern',
      'classic',
      'minimal',
      'creative',
      'executive',
      'technical',
      'corporate',
      'tech'
    ),
    defaultValue: 'modern',
  },
  content: {
    type: DataTypes.JSON,
    defaultValue: {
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
    },
  },
  atsScore: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  lastModified: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  isPublished: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  downloadCount: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  createdAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  updatedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
}, {
  tableName: 'resumes',
  timestamps: true,
});

Resume.belongsTo(User, { foreignKey: 'userId', onDelete: 'CASCADE' });
User.hasMany(Resume, { foreignKey: 'userId' });

export default Resume;
