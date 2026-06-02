import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';

class PDFGenerator {
  generateResumePDF(resume, outputPath) {
    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument({
          margin: 50,
          size: 'A4',
        });

        const stream = fs.createWriteStream(outputPath);
        doc.pipe(stream);

        // Header - Personal Information
        const personalInfo = resume.content.personalInfo;
        doc.fontSize(20).font('Helvetica-Bold').text(
          `${personalInfo.firstName || ''} ${personalInfo.lastName || ''}`,
          { align: 'center' }
        );

        if (personalInfo.email) {
          doc.fontSize(10).text(personalInfo.email, { align: 'center' });
        }
        if (personalInfo.phone) {
          doc.fontSize(10).text(personalInfo.phone, { align: 'center' });
        }
        if (personalInfo.location) {
          doc.fontSize(10).text(personalInfo.location, { align: 'center' });
        }

        doc.moveTo(50, doc.y + 10).lineTo(550, doc.y + 10).stroke();
        doc.moveDown(0.5);

        // Professional Summary
        if (resume.content.professionalSummary) {
          doc.fontSize(12).font('Helvetica-Bold').text('PROFESSIONAL SUMMARY');
          doc.fontSize(10).font('Helvetica').text(resume.content.professionalSummary);
          doc.moveDown(0.5);
        }

        // Work Experience
        if (resume.content.workExperience && resume.content.workExperience.length > 0) {
          doc.fontSize(12).font('Helvetica-Bold').text('WORK EXPERIENCE');
          resume.content.workExperience.forEach(job => {
            doc.fontSize(10).font('Helvetica-Bold').text(job.title || '');
            doc.fontSize(9).text(`${job.company || ''} | ${job.startDate || ''} - ${job.endDate || ''}`, {
              oblique: true,
            });
            if (job.description) {
              doc.fontSize(10).text(job.description);
            }
            doc.moveDown(0.3);
          });
          doc.moveDown(0.5);
        }

        // Education
        if (resume.content.education && resume.content.education.length > 0) {
          doc.fontSize(12).font('Helvetica-Bold').text('EDUCATION');
          resume.content.education.forEach(edu => {
            doc.fontSize(10).font('Helvetica-Bold').text(edu.degree || '');
            doc.fontSize(9).text(`${edu.school || ''} | ${edu.graduationDate || ''}`, {
              oblique: true,
            });
            doc.moveDown(0.3);
          });
          doc.moveDown(0.5);
        }

        // Skills
        if (resume.content.skills && resume.content.skills.length > 0) {
          doc.fontSize(12).font('Helvetica-Bold').text('SKILLS');
          const skillsText = resume.content.skills.join(', ');
          doc.fontSize(10).text(skillsText);
          doc.moveDown(0.5);
        }

        // Certifications
        if (resume.content.certifications && resume.content.certifications.length > 0) {
          doc.fontSize(12).font('Helvetica-Bold').text('CERTIFICATIONS');
          resume.content.certifications.forEach(cert => {
            doc.fontSize(10).text(`• ${cert.name || ''} (${cert.issuer || ''})`);
          });
          doc.moveDown(0.5);
        }

        // Projects
        if (resume.content.projects && resume.content.projects.length > 0) {
          doc.fontSize(12).font('Helvetica-Bold').text('PROJECTS');
          resume.content.projects.forEach(project => {
            doc.fontSize(10).font('Helvetica-Bold').text(project.name || '');
            if (project.description) {
              doc.fontSize(9).text(project.description);
            }
            doc.moveDown(0.3);
          });
        }

        doc.end();

        stream.on('finish', () => {
          resolve(outputPath);
        });
      } catch (error) {
        reject(error);
      }
    });
  }

  generateATSReportPDF(atsData, outputPath) {
    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument({
          margin: 50,
          size: 'A4',
        });

        const stream = fs.createWriteStream(outputPath);
        doc.pipe(stream);

        // Title
        doc.fontSize(18).font('Helvetica-Bold').text('ATS Score Report', { align: 'center' });
        doc.moveDown(1);

        // Overall Score
        doc.fontSize(14).font('Helvetica-Bold').text('Overall ATS Score');
        const scoreColor = atsData.overallScore >= 75 ? '#22c55e' : '#ef4444';
        doc.fillColor(scoreColor);
        doc.fontSize(24).font('Helvetica-Bold').text(`${atsData.overallScore}/100`);
        doc.fillColor('#000000');
        doc.moveDown(0.5);

        // Category
        doc.fontSize(12).text(`Category: ${atsData.category.toUpperCase()}`);
        doc.moveDown(1);

        // Detailed Scores
        doc.fontSize(12).font('Helvetica-Bold').text('Score Breakdown');
        Object.entries(atsData.scores).forEach(([key, value]) => {
          doc.fontSize(10).text(`${key}: ${value}/100`);
        });
        doc.moveDown(1);

        // Suggestions
        if (atsData.suggestions && atsData.suggestions.length > 0) {
          doc.fontSize(12).font('Helvetica-Bold').text('Improvement Suggestions');
          atsData.suggestions.slice(0, 10).forEach(suggestion => {
            doc.fontSize(10).text(`• ${suggestion.message}`);
          });
        }

        doc.end();

        stream.on('finish', () => {
          resolve(outputPath);
        });
      } catch (error) {
        reject(error);
      }
    });
  }
}

export default new PDFGenerator();
