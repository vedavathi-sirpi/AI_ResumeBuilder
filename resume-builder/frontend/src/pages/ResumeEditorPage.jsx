import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAIStore, useResumeStore } from '../store/store';
import TemplateGallery from '../components/TemplateGallery';

const experienceLevels = [
  { value: 'junior', label: 'Junior' },
  { value: 'mid', label: 'Mid' },
  { value: 'senior', label: 'Senior' },
  { value: 'executive', label: 'Executive' },
];

const sectionTemplates = [
  { type: 'certifications', label: 'Certifications', category: 'Professional' },
  { type: 'projects', label: 'Projects', category: 'Professional' },
  { type: 'publications', label: 'Publications', category: 'Professional' },
  { type: 'patents', label: 'Patents', category: 'Professional' },
  { type: 'research', label: 'Research Papers', category: 'Professional' },
  { type: 'conferences', label: 'Conferences', category: 'Professional' },
  { type: 'internships', label: 'Internships', category: 'Professional' },
  { type: 'training', label: 'Training Programs', category: 'Professional' },
  { type: 'workshops', label: 'Workshops', category: 'Professional' },
  { type: 'skills', label: 'Technical Skills', category: 'Skills & Interests' },
  { type: 'softSkills', label: 'Soft Skills', category: 'Skills & Interests' },
  { type: 'languages', label: 'Languages', category: 'Skills & Interests' },
  { type: 'interests', label: 'Interests', category: 'Skills & Interests' },
  { type: 'hobbies', label: 'Hobbies', category: 'Skills & Interests' },
  { type: 'volunteer', label: 'Volunteer Experience', category: 'Skills & Interests' },
  { type: 'awards', label: 'Awards & Achievements', category: 'Achievements' },
  { type: 'scholarships', label: 'Scholarships', category: 'Achievements' },
  { type: 'competitions', label: 'Competitions', category: 'Achievements' },
  { type: 'leadership', label: 'Leadership Experience', category: 'Achievements' },
  { type: 'extracurricular', label: 'Extracurricular Activities', category: 'Achievements' },
  { type: 'links', label: 'LinkedIn / GitHub / Portfolio', category: 'Social & Professional Links' },
];

const getDefaultSection = (type) => {
  const base = { id: `${type}-${Date.now()}`, type, label: sectionTemplates.find((item) => item.type === type)?.label || type, collapsed: false, content: [] };
  switch (type) {
    case 'education':
      return { ...base, content: [{ institution: '', degree: '', fieldOfStudy: '', startDate: '', endDate: '', location: '', description: '' }] };
    case 'workExperience':
      return { ...base, content: [{ title: '', company: '', startDate: '', endDate: '', location: '', description: '' }] };
    case 'projects':
      return { ...base, content: [{ name: '', tech: '', summary: '' }] };
    case 'certifications':
    case 'publications':
    case 'patents':
    case 'research':
    case 'conferences':
    case 'internships':
    case 'training':
    case 'workshops':
    case 'awards':
    case 'scholarships':
    case 'competitions':
    case 'leadership':
    case 'extracurricular':
      return { ...base, content: [{ title: '', subtitle: '', date: '', description: '' }] };
    case 'skills':
      return { ...base, content: [{ name: '', level: '' }] };
    case 'softSkills':
      return { ...base, content: [{ name: '' }] };
    case 'languages':
      return { ...base, content: [{ name: '', proficiency: '' }] };
    case 'interests':
    case 'hobbies':
      return { ...base, content: [{ name: '' }] };
    case 'volunteer':
      return { ...base, content: [{ role: '', organization: '', date: '', description: '' }] };
    case 'links':
      return { ...base, content: [{ label: 'LinkedIn', url: '' }, { label: 'GitHub', url: '' }] };
    default:
      return { ...base, content: [{ title: '', description: '' }] };
  }
};

export default function ResumeEditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isNew = id === 'new';
  const {
    templates,
    getTemplates,
    createResume,
    getResumeById,
    updateResume,
  } = useResumeStore();
  const { downloadResume } = useResumeStore();
  const { generateSummary, suggestSkills, enhanceBulletPoint } = useAIStore();

  const [form, setForm] = useState({
    title: '',
    template: 'modern',
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    location: '',
    jobTitle: '',
    experienceLevel: 'mid',
    company: '',
    responsibilities: '',
    skills: '',
    summary: '',
    bulletPoint: '',
    education: [],
    projects: [],
    sections: [],
    links: [],
  });
  const [aiResults, setAiResults] = useState({ summary: '', skills: [], enhancedBullet: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [panelWidth, setPanelWidth] = useState(() => Number(localStorage.getItem('resume-editor-panel-width')) || 42);
  const [isDragging, setIsDragging] = useState(false);
  const [zoom, setZoom] = useState(100);
  const [fitMode, setFitMode] = useState('100%');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageCount, setPageCount] = useState(1);
  const [showSectionDropdown, setShowSectionDropdown] = useState(false);
  const [sectionQuery, setSectionQuery] = useState('');
  const [customization, setCustomization] = useState({ fontSize: 14, margin: 36, headingSize: 14, sectionSpacing: 26 });
  const [autoSaveStatus, setAutoSaveStatus] = useState('Saved');

  const previewContainerRef = useRef(null);
  const previewPaperRef = useRef(null);
  const dragRef = useRef(null);

  const [previewScale, setPreviewScale] = useState(1);
  const viewportRef = useRef(null);

  useEffect(() => {
    if (!viewportRef.current) return;
    const observer = new ResizeObserver((entries) => {
      for (let entry of entries) {
        const width = entry.contentRect.width;
        const availableWidth = width - 32;
        const newScale = Math.min(1, Math.max(0.1, availableWidth / 794));
        setPreviewScale(newScale);
      }
    });
    observer.observe(viewportRef.current);
    return () => observer.disconnect();
  }, []);

  const combinedWorkExperience = useMemo(() => {
    const list = [];
    if (form.jobTitle || form.company || form.responsibilities) {
      list.push({
        title: form.jobTitle || '',
        company: form.company || '',
        description: form.responsibilities || '',
        startDate: '',
        endDate: '',
        location: '',
      });
    }
    const extra = form.sections?.find((s) => s.type === 'workExperience')?.content || [];
    extra.forEach((e) => {
      list.push({
        title: e.title || e.jobTitle || '',
        company: e.company || '',
        description: e.description || '',
        startDate: e.startDate || '',
        endDate: e.endDate || '',
        location: e.location || '',
      });
    });
    return list;
  }, [form.jobTitle, form.company, form.responsibilities, form.sections]);

  const combinedEducation = useMemo(() => {
    const list = [...(form.education || [])];
    const extra = form.sections?.find((s) => s.type === 'education')?.content || [];
    extra.forEach((e) => {
      list.push({
        institution: e.institution || '',
        degree: e.degree || '',
        fieldOfStudy: e.fieldOfStudy || '',
        startDate: e.startDate || '',
        endDate: e.endDate || '',
        location: e.location || '',
        description: e.description || '',
      });
    });
    return list;
  }, [form.education, form.sections]);

  const combinedSkills = useMemo(() => {
    const mainSkills = form.skills
      ? form.skills.split(',').map((s) => s.trim()).filter(Boolean)
      : [];
    const extra = form.sections?.find((s) => s.type === 'skills')?.content || [];
    const extraSkills = extra.map((sk) => sk.name || sk.skill).filter(Boolean);
    return Array.from(new Set([...mainSkills, ...extraSkills]));
  }, [form.skills, form.sections]);

  const combinedProjects = useMemo(() => {
    const list = [...(form.projects || [])];
    const extra = form.sections?.find((s) => s.type === 'projects')?.content || [];
    extra.forEach((p) => {
      list.push({
        name: p.name || '',
        tech: p.tech || '',
        summary: p.summary || '',
      });
    });
    return list;
  }, [form.projects, form.sections]);

  const certifications = useMemo(() => {
    return form.sections?.find((s) => s.type === 'certifications')?.content || [];
  }, [form.sections]);

  const achievements = useMemo(() => {
    return form.sections?.find((s) => s.type === 'awards')?.content || [];
  }, [form.sections]);

  const hobbiesAndInterests = useMemo(() => {
    const extraHobbies = form.sections?.find((s) => s.type === 'hobbies')?.content || [];
    const extraInterests = form.sections?.find((s) => s.type === 'interests')?.content || [];
    return [...extraHobbies, ...extraInterests].map((h) => h.name || h.interest || h.hobby).filter(Boolean);
  }, [form.sections]);

  useEffect(() => {
    getTemplates().catch(() => toast.error('Unable to load templates'));
  }, [getTemplates]);

  useEffect(() => {
    if (!isNew) {
      setLoading(true);
      getResumeById(id)
        .then((resume) => {
          setForm({
            title: resume.title || 'Untitled Resume',
            firstName: resume.content?.personalInfo?.firstName || '',
            lastName: resume.content?.personalInfo?.lastName || '',
            email: resume.content?.personalInfo?.email || '',
            phone: resume.content?.personalInfo?.phone || '',
            location: resume.content?.personalInfo?.location || '',
            template: resume.template || 'modern',
            jobTitle: resume.content?.jobTitle || '',
            experienceLevel: resume.content?.experienceLevel || 'mid',
            company: resume.content?.company || '',
            responsibilities: resume.content?.responsibilities || '',
            skills: (resume.content?.skills || []).join(', '),
            summary: resume.content?.summary || '',
            bulletPoint: '',
            education: resume.content?.education || [],
            projects: resume.content?.projects || [],
            sections: resume.content?.sections || [],
            links: resume.content?.links || [],
          });
        })
        .catch(() => toast.error('Unable to load resume'))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [id, isNew, getResumeById]);

  const selectedTemplate = templates.find((template) => template.slug === form.template) || templates[0];
  const skillList = form.skills.split(',').map((skill) => skill.trim()).filter(Boolean);

  const handleChange = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
  };

  const addEducationEntry = () => {
    setForm((prev) => ({
      ...prev,
      education: [
        ...(prev.education || []),
        { institution: '', degree: '', fieldOfStudy: '', startDate: '', endDate: '', location: '', description: '' },
      ],
    }));
  };

  const updateEducationEntry = (index, field, value) => {
    setForm((prev) => {
      const next = [...(prev.education || [])];
      next[index] = { ...next[index], [field]: value };
      return { ...prev, education: next };
    });
  };

  const removeEducationEntry = (index) => {
    setForm((prev) => {
      const next = [...(prev.education || [])];
      next.splice(index, 1);
      return { ...prev, education: next };
    });
  };

  const addSection = (type = 'certifications') => {
    setForm((prev) => ({
      ...prev,
      sections: [...(prev.sections || []), getDefaultSection(type)],
    }));
  };

  const handleSave = async () => {
    setSaving(true);

    const payload = {
      title: form.title,
      template: form.template,
      content: {
        personalInfo: {
          firstName: form.firstName,
          lastName: form.lastName,
          email: form.email,
          phone: form.phone,
          location: form.location,
        },
        jobTitle: form.jobTitle,
        experienceLevel: form.experienceLevel,
        company: form.company,
        responsibilities: form.responsibilities,
        professionalSummary: form.summary,
        workExperience: combinedWorkExperience.map((exp) => ({
          title: exp.title || '',
          company: exp.company || '',
          description: exp.description || '',
          startDate: exp.startDate || '',
          endDate: exp.endDate || '',
          location: exp.location || '',
        })),
        education: combinedEducation.map((edu) => ({
          institution: edu.institution || '',
          school: edu.institution || '',
          degree: edu.degree || '',
          fieldOfStudy: edu.fieldOfStudy || '',
          startDate: edu.startDate || '',
          endDate: edu.endDate || '',
          graduationDate: edu.endDate || '',
          location: edu.location || '',
          description: edu.description || '',
        })),
        projects: combinedProjects.map((p) => ({
          name: p.name || '',
          description: p.summary || '',
          summary: p.summary || '',
          tech: Array.isArray(p.tech) ? p.tech.join(', ') : p.tech || '',
        })),
        sections: Array.isArray(form.sections) ? form.sections : [],
        links: Array.isArray(form.links) ? form.links : [],
        certifications: certifications.map((cert) => ({
          name: cert.title || '',
          issuer: cert.subtitle || '',
          date: cert.date || '',
          description: cert.description || '',
        })),
        skills: combinedSkills,
      },
    };

    try {
      if (isNew) {
        await createResume(payload.title, payload.template, payload.content);
        toast.success('Resume created successfully');
      } else {
        await updateResume(id, payload);
        toast.success('Resume updated successfully');
      }
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Unable to save resume');
    } finally {
      setSaving(false);
    }
  };

  const [downloading, setDownloading] = useState(false);
  const handleDownload = async () => {
    if (isNew) {
      toast.error('Save the resume before downloading');
      return;
    }
    setDownloading(true);
    try {
      await downloadResume(id);
      toast.success('Download started');
    } catch (err) {
      toast.error('Failed to download resume');
    } finally {
      setDownloading(false);
    }
  };

  const handleGenerateSummary = async () => {
    if (!form.jobTitle) {
      toast.error('Job title is required for AI summary generation');
      return;
    }
    try {
      const summary = await generateSummary(form.jobTitle, form.experienceLevel, skillList);
      setForm((prev) => ({ ...prev, summary }));
      setAiResults((prev) => ({ ...prev, summary }));
    } catch (error) {
      toast.error('Unable to generate summary');
    }
  };

  const handleSuggestSkills = async () => {
    if (!form.jobTitle) {
      toast.error('Job title is required to suggest skills');
      return;
    }
    try {
      const skills = await suggestSkills(form.jobTitle, form.experienceLevel, form.responsibilities, skillList);
      setAiResults((prev) => ({ ...prev, skills }));
    } catch (error) {
      toast.error('Unable to suggest skills');
    }
  };

  const handleEnhanceBullet = async () => {
    if (!form.bulletPoint) {
      toast.error('Enter a bullet point to enhance');
      return;
    }
    try {
      const enhanced = await enhanceBulletPoint(form.bulletPoint);
      setAiResults((prev) => ({ ...prev, enhancedBullet: enhanced }));
    } catch (error) {
      toast.error('Unable to enhance bullet point');
    }
  };

  const renderTemplateBody = () => {
    const fullName = `${form.firstName} ${form.lastName}`.trim() || form.title || 'Your Name';
    const email = form.email || 'your.email@example.com';
    const phone = form.phone || '(555) 000-0000';
    const location = form.location || 'City, State';

    switch (form.template) {
      case 'modern':
        return (
          <div className="flex h-full min-h-[1123px] text-slate-800 bg-white" style={{ fontFamily: '"Inter", sans-serif' }}>
            {/* Left Sidebar */}
            <aside className="w-[240px] bg-slate-900 text-slate-200 p-6 flex flex-col shrink-0 text-left">
              <div className="flex flex-col items-center text-center mb-6">
                <div className="w-16 h-16 rounded-full bg-blue-600 text-white flex items-center justify-center text-2xl font-bold mb-3 shadow-md">
                  {form.firstName && form.lastName ? `${form.firstName[0]}${form.lastName[0]}`.toUpperCase() : 'JD'}
                </div>
                <h3 className="text-white font-bold text-lg tracking-wide">{fullName}</h3>
                <p className="text-xs text-blue-400 font-semibold uppercase tracking-wider mt-1">{form.jobTitle || 'Job Title'}</p>
              </div>

              <div className="mt-4 space-y-4 text-xs">
                <div>
                  <h4 className="text-slate-400 uppercase font-bold tracking-wider mb-1.5 border-b border-slate-800 pb-1">Contact</h4>
                  <div className="space-y-1 break-words">
                    <div className="font-semibold text-slate-300">Email</div>
                    <div>{email}</div>
                    <div className="font-semibold text-slate-300 mt-1">Phone</div>
                    <div>{phone}</div>
                    <div className="font-semibold text-slate-300 mt-1">Location</div>
                    <div>{location}</div>
                  </div>
                </div>

                {combinedSkills.length > 0 && (
                  <div>
                    <h4 className="text-slate-400 uppercase font-bold tracking-wider mb-2 border-b border-slate-800 pb-1">Skills</h4>
                    <div className="flex flex-wrap gap-1.5">
                      {combinedSkills.map((skill) => (
                        <span key={skill} className="bg-slate-800 text-slate-200 px-2 py-0.5 rounded text-[10px] font-medium tracking-wide">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {hobbiesAndInterests.length > 0 && (
                  <div>
                    <h4 className="text-slate-400 uppercase font-bold tracking-wider mb-1.5 border-b border-slate-800 pb-1">Interests</h4>
                    <ul className="list-disc list-inside space-y-0.5 text-slate-300">
                      {hobbiesAndInterests.map((interest, i) => (
                        <li key={i}>{interest}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </aside>

            {/* Right Main Panel */}
            <main className="flex-1 bg-white p-8 flex flex-col text-left">
              {form.summary && (
                <section className="mb-6">
                  <h3 className="text-xs font-bold text-blue-600 uppercase tracking-widest mb-2">Professional Summary</h3>
                  <p className="text-xs leading-relaxed text-slate-600 font-medium">{form.summary}</p>
                  <hr className="my-3 border-slate-100" />
                </section>
              )}

              {combinedWorkExperience.length > 0 && (
                <section className="mb-6">
                  <h3 className="text-xs font-bold text-blue-600 uppercase tracking-widest mb-3">Work Experience</h3>
                  <div className="space-y-4">
                    {combinedWorkExperience.map((job, idx) => (
                      <div key={idx} className="relative">
                        <div className="flex justify-between items-baseline mb-1">
                          <h4 className="font-bold text-xs text-slate-900">{job.title}</h4>
                          <span className="text-[10px] text-slate-400 font-semibold">{job.startDate}{job.endDate ? ` - ${job.endDate}` : ''}</span>
                        </div>
                        <div className="flex justify-between items-baseline mb-1.5">
                          <span className="text-xs text-slate-500 font-semibold">{job.company}</span>
                          {job.location && <span className="text-[10px] text-slate-400">{job.location}</span>}
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">{job.description}</p>
                      </div>
                    ))}
                  </div>
                  <hr className="my-3 border-slate-100" />
                </section>
              )}

              {combinedProjects.length > 0 && (
                <section className="mb-6">
                  <h3 className="text-xs font-bold text-blue-600 uppercase tracking-widest mb-3">Projects</h3>
                  <div className="space-y-4">
                    {combinedProjects.map((p, i) => (
                      <div key={i}>
                        <div className="flex justify-between items-baseline">
                          <h4 className="font-bold text-xs text-slate-900">{p.name}</h4>
                          {p.tech && <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-mono font-medium">{p.tech}</span>}
                        </div>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">{p.summary}</p>
                      </div>
                    ))}
                  </div>
                  <hr className="my-3 border-slate-100" />
                </section>
              )}

              {combinedEducation.length > 0 && (
                <section className="mb-6">
                  <h3 className="text-xs font-bold text-blue-600 uppercase tracking-widest mb-3">Education</h3>
                  <div className="space-y-3">
                    {combinedEducation.map((edu, index) => (
                      <div key={index} className="flex justify-between">
                        <div>
                          <h4 className="font-bold text-xs text-slate-900">{edu.institution}</h4>
                          <span className="text-xs text-slate-500 font-medium">{edu.degree}{edu.fieldOfStudy ? ` in ${edu.fieldOfStudy}` : ''}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-[10px] text-slate-400 font-semibold">{edu.startDate}{edu.endDate ? ` - ${edu.endDate}` : ''}</span>
                          {edu.location && <div className="text-[10px] text-slate-400">{edu.location}</div>}
                        </div>
                      </div>
                    ))}
                  </div>
                  <hr className="my-3 border-slate-100" />
                </section>
              )}

              {certifications.length > 0 && (
                <section className="mb-4">
                  <h3 className="text-xs font-bold text-blue-600 uppercase tracking-widest mb-2">Certifications</h3>
                  <ul className="list-disc list-inside space-y-1 text-xs text-slate-600">
                    {certifications.map((c, i) => (
                      <li key={i}>
                        <span className="font-semibold text-slate-800">{c.title}</span> — {c.subtitle} {c.date ? `(${c.date})` : ''}
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </main>
          </div>
        );

      case 'executive':
        return (
          <div className="p-10 text-slate-900 bg-white min-h-[1123px] flex flex-col justify-between text-left" style={{ fontFamily: '"Georgia", serif' }}>
            <div>
              {/* Centered Classic Header */}
              <header className="text-center border-b-2 border-slate-900 pb-4 mb-6">
                <h1 className="text-3xl font-bold tracking-wide text-slate-900 mb-1">{fullName}</h1>
                <p className="text-sm font-semibold italic text-slate-600 tracking-wider uppercase mb-2">{form.jobTitle || 'Executive'}</p>
                <div className="text-[11px] text-slate-500 flex justify-center flex-wrap gap-2 font-sans font-medium">
                  <span>{email}</span>
                  <span>•</span>
                  <span>{phone}</span>
                  <span>•</span>
                  <span>{location}</span>
                </div>
              </header>

              {/* Summary */}
              {form.summary && (
                <section className="mb-6">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-1 mb-2">Executive Profile</h3>
                  <p className="text-xs leading-relaxed text-slate-700 italic text-justify">{form.summary}</p>
                </section>
              )}

              {/* Work Experience */}
              {combinedWorkExperience.length > 0 && (
                <section className="mb-6">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-1 mb-3">Professional Experience</h3>
                  <div className="space-y-4">
                    {combinedWorkExperience.map((job, idx) => (
                      <div key={idx}>
                        <div className="flex justify-between items-baseline mb-1">
                          <h4 className="font-bold text-xs text-slate-900">{job.title}</h4>
                          <span className="text-[10px] text-slate-500 italic font-semibold">{job.startDate}{job.endDate ? ` - ${job.endDate}` : ''}</span>
                        </div>
                        <div className="flex justify-between items-baseline mb-1.5">
                          <span className="text-xs font-semibold text-slate-700 italic">{job.company}</span>
                          {job.location && <span className="text-[10px] text-slate-500">{job.location}</span>}
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed text-justify whitespace-pre-line font-sans">{job.description}</p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Projects */}
              {combinedProjects.length > 0 && (
                <section className="mb-6">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-1 mb-3">Key Projects</h3>
                  <div className="space-y-4">
                    {combinedProjects.map((p, i) => (
                      <div key={i}>
                        <h4 className="font-bold text-xs text-slate-900">{p.name}</h4>
                        {p.tech && <p className="text-[9px] text-slate-500 font-sans tracking-wide uppercase mt-0.5">{p.tech}</p>}
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed text-justify font-sans">{p.summary}</p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Education */}
              {combinedEducation.length > 0 && (
                <section className="mb-6">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-1 mb-3">Education</h3>
                  <div className="space-y-3">
                    {combinedEducation.map((edu, index) => (
                      <div key={index} className="flex justify-between items-baseline">
                        <div>
                          <h4 className="font-bold text-xs text-slate-900">{edu.institution}</h4>
                          <span className="text-xs text-slate-600 italic font-sans">{edu.degree}{edu.fieldOfStudy ? ` in ${edu.fieldOfStudy}` : ''}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-[10px] text-slate-500 italic font-semibold">{edu.startDate}{edu.endDate ? ` - ${edu.endDate}` : ''}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Skills */}
              {combinedSkills.length > 0 && (
                <section className="mb-6">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-1 mb-2">Core Competencies</h3>
                  <p className="text-xs text-slate-700 leading-relaxed font-sans text-center tracking-wide">
                    {combinedSkills.join('   •   ')}
                  </p>
                </section>
              )}
            </div>
          </div>
        );

      case 'minimal':
        return (
          <div className="p-8 text-neutral-800 bg-white min-h-[1123px] grid grid-cols-[200px_1fr] gap-8 text-left" style={{ fontFamily: '"Inter", sans-serif' }}>
            {/* Left Minimal Column */}
            <aside className="border-r border-neutral-100 pr-6 flex flex-col shrink-0 text-xs text-neutral-600 text-left">
              <div className="mb-6">
                <h1 className="text-xl font-extrabold text-neutral-900 uppercase tracking-widest">{form.firstName || 'First'}</h1>
                <h1 className="text-xl font-extrabold text-neutral-950 uppercase tracking-widest mt-0.5">{form.lastName || 'Last'}</h1>
                <p className="text-[10px] text-neutral-400 font-semibold uppercase tracking-widest mt-2">{form.jobTitle || 'Specialist'}</p>
              </div>

              <div className="mt-8 space-y-6">
                <div>
                  <h4 className="text-[10px] text-neutral-900 uppercase font-bold tracking-widest mb-2">Details</h4>
                  <div className="space-y-2 text-[11px] leading-relaxed">
                    <div>
                      <div className="text-neutral-400 uppercase font-semibold text-[9px]">Email</div>
                      <div className="break-all">{email}</div>
                    </div>
                    <div>
                      <div className="text-neutral-400 uppercase font-semibold text-[9px]">Phone</div>
                      <div>{phone}</div>
                    </div>
                    <div>
                      <div className="text-neutral-400 uppercase font-semibold text-[9px]">Location</div>
                      <div>{location}</div>
                    </div>
                  </div>
                </div>

                {combinedSkills.length > 0 && (
                  <div>
                    <h4 className="text-[10px] text-neutral-900 uppercase font-bold tracking-widest mb-2.5">Skills</h4>
                    <ul className="space-y-1.5 text-[11px]">
                      {combinedSkills.map((skill) => (
                        <li key={skill} className="flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 bg-neutral-400 rounded-full"></span>
                          <span>{skill}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {hobbiesAndInterests.length > 0 && (
                  <div>
                    <h4 className="text-[10px] text-neutral-900 uppercase font-bold tracking-widest mb-2">Interests</h4>
                    <ul className="space-y-1 text-[11px]">
                      {hobbiesAndInterests.map((interest, i) => (
                        <li key={i} className="text-neutral-500 italic">{interest}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </aside>

            {/* Right Minimal Column */}
            <main className="flex flex-col text-left">
              {form.summary && (
                <section className="mb-6">
                  <h3 className="text-[10px] font-bold text-neutral-900 uppercase tracking-widest mb-2.5">Summary</h3>
                  <p className="text-xs leading-relaxed text-neutral-600">{form.summary}</p>
                </section>
              )}

              {combinedWorkExperience.length > 0 && (
                <section className="mb-6">
                  <h3 className="text-[10px] font-bold text-neutral-900 uppercase tracking-widest mb-4">Experience</h3>
                  <div className="space-y-4">
                    {combinedWorkExperience.map((job, idx) => (
                      <div key={idx}>
                        <div className="flex justify-between items-baseline mb-1">
                          <h4 className="font-bold text-xs text-neutral-900">{job.title}</h4>
                          <span className="text-[10px] text-neutral-400 font-mono">{job.startDate}{job.endDate ? ` - ${job.endDate}` : ''}</span>
                        </div>
                        <div className="flex justify-between items-baseline mb-1.5">
                          <span className="text-xs text-neutral-500 font-medium">{job.company}</span>
                        </div>
                        <p className="text-xs text-neutral-600 leading-relaxed whitespace-pre-line">{job.description}</p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {combinedProjects.length > 0 && (
                <section className="mb-6">
                  <h3 className="text-[10px] font-bold text-neutral-900 uppercase tracking-widest mb-4">Projects</h3>
                  <div className="space-y-4">
                    {combinedProjects.map((p, i) => (
                      <div key={i}>
                        <h4 className="font-bold text-xs text-neutral-900">{p.name}</h4>
                        {p.tech && <span className="text-[9px] text-neutral-400 font-mono tracking-wide">[{p.tech}]</span>}
                        <p className="text-xs text-neutral-600 mt-1 leading-relaxed">{p.summary}</p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {combinedEducation.length > 0 && (
                <section className="mb-6">
                  <h3 className="text-[10px] font-bold text-neutral-900 uppercase tracking-widest mb-3">Education</h3>
                  <div className="space-y-3">
                    {combinedEducation.map((edu, index) => (
                      <div key={index} className="flex justify-between items-baseline">
                        <div>
                          <h4 className="font-bold text-xs text-neutral-900">{edu.institution}</h4>
                          <span className="text-xs text-neutral-500 font-medium">{edu.degree}{edu.fieldOfStudy ? ` in ${edu.fieldOfStudy}` : ''}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-[10px] text-neutral-400 font-mono">{edu.startDate}{edu.endDate ? ` - ${edu.endDate}` : ''}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {certifications.length > 0 && (
                <section className="mb-4">
                  <h3 className="text-[10px] font-bold text-neutral-900 uppercase tracking-widest mb-2">Certifications</h3>
                  <ul className="space-y-1 text-xs text-neutral-600">
                    {certifications.map((c, i) => (
                      <li key={i}>
                        <span className="font-semibold text-neutral-800">{c.title}</span> — {c.subtitle}
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </main>
          </div>
        );

      case 'creative':
        return (
          <div className="text-indigo-950 bg-white min-h-[1123px] flex flex-col justify-between text-left" style={{ fontFamily: '"Outfit", sans-serif' }}>
            <div>
              {/* Vibrant Creative Gradient Header */}
              <header className="bg-gradient-to-r from-purple-600 to-indigo-600 p-8 text-white text-center rounded-t-md">
                <h1 className="text-3xl font-black tracking-wide mb-1">{fullName}</h1>
                <p className="text-sm font-bold text-purple-200 uppercase tracking-widest mb-3">{form.jobTitle || 'Creative Builder'}</p>
                <div className="inline-flex flex-wrap justify-center gap-4 bg-white/10 px-4 py-1.5 rounded-full text-xs font-medium">
                  <span>{email}</span>
                  <span>•</span>
                  <span>{phone}</span>
                  <span>•</span>
                  <span>{location}</span>
                </div>
              </header>

              <div className="p-8 grid grid-cols-1 md:grid-cols-[1fr_260px] gap-8">
                {/* Main Content */}
                <div className="space-y-6 text-left">
                  {form.summary && (
                    <section className="mb-4">
                      <h3 className="text-sm font-extrabold uppercase tracking-wider text-purple-700 border-l-4 border-purple-600 pl-3 mb-2">About Me</h3>
                      <p className="text-xs leading-relaxed text-indigo-900/80 font-medium">{form.summary}</p>
                    </section>
                  )}

                  {combinedWorkExperience.length > 0 && (
                    <section className="mb-4">
                      <h3 className="text-sm font-extrabold uppercase tracking-wider text-purple-700 border-l-4 border-purple-600 pl-3 mb-3">Work Journey</h3>
                      <div className="space-y-4">
                        {combinedWorkExperience.map((job, idx) => (
                          <div key={idx} className="bg-purple-50/40 p-4 rounded-xl border border-purple-100/50">
                            <div className="flex justify-between items-baseline mb-1">
                              <h4 className="font-bold text-xs text-indigo-950">{job.title}</h4>
                              <span className="text-[10px] bg-purple-200 text-purple-800 px-2 py-0.5 rounded-full font-bold">{job.startDate}{job.endDate ? ` - ${job.endDate}` : ''}</span>
                            </div>
                            <div className="mb-2">
                              <span className="text-xs text-indigo-500 font-bold">{job.company}</span>
                            </div>
                            <p className="text-xs text-indigo-950/70 leading-relaxed whitespace-pre-line font-medium">{job.description}</p>
                          </div>
                        ))}
                      </div>
                    </section>
                  )}

                  {combinedProjects.length > 0 && (
                    <section className="mb-4">
                      <h3 className="text-sm font-extrabold uppercase tracking-wider text-purple-700 border-l-4 border-purple-600 pl-3 mb-3">Top Projects</h3>
                      <div className="space-y-3">
                        {combinedProjects.map((p, i) => (
                          <div key={i} className="border border-purple-100 p-4 rounded-xl">
                            <h4 className="font-bold text-xs text-indigo-950">{p.name}</h4>
                            {p.tech && <p className="text-[9px] text-purple-600 font-bold uppercase tracking-wider mt-0.5">{p.tech}</p>}
                            <p className="text-xs text-indigo-950/70 mt-1 leading-relaxed font-medium">{p.summary}</p>
                          </div>
                        ))}
                      </div>
                    </section>
                  )}
                </div>

                {/* Sidebar */}
                <div className="space-y-6 text-left">
                  {combinedSkills.length > 0 && (
                    <div>
                      <h3 className="text-sm font-extrabold uppercase tracking-wider text-purple-700 border-l-4 border-purple-600 pl-3 mb-3">Skills</h3>
                      <div className="flex flex-wrap gap-1.5">
                        {combinedSkills.map((skill) => (
                          <span key={skill} className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-[10px] font-bold shadow-sm border border-purple-200/50">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {combinedEducation.length > 0 && (
                    <div>
                      <h3 className="text-sm font-extrabold uppercase tracking-wider text-purple-700 border-l-4 border-purple-600 pl-3 mb-3">Education</h3>
                      <div className="space-y-3">
                        {combinedEducation.map((edu, index) => (
                          <div key={index} className="text-xs">
                            <h4 className="font-bold text-indigo-950">{edu.institution}</h4>
                            <div className="text-[11px] text-indigo-600 font-semibold mt-0.5">{edu.degree}</div>
                            <div className="text-[10px] text-neutral-400 mt-0.5">{edu.startDate} - {edu.endDate}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {certifications.length > 0 && (
                    <div>
                      <h3 className="text-sm font-extrabold uppercase tracking-wider text-purple-700 border-l-4 border-purple-600 pl-3 mb-3">Certificates</h3>
                      <ul className="space-y-2 text-xs">
                        {certifications.map((c, i) => (
                          <li key={i} className="bg-indigo-50/50 p-2.5 rounded-lg border border-indigo-100/50">
                            <span className="font-bold text-indigo-950 block">{c.title}</span>
                            <span className="text-[10px] text-indigo-500 font-semibold">{c.issuer}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        );

      case 'corporate':
      case 'classic':
        return (
          <div className="text-slate-800 bg-white min-h-[1123px] flex flex-col justify-between text-left" style={{ fontFamily: '"Arial", sans-serif' }}>
            <div>
              {/* Navy Corporate Accent Header */}
              <div className="h-2 bg-blue-800 w-full"></div>
              <header className="p-8 flex justify-between items-start border-b-2 border-blue-800 mb-6 text-left">
                <div>
                  <h1 className="text-3xl font-black tracking-wide text-slate-900 mb-1">{fullName}</h1>
                  <p className="text-sm font-bold text-blue-800 uppercase tracking-widest">{form.jobTitle || 'Corporate Analyst'}</p>
                </div>
                <div className="text-right text-[11px] text-slate-600 leading-relaxed font-semibold">
                  <div>{email}</div>
                  <div>{phone}</div>
                  <div>{location}</div>
                </div>
              </header>

              <div className="px-8 pb-8 grid grid-cols-1 md:grid-cols-[1fr_240px] gap-8">
                {/* Main Side */}
                <div className="space-y-6 text-left">
                  {form.summary && (
                    <section>
                      <h3 className="text-xs font-bold text-blue-900 uppercase tracking-wider border-l-4 border-blue-800 pl-2.5 mb-2">Executive Summary</h3>
                      <p className="text-xs leading-relaxed text-slate-600 text-justify">{form.summary}</p>
                    </section>
                  )}

                  {combinedWorkExperience.length > 0 && (
                    <section>
                      <h3 className="text-xs font-bold text-blue-900 uppercase tracking-wider border-l-4 border-blue-800 pl-2.5 mb-3">Employment History</h3>
                      <div className="space-y-4">
                        {combinedWorkExperience.map((job, idx) => (
                          <div key={idx}>
                            <div className="flex justify-between items-baseline mb-1">
                              <h4 className="font-bold text-xs text-slate-900">{job.title}</h4>
                              <span className="text-[10px] text-slate-500 font-bold uppercase">{job.startDate}{job.endDate ? ` - ${job.endDate}` : ''}</span>
                            </div>
                            <div className="flex justify-between items-baseline mb-1.5">
                              <span className="text-xs text-slate-500 font-bold italic">{job.company}</span>
                              {job.location && <span className="text-[10px] text-slate-400 font-semibold">{job.location}</span>}
                            </div>
                            <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">{job.description}</p>
                          </div>
                        ))}
                      </div>
                    </section>
                  )}

                  {combinedProjects.length > 0 && (
                    <section>
                      <h3 className="text-xs font-bold text-blue-900 uppercase tracking-wider border-l-4 border-blue-800 pl-2.5 mb-3">Professional Projects</h3>
                      <div className="space-y-4">
                        {combinedProjects.map((p, i) => (
                          <div key={i}>
                            <h4 className="font-bold text-xs text-slate-900">{p.name}</h4>
                            {p.tech && <span className="text-[9px] text-slate-500 uppercase tracking-wider font-semibold">Stack: {p.tech}</span>}
                            <p className="text-xs text-slate-600 mt-1 leading-relaxed">{p.summary}</p>
                          </div>
                        ))}
                      </div>
                    </section>
                  )}
                </div>

                {/* Sidebar */}
                <div className="space-y-6 text-left">
                  {combinedSkills.length > 0 && (
                    <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                      <h3 className="text-xs font-bold text-blue-900 uppercase tracking-wider mb-2.5">Key Skills</h3>
                      <div className="flex flex-col gap-1.5">
                        {combinedSkills.map((skill) => (
                          <span key={skill} className="text-slate-700 text-xs font-semibold flex items-center gap-2">
                            <span className="w-1.5 h-1.5 bg-blue-800 rounded-full"></span>
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {combinedEducation.length > 0 && (
                    <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                      <h3 className="text-xs font-bold text-blue-900 uppercase tracking-wider mb-3">Education</h3>
                      <div className="space-y-3">
                        {combinedEducation.map((edu, index) => (
                          <div key={index} className="text-xs">
                            <h4 className="font-bold text-slate-800">{edu.institution}</h4>
                            <div className="text-[11px] text-slate-500 italic mt-0.5">{edu.degree}</div>
                            <div className="text-[10px] text-neutral-400 mt-0.5">{edu.startDate} - {edu.endDate}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {certifications.length > 0 && (
                    <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                      <h3 className="text-xs font-bold text-blue-900 uppercase tracking-wider mb-2.5">Certifications</h3>
                      <ul className="space-y-2 text-xs">
                        {certifications.map((c, i) => (
                          <li key={i}>
                            <span className="font-bold text-slate-800 block">{c.title}</span>
                            <span className="text-[10px] text-slate-500 font-semibold">{c.issuer}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        );

      case 'tech':
      case 'technical':
        return (
          <div className="p-8 text-slate-900 bg-white min-h-[1123px] flex flex-col justify-between text-left" style={{ fontFamily: '"Courier New", Courier, monospace' }}>
            <div>
              {/* Monospace Developer Style Header */}
              <header className="border-b border-emerald-500 pb-4 mb-6 text-left">
                <div className="flex justify-between items-baseline">
                  <div>
                    <h1 className="text-2xl font-black text-slate-950 font-sans tracking-tight">{fullName}</h1>
                    <p className="text-xs text-emerald-600 font-bold mt-1">const developer = [ "{form.jobTitle || 'Tech Lead'}" ];</p>
                  </div>
                  <div className="text-right text-[10px] text-slate-500 leading-relaxed font-semibold">
                    <div>{email}</div>
                    <div>{phone}</div>
                    <div>{location}</div>
                  </div>
                </div>
              </header>

              {/* Summary */}
              {form.summary && (
                <section className="mb-6">
                  <h3 className="text-xs font-bold text-emerald-600 uppercase tracking-wider mb-2">// 01. Professional Summary</h3>
                  <p className="text-xs leading-relaxed text-slate-700 font-sans text-justify bg-slate-50 p-3 rounded border border-slate-100">{form.summary}</p>
                </section>
              )}

              {/* Skills */}
              {combinedSkills.length > 0 && (
                <section className="mb-6">
                  <h3 className="text-xs font-bold text-emerald-600 uppercase tracking-wider mb-3">// 02. Core Tech Stack</h3>
                  <div className="flex flex-wrap gap-1.5 bg-slate-50 p-4 rounded border border-slate-100">
                    {combinedSkills.map((skill) => (
                      <span key={skill} className="border border-emerald-400 text-emerald-700 bg-emerald-50/50 px-2 py-0.5 rounded text-[10px] font-bold">
                        &lt;{skill} /&gt;
                      </span>
                    ))}
                  </div>
                </section>
              )}

              {/* Work Experience */}
              {combinedWorkExperience.length > 0 && (
                <section className="mb-6">
                  <h3 className="text-xs font-bold text-emerald-600 uppercase tracking-wider mb-3">// 03. Experience</h3>
                  <div className="space-y-4">
                    {combinedWorkExperience.map((job, idx) => (
                      <div key={idx} className="relative pl-4 border-l border-slate-200">
                        <div className="absolute w-2 h-2 bg-emerald-500 rounded-full -left-[4.5px] top-1.5"></div>
                        <div className="flex justify-between items-baseline mb-1">
                          <h4 className="font-bold text-xs text-slate-900 font-sans">{job.title}</h4>
                          <span className="text-[10px] text-slate-400 font-bold">{job.startDate}{job.endDate ? ` - ${job.endDate}` : ''}</span>
                        </div>
                        <div className="flex justify-between items-baseline mb-1.5">
                          <span className="text-xs text-emerald-700 font-bold">{job.company}</span>
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed font-sans whitespace-pre-line">{job.description}</p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Projects */}
              {combinedProjects.length > 0 && (
                <section className="mb-6">
                  <h3 className="text-xs font-bold text-emerald-600 uppercase tracking-wider mb-3">// 04. Selected Projects</h3>
                  <div className="space-y-4">
                    {combinedProjects.map((p, i) => (
                      <div key={i} className="bg-slate-50 p-4 rounded border border-slate-100">
                        <h4 className="font-bold text-xs text-slate-900 font-sans">{p.name}</h4>
                        {p.tech && <p className="text-[9px] text-emerald-600 font-bold mt-1">techStack = [ {p.tech.split(',').map(s=>`"${s.trim()}"`).join(', ')} ];</p>}
                        <p className="text-xs text-slate-600 mt-2 font-sans leading-relaxed">{p.summary}</p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Education */}
              {combinedEducation.length > 0 && (
                <section className="mb-6">
                  <h3 className="text-xs font-bold text-emerald-600 uppercase tracking-wider mb-3">// 05. Education</h3>
                  <div className="space-y-3 font-sans animate-none">
                    {combinedEducation.map((edu, index) => (
                      <div key={index} className="flex justify-between items-baseline">
                        <div>
                          <h4 className="font-bold text-xs text-slate-900">{edu.institution}</h4>
                          <span className="text-xs text-slate-500 font-semibold">{edu.degree}{edu.fieldOfStudy ? ` in ${edu.fieldOfStudy}` : ''}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-[10px] text-slate-400 font-semibold">{edu.startDate}{edu.endDate ? ` - ${edu.endDate}` : ''}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  if (loading) {
    return <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">Loading resume editor...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white">{isNew ? 'Create Resume' : 'Edit Resume'}</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2 max-w-2xl">
            Build your resume with templates and AI writing assistance. Pick a design, fill your details, and save a draft.
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={handleSave}
            disabled={saving}
            className="btn-primary inline-flex items-center justify-center px-5 py-3 min-w-[160px] transition-colors"
          >
            {saving ? 'Saving...' : 'Save Resume'}
          </button>
          <button
            onClick={handleDownload}
            disabled={downloading}
            className="btn-ghost inline-flex items-center justify-center px-4 py-2 rounded-lg"
          >
            {downloading ? 'Preparing...' : 'Download PDF'}
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr] mt-10">
        <section className="space-y-8">
          <div className="card">
            <h2 className="text-2xl font-semibold mb-4">Resume details</h2>
            <div className="grid gap-4 lg:grid-cols-2">
              <label className="block">
                <span className="text-sm text-gray-700 dark:text-gray-300">Resume title</span>
                <input
                  type="text"
                  value={form.title}
                  onChange={handleChange('title')}
                  className="input w-full mt-2"
                />
              </label>

              <label className="block">
                <span className="text-sm text-gray-700 dark:text-gray-300">Template</span>
                <select
                  value={form.template}
                  onChange={handleChange('template')}
                  className="input w-full mt-2"
                >
                  {templates.map((template) => (
                    <option key={template.slug} value={template.slug}>
                      {template.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="grid gap-4 lg:grid-cols-2 mt-6">
              <label className="block">
                <span className="text-sm text-gray-700 dark:text-gray-300">First name</span>
                <input type="text" value={form.firstName} onChange={handleChange('firstName')} className="input w-full mt-2" />
              </label>
              <label className="block">
                <span className="text-sm text-gray-700 dark:text-gray-300">Last name</span>
                <input type="text" value={form.lastName} onChange={handleChange('lastName')} className="input w-full mt-2" />
              </label>
            </div>

            <div className="grid gap-4 lg:grid-cols-3 mt-4">
              <label className="block">
                <span className="text-sm text-gray-700 dark:text-gray-300">Email</span>
                <input type="email" value={form.email} onChange={handleChange('email')} className="input w-full mt-2" />
              </label>
              <label className="block">
                <span className="text-sm text-gray-700 dark:text-gray-300">Phone</span>
                <input type="text" value={form.phone} onChange={handleChange('phone')} className="input w-full mt-2" />
              </label>
              <label className="block">
                <span className="text-sm text-gray-700 dark:text-gray-300">Location</span>
                <input type="text" value={form.location} onChange={handleChange('location')} className="input w-full mt-2" />
              </label>
            </div>

            <div className="grid gap-4 lg:grid-cols-2 mt-6">
              <label className="block">
                <span className="text-sm text-gray-700 dark:text-gray-300">Job title</span>
                <input
                  type="text"
                  value={form.jobTitle}
                  onChange={handleChange('jobTitle')}
                  className="input w-full mt-2"
                  placeholder="Software Engineer"
                />
              </label>

              <label className="block">
                <span className="text-sm text-gray-700 dark:text-gray-300">Experience level</span>
                <select
                  value={form.experienceLevel}
                  onChange={handleChange('experienceLevel')}
                  className="input w-full mt-2"
                >
                  {experienceLevels.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="block">
              <span className="text-sm text-gray-700 dark:text-gray-300">Company</span>
              <input
                type="text"
                value={form.company}
                onChange={handleChange('company')}
                className="input w-full mt-2"
                placeholder="Example Inc."
              />
            </label>

            <label className="block">
              <span className="text-sm text-gray-700 dark:text-gray-300">Responsibilities</span>
              <textarea
                value={form.responsibilities}
                onChange={handleChange('responsibilities')}
                className="textarea w-full mt-2"
                rows={4}
                placeholder="Managed marketing campaigns, collaborated with cross-functional teams, and improved deliverables."
              />
            </label>

            <label className="block">
              <span className="text-sm text-gray-700 dark:text-gray-300">Skills (comma separated)</span>
              <input
                type="text"
                value={form.skills}
                onChange={handleChange('skills')}
                className="input w-full mt-2"
                placeholder="React, Node.js, Product Strategy"
              />
            </label>

            <label className="block">
              <span className="text-sm text-gray-700 dark:text-gray-300">Professional summary</span>
              <textarea
                value={form.summary}
                onChange={handleChange('summary')}
                className="textarea w-full mt-2"
                rows={5}
                placeholder="Write a summary or use AI to generate one."
              />
            </label>

            <div className="mt-4">
              <div className="flex items-center justify-between gap-3 mb-3">
                <div>
                  <h3 className="text-lg font-semibold">Education</h3>
                  <p className="text-sm text-gray-500">Add your degrees, certifications, or training.</p>
                </div>
                <button type="button" onClick={addEducationEntry} className="btn-secondary">
                  Add education
                </button>
              </div>

              {(form.education || []).map((edu, idx) => (
                <div key={idx} className="mb-4 border border-gray-200 rounded-2xl bg-gray-50 dark:bg-gray-900 dark:border-gray-700 p-4">
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <div>
                      <h4 className="font-semibold text-gray-900 dark:text-white">Education {idx + 1}</h4>
                      <p className="text-xs text-gray-500">Enter institution, degree, and dates.</p>
                    </div>
                    <button type="button" onClick={() => removeEducationEntry(idx)} className="btn-ghost">
                      Remove
                    </button>
                  </div>
                  <label className="block">
                    <span className="text-sm text-gray-700 dark:text-gray-300">Institution</span>
                    <input
                      type="text"
                      value={edu.institution || ''}
                      onChange={(e) => updateEducationEntry(idx, 'institution', e.target.value)}
                      className="input w-full mt-2"
                    />
                  </label>
                  <div className="grid gap-4 lg:grid-cols-2 mt-3">
                    <label className="block">
                      <span className="text-sm text-gray-700 dark:text-gray-300">Degree</span>
                      <input
                        type="text"
                        value={edu.degree || ''}
                        onChange={(e) => updateEducationEntry(idx, 'degree', e.target.value)}
                        className="input w-full mt-2"
                      />
                    </label>
                    <label className="block">
                      <span className="text-sm text-gray-700 dark:text-gray-300">Field of study</span>
                      <input
                        type="text"
                        value={edu.fieldOfStudy || ''}
                        onChange={(e) => updateEducationEntry(idx, 'fieldOfStudy', e.target.value)}
                        className="input w-full mt-2"
                      />
                    </label>
                  </div>
                  <div className="grid gap-4 lg:grid-cols-3 mt-3">
                    <label className="block">
                      <span className="text-sm text-gray-700 dark:text-gray-300">Start date</span>
                      <input
                        type="text"
                        value={edu.startDate || ''}
                        onChange={(e) => updateEducationEntry(idx, 'startDate', e.target.value)}
                        className="input w-full mt-2"
                        placeholder="2020"
                      />
                    </label>
                    <label className="block">
                      <span className="text-sm text-gray-700 dark:text-gray-300">End date</span>
                      <input
                        type="text"
                        value={edu.endDate || ''}
                        onChange={(e) => updateEducationEntry(idx, 'endDate', e.target.value)}
                        className="input w-full mt-2"
                        placeholder="2024"
                      />
                    </label>
                    <label className="block">
                      <span className="text-sm text-gray-700 dark:text-gray-300">Location</span>
                      <input
                        type="text"
                        value={edu.location || ''}
                        onChange={(e) => updateEducationEntry(idx, 'location', e.target.value)}
                        className="input w-full mt-2"
                        placeholder="City, Country"
                      />
                    </label>
                  </div>
                  <label className="block mt-3">
                    <span className="text-sm text-gray-700 dark:text-gray-300">Description</span>
                    <textarea
                      value={edu.description || ''}
                      onChange={(e) => updateEducationEntry(idx, 'description', e.target.value)}
                      className="textarea w-full mt-2"
                      rows={3}
                      placeholder="Relevant coursework, honors, or achievements."
                    />
                  </label>
                </div>
              ))}

              {!(form.education || []).length && (
                <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-4 text-sm text-gray-500 dark:bg-gray-950 dark:border-gray-700">
                  Add your education history so it appears in the preview.
                </div>
              )}
            </div>

            <div className="mt-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                <div>
                  <h3 className="text-lg font-semibold">Additional sections</h3>
                  <p className="text-sm text-gray-500">Customize your resume with optional structured sections.</p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val) {
                        addSection(val);
                        e.target.value = ''; // Reset select
                      }
                    }}
                    className="input py-1.5 px-3 text-sm min-w-[200px]"
                    defaultValue=""
                  >
                    <option value="" disabled>Add a section...</option>
                    <option value="education">Education</option>
                    <option value="workExperience">Work Experience</option>
                    <option value="skills">Skills</option>
                    <option value="projects">Projects</option>
                    <option value="certifications">Certifications</option>
                    <option value="awards">Achievements / Awards</option>
                    <option value="interests">Hobbies / Interests</option>
                  </select>
                </div>
              </div>

              {(form.sections || []).map((section, idx) => (
                <div key={section.id} className="mb-6 border border-gray-200 rounded-2xl bg-gray-50 dark:bg-gray-900/40 dark:border-gray-800 p-5">
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <div>
                      <h4 className="font-semibold text-gray-900 dark:text-white text-base">{section.label}</h4>
                      <p className="text-xs text-gray-500">Custom {section.type} content.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const next = [...(form.sections || [])];
                        next.splice(idx, 1);
                        setForm((prev) => ({ ...prev, sections: next }));
                      }}
                      className="text-xs text-red-500 hover:text-red-700 font-semibold"
                    >
                      Delete Section
                    </button>
                  </div>

                  <label className="block mb-2">
                    <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Section Title</span>
                    <input
                      type="text"
                      value={section.label}
                      onChange={(e) => {
                        const next = [...(form.sections || [])];
                        next[idx] = { ...next[idx], label: e.target.value };
                        setForm((prev) => ({ ...prev, sections: next }));
                      }}
                      className="input w-full mt-1"
                    />
                  </label>

                  {section.content.map((item, itemIndex) => {
                    const updateItemField = (field, val) => {
                      const next = [...(form.sections || [])];
                      next[idx].content[itemIndex] = { ...next[idx].content[itemIndex], [field]: val };
                      setForm((prev) => ({ ...prev, sections: next }));
                    };

                    const removeItem = () => {
                      const next = [...(form.sections || [])];
                      next[idx].content.splice(itemIndex, 1);
                      setForm((prev) => ({ ...prev, sections: next }));
                    };

                    return (
                      <div key={itemIndex} className="mt-4 border-t border-gray-200 dark:border-gray-800 pt-4 relative">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider">Entry #{itemIndex + 1}</span>
                          {section.content.length > 1 && (
                            <button
                              type="button"
                              onClick={removeItem}
                              className="text-xs text-red-400 hover:text-red-600 font-medium"
                            >
                              Remove entry
                            </button>
                          )}
                        </div>

                        {section.type === 'education' && (
                          <div className="space-y-3">
                            <label className="block">
                              <span className="text-xs text-gray-600 dark:text-gray-400">Institution</span>
                              <input
                                type="text"
                                value={item.institution || ''}
                                onChange={(e) => updateItemField('institution', e.target.value)}
                                className="input w-full mt-1"
                              />
                            </label>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <label className="block">
                                <span className="text-xs text-gray-600 dark:text-gray-400">Degree</span>
                                <input
                                  type="text"
                                  value={item.degree || ''}
                                  onChange={(e) => updateItemField('degree', e.target.value)}
                                  className="input w-full mt-1"
                                />
                              </label>
                              <label className="block">
                                <span className="text-xs text-gray-600 dark:text-gray-400">Field of Study</span>
                                <input
                                  type="text"
                                  value={item.fieldOfStudy || ''}
                                  onChange={(e) => updateItemField('fieldOfStudy', e.target.value)}
                                  className="input w-full mt-1"
                                />
                              </label>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                              <label className="block">
                                <span className="text-xs text-gray-600 dark:text-gray-400">Start Date</span>
                                <input
                                  type="text"
                                  value={item.startDate || ''}
                                  onChange={(e) => updateItemField('startDate', e.target.value)}
                                  className="input w-full mt-1"
                                  placeholder="e.g. 2020"
                                />
                              </label>
                              <label className="block">
                                <span className="text-xs text-gray-600 dark:text-gray-400">End Date</span>
                                <input
                                  type="text"
                                  value={item.endDate || ''}
                                  onChange={(e) => updateItemField('endDate', e.target.value)}
                                  className="input w-full mt-1"
                                  placeholder="e.g. 2024"
                                />
                              </label>
                              <label className="block">
                                <span className="text-xs text-gray-600 dark:text-gray-400">Location</span>
                                <input
                                  type="text"
                                  value={item.location || ''}
                                  onChange={(e) => updateItemField('location', e.target.value)}
                                  className="input w-full mt-1"
                                  placeholder="e.g. City, Country"
                                />
                              </label>
                            </div>
                            <label className="block">
                              <span className="text-xs text-gray-600 dark:text-gray-400">Description</span>
                              <textarea
                                value={item.description || ''}
                                onChange={(e) => updateItemField('description', e.target.value)}
                                className="textarea w-full mt-1"
                                rows={2}
                              />
                            </label>
                          </div>
                        )}

                        {section.type === 'workExperience' && (
                          <div className="space-y-3">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <label className="block">
                                <span className="text-xs text-gray-600 dark:text-gray-400">Job Title</span>
                                <input
                                  type="text"
                                  value={item.title || ''}
                                  onChange={(e) => updateItemField('title', e.target.value)}
                                  className="input w-full mt-1"
                                />
                              </label>
                              <label className="block">
                                <span className="text-xs text-gray-600 dark:text-gray-400">Company</span>
                                <input
                                  type="text"
                                  value={item.company || ''}
                                  onChange={(e) => updateItemField('company', e.target.value)}
                                  className="input w-full mt-1"
                                />
                              </label>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                              <label className="block">
                                <span className="text-xs text-gray-600 dark:text-gray-400">Start Date</span>
                                <input
                                  type="text"
                                  value={item.startDate || ''}
                                  onChange={(e) => updateItemField('startDate', e.target.value)}
                                  className="input w-full mt-1"
                                  placeholder="e.g. 2022"
                                />
                              </label>
                              <label className="block">
                                <span className="text-xs text-gray-600 dark:text-gray-400">End Date</span>
                                <input
                                  type="text"
                                  value={item.endDate || ''}
                                  onChange={(e) => updateItemField('endDate', e.target.value)}
                                  className="input w-full mt-1"
                                  placeholder="e.g. Present"
                                />
                              </label>
                              <label className="block">
                                <span className="text-xs text-gray-600 dark:text-gray-400">Location</span>
                                <input
                                  type="text"
                                  value={item.location || ''}
                                  onChange={(e) => updateItemField('location', e.target.value)}
                                  className="input w-full mt-1"
                                />
                              </label>
                            </div>
                            <label className="block">
                              <span className="text-xs text-gray-600 dark:text-gray-400">Description</span>
                              <textarea
                                value={item.description || ''}
                                onChange={(e) => updateItemField('description', e.target.value)}
                                className="textarea w-full mt-1"
                                rows={3}
                              />
                            </label>
                          </div>
                        )}

                        {section.type === 'skills' && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <label className="block">
                              <span className="text-xs text-gray-600 dark:text-gray-400">Skill Name</span>
                              <input
                                type="text"
                                value={item.name || ''}
                                onChange={(e) => updateItemField('name', e.target.value)}
                                className="input w-full mt-1"
                                placeholder="e.g. React"
                              />
                            </label>
                            <label className="block">
                              <span className="text-xs text-gray-600 dark:text-gray-400">Proficiency/Level</span>
                              <input
                                type="text"
                                value={item.level || ''}
                                onChange={(e) => updateItemField('level', e.target.value)}
                                className="input w-full mt-1"
                                placeholder="e.g. Expert"
                              />
                            </label>
                          </div>
                        )}

                        {section.type === 'projects' && (
                          <div className="space-y-3">
                            <label className="block">
                              <span className="text-xs text-gray-600 dark:text-gray-400">Project Name</span>
                              <input
                                type="text"
                                value={item.name || ''}
                                onChange={(e) => updateItemField('name', e.target.value)}
                                className="input w-full mt-1"
                              />
                            </label>
                            <label className="block">
                              <span className="text-xs text-gray-600 dark:text-gray-400">Technologies (comma separated)</span>
                              <input
                                type="text"
                                value={item.tech || ''}
                                onChange={(e) => updateItemField('tech', e.target.value)}
                                className="input w-full mt-1"
                                placeholder="React, Node.js"
                              />
                            </label>
                            <label className="block">
                              <span className="text-xs text-gray-600 dark:text-gray-400">Summary</span>
                              <textarea
                                value={item.summary || ''}
                                onChange={(e) => updateItemField('summary', e.target.value)}
                                className="textarea w-full mt-1"
                                rows={2}
                              />
                            </label>
                          </div>
                        )}

                        {section.type === 'certifications' && (
                          <div className="space-y-3">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <label className="block">
                                <span className="text-xs text-gray-600 dark:text-gray-400">Certification Name</span>
                                <input
                                  type="text"
                                  value={item.title || ''}
                                  onChange={(e) => updateItemField('title', e.target.value)}
                                  className="input w-full mt-1"
                                />
                              </label>
                              <label className="block">
                                <span className="text-xs text-gray-600 dark:text-gray-400">Issuer</span>
                                <input
                                  type="text"
                                  value={item.subtitle || ''}
                                  onChange={(e) => updateItemField('subtitle', e.target.value)}
                                  className="input w-full mt-1"
                                />
                              </label>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <label className="block">
                                <span className="text-xs text-gray-600 dark:text-gray-400">Date</span>
                                <input
                                  type="text"
                                  value={item.date || ''}
                                  onChange={(e) => updateItemField('date', e.target.value)}
                                  className="input w-full mt-1"
                                />
                              </label>
                              <label className="block">
                                <span className="text-xs text-gray-600 dark:text-gray-400">Description</span>
                                <input
                                  type="text"
                                  value={item.description || ''}
                                  onChange={(e) => updateItemField('description', e.target.value)}
                                  className="input w-full mt-1"
                                />
                              </label>
                            </div>
                          </div>
                        )}

                        {section.type === 'awards' && (
                          <div className="space-y-3">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <label className="block">
                                <span className="text-xs text-gray-600 dark:text-gray-400">Award/Achievement Title</span>
                                <input
                                  type="text"
                                  value={item.title || ''}
                                  onChange={(e) => updateItemField('title', e.target.value)}
                                  className="input w-full mt-1"
                                />
                              </label>
                              <label className="block">
                                <span className="text-xs text-gray-600 dark:text-gray-400">Organization/Issuer</span>
                                <input
                                  type="text"
                                  value={item.subtitle || ''}
                                  onChange={(e) => updateItemField('subtitle', e.target.value)}
                                  className="input w-full mt-1"
                                />
                              </label>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <label className="block">
                                <span className="text-xs text-gray-600 dark:text-gray-400">Date</span>
                                <input
                                  type="text"
                                  value={item.date || ''}
                                  onChange={(e) => updateItemField('date', e.target.value)}
                                  className="input w-full mt-1"
                                />
                              </label>
                              <label className="block">
                                <span className="text-xs text-gray-600 dark:text-gray-400">Description</span>
                                <input
                                  type="text"
                                  value={item.description || ''}
                                  onChange={(e) => updateItemField('description', e.target.value)}
                                  className="input w-full mt-1"
                                />
                              </label>
                            </div>
                          </div>
                        )}

                        {(section.type === 'interests' || section.type === 'hobbies') && (
                          <label className="block">
                            <span className="text-xs text-gray-600 dark:text-gray-400">Name</span>
                            <input
                              type="text"
                              value={item.name || ''}
                              onChange={(e) => updateItemField('name', e.target.value)}
                              className="input w-full mt-1"
                              placeholder="e.g. Photography"
                            />
                          </label>
                        )}

                        {section.type !== 'education' &&
                         section.type !== 'workExperience' &&
                         section.type !== 'skills' &&
                         section.type !== 'projects' &&
                         section.type !== 'certifications' &&
                         section.type !== 'awards' &&
                         section.type !== 'interests' &&
                         section.type !== 'hobbies' && (
                          <div className="space-y-3">
                            <label className="block">
                              <span className="text-xs text-gray-600 dark:text-gray-400">Title</span>
                              <input
                                type="text"
                                value={item.title || ''}
                                onChange={(e) => updateItemField('title', e.target.value)}
                                className="input w-full mt-1"
                              />
                            </label>
                            <label className="block">
                              <span className="text-xs text-gray-600 dark:text-gray-400">Description</span>
                              <textarea
                                value={item.description || ''}
                                onChange={(e) => updateItemField('description', e.target.value)}
                                className="textarea w-full mt-1"
                                rows={2}
                              />
                            </label>
                          </div>
                        )}
                      </div>
                    );
                  })}

                  <div className="mt-4 pt-3 border-t border-gray-200 dark:border-gray-800 flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        const next = [...(form.sections || [])];
                        const defaultItem = getDefaultSection(section.type).content[0];
                        next[idx].content.push(defaultItem);
                        setForm((prev) => ({ ...prev, sections: next }));
                      }}
                      className="btn-secondary text-xs px-3 py-1.5"
                    >
                      Add Entry
                    </button>
                  </div>
                </div>
              ))}

              {!(form.sections || []).length && (
                <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-6 text-center text-sm text-gray-500 dark:bg-gray-950 dark:border-gray-700">
                  Select a category from the dropdown to start adding optional resume sections.
                </div>
              )}
            </div>

            <div className="mt-4">
              <h3 className="text-lg font-semibold mb-2">Projects</h3>
              {(form.projects || []).map((p, idx) => (
                <div key={idx} className="mb-3 border border-gray-200 rounded-2xl bg-gray-50 dark:bg-gray-900 dark:border-gray-700 p-4">
                  <div className="flex items-center justify-between mb-3 gap-3">
                    <div>
                      <h4 className="font-semibold text-gray-900 dark:text-white">Project {idx + 1}</h4>
                      <p className="text-xs text-gray-500">Add a project that showcases results and technologies.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const next = [...(form.projects || [])];
                        next.splice(idx, 1);
                        setForm((prev) => ({ ...prev, projects: next }));
                      }}
                      className="btn-ghost"
                    >
                      Remove
                    </button>
                  </div>
                  <label className="block">
                    <span className="text-sm text-gray-700 dark:text-gray-300">Project name</span>
                    <input
                      value={p.name || ''}
                      onChange={(e) => {
                        const next = [...(form.projects || [])];
                        next[idx] = { ...next[idx], name: e.target.value };
                        setForm((prev) => ({ ...prev, projects: next }));
                      }}
                      className="input w-full mt-2"
                    />
                  </label>
                  <label className="block mt-3">
                    <span className="text-sm text-gray-700 dark:text-gray-300">Technologies (comma separated)</span>
                    <input
                      value={p.tech || ''}
                      onChange={(e) => {
                        const next = [...(form.projects || [])];
                        next[idx] = { ...next[idx], tech: e.target.value };
                        setForm((prev) => ({ ...prev, projects: next }));
                      }}
                      className="input w-full mt-2"
                    />
                  </label>
                  <label className="block mt-3">
                    <span className="text-sm text-gray-700 dark:text-gray-300">Short summary</span>
                    <textarea
                      value={p.summary || ''}
                      onChange={(e) => {
                        const next = [...(form.projects || [])];
                        next[idx] = { ...next[idx], summary: e.target.value };
                        setForm((prev) => ({ ...prev, projects: next }));
                      }}
                      className="textarea w-full mt-2"
                      rows={3}
                    />
                  </label>
                </div>
              ))}

              <button type="button" onClick={() => setForm(prev => ({ ...prev, projects: [...(prev.projects || []), { name: '', tech: '', summary: '' }] }))} className="btn-secondary">
                Add project
              </button>
            </div>
          </div>

          <div className="card space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-semibold">AI Assistant</h2>
              <span className="text-sm text-gray-500">Use AI to improve copy</span>
            </div>

            <div className="grid gap-4">
              <div className="grid gap-2">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Generate summary</span>
                  <button
                    onClick={handleGenerateSummary}
                    className="btn-secondary"
                    type="button"
                  >
                    Generate
                  </button>
                </div>
                <p className="text-sm text-gray-500">Create a career summary from your job title and experience level.</p>
              </div>

              <div className="grid gap-2">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Suggest skills</span>
                  <button
                    onClick={handleSuggestSkills}
                    className="btn-secondary"
                    type="button"
                  >
                    Suggest
                  </button>
                </div>
                <div className="text-sm text-gray-500">Get role-driven skill suggestions you can add to your resume.</div>
                {aiResults.skills.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {aiResults.skills.map((skill) => (
                      <button
                        type="button"
                        key={skill}
                        onClick={() => {
                          const nextSkills = Array.from(new Set([...skillList, skill]));
                          setForm((prev) => ({ ...prev, skills: nextSkills.join(', ') }));
                        }}
                        className="badge-primary cursor-pointer"
                      >
                        {skill}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid gap-2">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Enhance bullet point</span>
                  <button
                    onClick={handleEnhanceBullet}
                    className="btn-secondary"
                    type="button"
                  >
                    Improve
                  </button>
                </div>
                <textarea
                  value={form.bulletPoint}
                  onChange={handleChange('bulletPoint')}
                  className="textarea w-full mt-2"
                  rows={2}
                  placeholder="Designed onboarding flow that..."
                />
                {aiResults.enhancedBullet && (
                  <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 text-sm text-gray-800 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100">
                    <p className="font-semibold mb-2">Enhanced result</p>
                    <p>{aiResults.enhancedBullet}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        <aside className="space-y-6">
          <div className="card">
            <h2 className="text-2xl font-semibold mb-4">Template preview</h2>
            {selectedTemplate ? (
              <div ref={viewportRef} className="w-full overflow-hidden flex justify-center items-start p-4 bg-gray-50 dark:bg-gray-900/30 rounded-xl" style={{ minHeight: '300px' }}>
                <div className="relative transition-all duration-200" style={{ width: `${794 * previewScale}px`, height: `${1123 * previewScale}px` }}>
                  <div
                    className={`paper tpl-${form.template} rounded-md`}
                    style={{
                      transform: `scale(${previewScale})`,
                      transformOrigin: 'top left',
                      backgroundColor: selectedTemplate.colors?.background || '#ffffff',
                      color: selectedTemplate.colors?.primary || '#111827',
                      borderColor: selectedTemplate.colors?.accent || '#e5e7eb',
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      width: '794px',
                      minHeight: '1123px',
                      padding: 0, // customized inside renderTemplateBody
                      boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
                      colorScheme: 'light',
                    }}
                  >
                    {renderTemplateBody()}
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-gray-600 dark:text-gray-400">Select a template to preview the styling.</p>
            )}
          </div>

          <div className="card">
            <h2 className="text-2xl font-semibold mb-4">Available templates</h2>
            <TemplateGallery
              templates={templates}
              onUseTemplate={(slug) => setForm((prev) => ({ ...prev, template: slug }))}
            />
          </div>
        </aside>
      </div>
    </div>
  );
}
