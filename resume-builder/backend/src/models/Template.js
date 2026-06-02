import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Template = sequelize.define('Template', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  slug: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  description: {
    type: DataTypes.TEXT,
  },
  category: {
    type: DataTypes.ENUM(
      'modern',
      'classic',
      'minimal',
      'creative',
      'executive',
      'technical'
    ),
    allowNull: false,
  },
  thumbnail: {
    type: DataTypes.STRING,
  },
  structure: {
    type: DataTypes.JSON,
    defaultValue: {},
  },
  colors: {
    type: DataTypes.JSON,
    defaultValue: {
      primary: '#000000',
      secondary: '#666666',
      accent: '#0066cc',
      background: '#ffffff',
    },
  },
  premium: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  popularity: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
}, {
  tableName: 'templates',
  timestamps: false,
});

export default Template;
