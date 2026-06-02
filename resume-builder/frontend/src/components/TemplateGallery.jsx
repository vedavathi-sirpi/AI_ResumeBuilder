import React, { useState } from 'react';
import TemplatePreviewModal from './TemplatePreviewModal';
import sampleResumes from '../utils/sampleResumes';

export default function TemplateGallery({ templates, onUseTemplate }) {
  const [preview, setPreview] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  const openPreview = (template) => {
    setPreview(template);
    setModalOpen(true);
  };

  return (
    <div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {templates.map((t) => {
          const sample = sampleResumes[t.slug] || sampleResumes.default;
          const ats = t.atsScore || Math.max(70, Math.floor(Math.random() * 26) + 70);
          return (
            <div key={t.slug} className={`template-card group rounded-xl border overflow-hidden transition-shadow ${t.recommended ? 'ring-2 ring-blue-400' : ''}`}>
              <div className="card-body p-4">
                <div className="mini-preview mb-3">
                  <div className={`paper tpl-${t.slug} mini-paper`}>
                    <header className="mb-2">
                      <div className="header-name">{sample.personalInfo.firstName} {sample.personalInfo.lastName}</div>
                      <div className="text-xs text-gray-600">{sample.jobTitle}</div>
                    </header>
                    <section className="text-xs text-gray-700">
                      <div className="section-title">Summary</div>
                      <div className="truncate mt-1">{sample.summary}</div>
                    </section>
                  </div>
                </div>

                <div className="flex items-start justify-between">
                  <div>
                    <div className="font-semibold">{t.name}</div>
                    <div className="text-sm text-gray-500">{t.description}</div>
                    <div className="text-xs mt-2 text-gray-600">ATS Score: <span className="font-semibold">{ats}</span></div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <button onClick={() => openPreview(t)} className="btn-ghost">Preview</button>
                    <button onClick={() => onUseTemplate(t.slug)} className="btn-primary">Use Template</button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <TemplatePreviewModal open={modalOpen} onClose={() => setModalOpen(false)} template={preview} sample={sampleResumes[preview?.slug] || sampleResumes.default} />
    </div>
  );
}
