import { fileURLToPath } from 'url';
import sequelize from '../config/database.js';
import User from '../models/User.js';
import Resume from '../models/Resume.js';
import AtsScore from '../models/AtsScore.js';
import Template from '../models/Template.js';

export const runMigrations = async () => {
  try {
    console.log('Starting database migrations...');

    // Sync models with database
    await sequelize.sync({ alter: process.env.NODE_ENV === 'development' });

    console.log('✅ All models synced successfully');

    // Seed templates if not exists
    const templateCount = await Template.count();
    if (templateCount === 0) {
      await seedTemplates();
    }

    console.log('✅ Migrations completed');
  } catch (error) {
    console.error('❌ Migration error:', error);
    throw error;
  }
};

const seedTemplates = async () => {
  const templates = [
    {
      name: 'Modern',
      slug: 'modern',
      description: 'Clean and contemporary design',
      category: 'modern',
      colors: {
        primary: '#2563eb',
        secondary: '#64748b',
        accent: '#0066cc',
        background: '#ffffff',
      },
    },
    {
      name: 'Classic',
      slug: 'classic',
      description: 'Traditional professional layout',
      category: 'classic',
      colors: {
        primary: '#1f2937',
        secondary: '#6b7280',
        accent: '#374151',
        background: '#ffffff',
      },
    },
    {
      name: 'Minimal',
      slug: 'minimal',
      description: 'Minimalist and elegant design',
      category: 'minimal',
      colors: {
        primary: '#000000',
        secondary: '#808080',
        accent: '#333333',
        background: '#ffffff',
      },
    },
    {
      name: 'Creative',
      slug: 'creative',
      description: 'Creative and colorful design',
      category: 'creative',
      colors: {
        primary: '#7c3aed',
        secondary: '#ec4899',
        accent: '#06b6d4',
        background: '#fafafa',
      },
    },
    {
      name: 'Executive',
      slug: 'executive',
      description: 'Professional executive style',
      category: 'executive',
      colors: {
        primary: '#1e40af',
        secondary: '#4b5563',
        accent: '#2563eb',
        background: '#ffffff',
      },
    },
    {
      name: 'Technical',
      slug: 'technical',
      description: 'Developer and technical focus',
      category: 'technical',
      colors: {
        primary: '#059669',
        secondary: '#10b981',
        accent: '#047857',
        background: '#f9fafb',
      },
    },
  ];

  await Template.bulkCreate(templates);
  console.log('✅ Templates seeded successfully');
};

export default runMigrations;

const __filename = fileURLToPath(import.meta.url);

if (process.argv[1] === __filename) {
  runMigrations()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}
