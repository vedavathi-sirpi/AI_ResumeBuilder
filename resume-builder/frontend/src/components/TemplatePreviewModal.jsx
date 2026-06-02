import React, { useState } from 'react';

export default function TemplatePreviewModal({ open, onClose, template, sample }) {
  const [zoom, setZoom] = useState(1);
  if (!open || !template) return null;

  const handleZoom = (dir) => {
    setZoom((z) => Math.min(2.5, Math.max(0.5, z + dir * 0.25)));
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-window max-w-5xl">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-xl font-semibold">{template.name} — Full Preview</h3>
            <p className="text-sm text-gray-500">{template.description}</p>
          </div>
          <div className="flex items-center gap-2">
            <button className="btn-ghost" onClick={() => handleZoom(-1)}>-</button>
            <div className="text-sm">{Math.round(zoom * 100)}%</div>
            <button className="btn-ghost" onClick={() => handleZoom(1)}>+</button>
            <button className="btn-secondary ml-4" onClick={onClose}>Close</button>
          </div>
        </div>

        <div className="overflow-auto preview-modal-area">
          <div
            className={`paper tpl-${template.slug} rounded-md modal-paper`}
            style={{ transform: `scale(${zoom})` }}
          >
            <header className="mb-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="header-name">{`${sample.personalInfo.firstName} ${sample.personalInfo.lastName}`}</div>
                  <div className="text-sm text-gray-600">{sample.jobTitle}</div>
                </div>
                <div className="text-right text-sm text-gray-600">
                  <div>{sample.personalInfo.email}</div>
                  <div>{sample.personalInfo.phone}</div>
                  <div>{sample.personalInfo.location}</div>
                </div>
              </div>
              <hr className="my-3 border-t" />
            </header>

            <section className="mb-4">
              <div className="section-title">Professional Summary</div>
              <div className="mt-2 text-sm text-gray-700">{sample.summary}</div>
            </section>

            <section className="mb-4">
              <div className="section-title">Work Experience</div>
              {sample.workExperience.map((we, i) => (
                <div key={i} className="mt-2">
                  <div className="text-sm font-semibold">{we.title} — {we.company}</div>
                  <div className="text-xs text-gray-600">{we.startDate} - {we.endDate}</div>
                  <div className="mt-1 text-sm text-gray-700">{we.description}</div>
                </div>
              ))}
            </section>

            <section className="mb-4">
              <div className="section-title">Education</div>
              {sample.education.map((ed, i) => (
                <div key={i} className="mt-2 text-sm text-gray-700">
                  <div className="font-semibold">{ed.degree} — {ed.institution}</div>
                  <div className="text-xs text-gray-600">{ed.year}</div>
                </div>
              ))}
            </section>

            <section className="mb-4">
              <div className="section-title">Skills</div>
              <div className="mt-2 flex flex-wrap gap-2">
                {sample.skills.map((s) => (
                  <span key={s} className="badge-secondary">{s}</span>
                ))}
              </div>
            </section>

            <section className="mb-4">
              <div className="section-title">Projects</div>
              {sample.projects.map((p, i) => (
                <div key={i} className="mt-2 text-sm text-gray-700">
                  <div className="font-semibold">{p.name}</div>
                  <div className="text-xs text-gray-600">{p.tech.join(', ')}</div>
                  <div className="mt-1">{p.summary}</div>
                </div>
              ))}
            </section>

            <section className="mb-4">
              <div className="section-title">Certifications</div>
              <div className="mt-2 text-sm text-gray-700">{sample.certifications.join(', ')}</div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
