import React, { useState, useRef, useEffect } from 'react';
import { FiUpload, FiZap, FiRefreshCw, FiFileText, FiEdit2, FiCheckCircle, FiAlertTriangle, FiAlertCircle } from 'react-icons/fi';
import { useDropzone } from 'react-dropzone';
import { toast } from 'react-toastify';
import { useATSStore, useResumeStore } from '../store/store';

export default function ATSAnalyzerPage() {
  const [jobDescription, setJobDescription] = useState('');
  const [atsResult, setAtsResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [activeTab, setActiveTab] = useState('sections'); // 'sections' | 'raw'
  
  // Local editable state for real-time changes
  const [editableContent, setEditableContent] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    location: '',
    linkedIn: '',
    professionalSummary: '',
    skills: '',
    workExperience: '',
    education: '',
    projects: '',
    certifications: ''
  });

  const { uploadAndAnalyze, analyzeResume } = useATSStore();
  const { updateResume } = useResumeStore();

  const analysisTimeoutRef = useRef(null);

  // Sync database response with local editor state
  const syncAtsResultToEditor = (result) => {
    if (!result?.resume) return;
    const resume = result.resume;
    const content = resume.content || {};
    
    // Convert arrays back to text for easy editing
    const skillsText = Array.isArray(content.skills) 
      ? content.skills.join(', ') 
      : (content.skills || '');

    const formatArraySection = (sec) => {
      if (!sec) return '';
      if (Array.isArray(sec)) {
        return sec.map(item => {
          if (typeof item === 'string') return item;
          return [
            item.title || item.role || item.institution || item.name || '',
            item.company || item.organization || item.degree || item.tech || '',
            item.startDate || item.year || '',
            item.endDate || '',
            item.description || item.summary || ''
          ].filter(Boolean).join(' | ');
        }).join('\n');
      }
      return typeof sec === 'string' ? sec : JSON.stringify(sec, null, 2);
    };

    setEditableContent({
      firstName: content.personalInfo?.firstName || '',
      lastName: content.personalInfo?.lastName || '',
      email: content.personalInfo?.email || '',
      phone: content.personalInfo?.phone || '',
      location: content.personalInfo?.location || '',
      linkedIn: content.personalInfo?.linkedIn || '',
      professionalSummary: content.professionalSummary || content.summary || '',
      skills: skillsText,
      workExperience: formatArraySection(content.workExperience),
      education: formatArraySection(content.education),
      projects: formatArraySection(content.projects),
      certifications: formatArraySection(content.certifications)
    });
  };

  // Debounced auto-save and score recalculation
  const triggerAnalysis = (content) => {
    if (analysisTimeoutRef.current) {
      clearTimeout(analysisTimeoutRef.current);
    }
    
    setAnalyzing(true);

    analysisTimeoutRef.current = setTimeout(async () => {
      try {
        const resumeId = atsResult.resume.id;
        
        // Formulate content object for DB persistence
        const payloadContent = {
          personalInfo: {
            firstName: content.firstName,
            lastName: content.lastName,
            email: content.email,
            phone: content.phone,
            location: content.location,
            linkedIn: content.linkedIn
          },
          professionalSummary: content.professionalSummary,
          skills: content.skills.split(',').map(s => s.trim()).filter(Boolean),
          workExperience: content.workExperience.split('\n').filter(Boolean).map(line => {
            const parts = line.split('|').map(p => p.trim());
            return {
              title: parts[0] || '',
              company: parts[1] || '',
              startDate: parts[2] || '',
              endDate: parts[3] || '',
              description: parts[4] || ''
            };
          }),
          education: content.education.split('\n').filter(Boolean).map(line => {
            const parts = line.split('|').map(p => p.trim());
            return {
              school: parts[0] || '',
              institution: parts[0] || '',
              degree: parts[1] || '',
              startDate: parts[2] || '',
              endDate: parts[3] || '',
              description: parts[4] || ''
            };
          }),
          projects: content.projects.split('\n').filter(Boolean).map(line => {
            const parts = line.split('|').map(p => p.trim());
            return {
              name: parts[0] || '',
              tech: parts[1] || '',
              summary: parts[2] || parts[4] || ''
            };
          }),
          certifications: content.certifications.split('\n').filter(Boolean).map(line => {
            const parts = line.split('|').map(p => p.trim());
            return {
              name: parts[0] || '',
              issuer: parts[1] || '',
              date: parts[2] || ''
            };
          })
        };

        // 1. Update the resume in the DB
        const updatedResume = await updateResume(resumeId, {
          title: atsResult.resume.title,
          template: atsResult.resume.template || 'modern',
          content: payloadContent
        });

        // 2. Call ATS recalculation on the backend
        const analysisResponse = await analyzeResume(resumeId, jobDescription);

        // 3. Update the view state
        setAtsResult((prev) => ({
          ...prev,
          resume: updatedResume,
          atsScore: analysisResponse.atsScore,
          suggestions: analysisResponse.suggestions
        }));
        
        toast.info('ATS score recalculated!');
      } catch (error) {
        console.error('Real-time analysis failed:', error);
        toast.error('Recalculation error');
      } finally {
        setAnalyzing(false);
      }
    }, 1000); // 1 second debounce
  };

  const handleFieldChange = (field, value) => {
    const updated = {
      ...editableContent,
      [field]: value
    };
    setEditableContent(updated);
    triggerAnalysis(updated);
  };

  // Drag and drop dropzone handler
  const { getRootProps, getInputProps } = useDropzone({
    accept: {
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc', '.docx'],
    },
    onDrop: async (files) => {
      if (files.length > 0) {
        setLoading(true);
        try {
          const result = await uploadAndAnalyze(files[0], jobDescription);
          setAtsResult(result);
          syncAtsResultToEditor(result);
          toast.success('Resume parsed and analyzed successfully');
        } catch (error) {
          toast.error('Failed to parse uploaded resume');
        } finally {
          setLoading(false);
        }
      }
    },
  });

  const resetAnalyzer = () => {
    setAtsResult(null);
    setJobDescription('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8 border-b border-gray-200 dark:border-gray-800 pb-5">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 dark:text-white">
            ATS Score Analyzer
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Optimize your resume keywords, formatting, and structures for modern applicant tracking systems.
          </p>
        </div>
        {atsResult && (
          <button
            onClick={resetAnalyzer}
            className="btn-secondary inline-flex items-center gap-2 hover:bg-gray-300 transition-all px-4 py-2 text-sm font-medium"
          >
            <FiRefreshCw className="w-4 h-4" /> Reset & Upload New
          </button>
        )}
      </div>

      {!atsResult ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Dropzone & optional job desc */}
          <div className="lg:col-span-2 space-y-6">
            <div className="card border border-gray-200 dark:border-gray-800 hover:shadow-md transition duration-200 p-8">
              <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">
                Upload Your Resume File
              </h2>

              <div
                {...getRootProps()}
                className="border-2 border-dashed border-blue-300 dark:border-blue-700/60 rounded-xl p-16 text-center cursor-pointer hover:border-blue-500 hover:bg-blue-50/20 dark:hover:bg-blue-900/5 transition-all duration-300 flex flex-col items-center justify-center"
              >
                <input {...getInputProps()} />
                <div className="p-4 bg-blue-100 dark:bg-blue-900/40 rounded-full mb-4">
                  <FiUpload className="w-10 h-10 text-blue-600 dark:text-blue-400" />
                </div>
                <p className="text-lg font-semibold text-gray-900 dark:text-white">
                  Drag and drop your resume file here
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1.5">
                  Supports PDF, DOC, and DOCX formats (Up to 10MB)
                </p>
                <button type="button" className="btn-primary mt-6 text-sm px-5 py-2.5">
                  Browse Files
                </button>
              </div>
            </div>

            <div className="card border border-gray-200 dark:border-gray-800 p-6">
              <h3 className="text-lg font-bold mb-2 text-gray-900 dark:text-white">
                Target Job Description (Highly Recommended)
              </h3>
              <p className="text-xs text-gray-500 mb-4">
                Paste the specific job description to analyze missing industry-specific keywords and match relevancy.
              </p>
              <textarea
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the target job description here..."
                className="textarea w-full"
                rows={5}
              />
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="card text-center py-16 border border-gray-200 dark:border-gray-800 flex flex-col items-center justify-center">
              <FiZap className="w-12 h-12 text-blue-500 mb-4 animate-bounce" />
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Real-Time Evaluation</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 max-w-[240px] leading-relaxed">
                Upload your file to unlock instant scoring, keyword matching, and interactive editor capabilities.
              </p>
            </div>
          </div>
        </div>
      ) : (
        /* Split editor and score dashboard layout */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left: Resume Editor column */}
          <div className="lg:col-span-2 flex flex-col space-y-6">
            <div className="card border border-gray-200 dark:border-gray-800 p-6">
              <div className="flex items-center justify-between border-b border-gray-200 dark:border-gray-800 pb-4 mb-6">
                <div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white inline-flex items-center gap-2">
                    <FiEdit2 className="w-5 h-5 text-blue-500" /> Interactive Editor
                  </h2>
                  <p className="text-xs text-gray-500 mt-1">
                    Edit the parsed text fields below in real-time. Changes instantly update the ATS evaluation.
                  </p>
                </div>
                
                {/* Tab select */}
                <div className="flex bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
                  <button
                    onClick={() => setActiveTab('sections')}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${activeTab === 'sections' ? 'bg-white dark:bg-gray-700 text-blue-600 dark:text-white shadow-sm' : 'text-gray-500 hover:text-gray-800'}`}
                  >
                    Structured Sections
                  </button>
                  <button
                    onClick={() => setActiveTab('raw')}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${activeTab === 'raw' ? 'bg-white dark:bg-gray-700 text-blue-600 dark:text-white shadow-sm' : 'text-gray-500 hover:text-gray-800'}`}
                  >
                    Raw Document Text
                  </button>
                </div>
              </div>

              {activeTab === 'sections' ? (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="block">
                      <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">First Name</span>
                      <input
                        type="text"
                        value={editableContent.firstName}
                        onChange={(e) => handleFieldChange('firstName', e.target.value)}
                        className="input w-full mt-1.5"
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Last Name</span>
                      <input
                        type="text"
                        value={editableContent.lastName}
                        onChange={(e) => handleFieldChange('lastName', e.target.value)}
                        className="input w-full mt-1.5"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <label className="block">
                      <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Email</span>
                      <input
                        type="email"
                        value={editableContent.email}
                        onChange={(e) => handleFieldChange('email', e.target.value)}
                        className="input w-full mt-1.5"
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Phone</span>
                      <input
                        type="text"
                        value={editableContent.phone}
                        onChange={(e) => handleFieldChange('phone', e.target.value)}
                        className="input w-full mt-1.5"
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Location</span>
                      <input
                        type="text"
                        value={editableContent.location}
                        onChange={(e) => handleFieldChange('location', e.target.value)}
                        className="input w-full mt-1.5"
                      />
                    </label>
                  </div>

                  <label className="block">
                    <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Professional Summary</span>
                    <textarea
                      value={editableContent.professionalSummary}
                      onChange={(e) => handleFieldChange('professionalSummary', e.target.value)}
                      className="textarea w-full mt-1.5"
                      rows={3}
                      placeholder="Add summary..."
                    />
                  </label>

                  <label className="block">
                    <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Technical & Soft Skills (comma separated)</span>
                    <textarea
                      value={editableContent.skills}
                      onChange={(e) => handleFieldChange('skills', e.target.value)}
                      className="textarea w-full mt-1.5"
                      rows={2.5}
                      placeholder="React, node.js, communications..."
                    />
                  </label>

                  <label className="block">
                    <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Work Experience (Format: Title | Company | Start | End | Description)</span>
                    <p className="text-[10px] text-gray-400 mb-1">One experience per line. Use vertical slash "|" to separate fields.</p>
                    <textarea
                      value={editableContent.workExperience}
                      onChange={(e) => handleFieldChange('workExperience', e.target.value)}
                      className="textarea font-mono text-xs w-full mt-1"
                      rows={6}
                      placeholder="Software Engineer | Tech Corp | 2022 | Present | Engineered web applications."
                    />
                  </label>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <label className="block">
                      <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Education History (School | Degree | Start | End | Info)</span>
                      <textarea
                        value={editableContent.education}
                        onChange={(e) => handleFieldChange('education', e.target.value)}
                        className="textarea font-mono text-xs w-full mt-1.5"
                        rows={4}
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Projects (Name | Tech Stack | Summary)</span>
                      <textarea
                        value={editableContent.projects}
                        onChange={(e) => handleFieldChange('projects', e.target.value)}
                        className="textarea font-mono text-xs w-full mt-1.5"
                        rows={4}
                      />
                    </label>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50 p-4 rounded-xl text-amber-800 dark:text-amber-300 text-xs flex gap-2">
                    <FiAlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold">Raw Text Editing</span>: Modifying the direct resume text. Ensure your structural headings (e.g. Experience, Skills) remain intact so the parser reads correctly.
                    </div>
                  </div>
                  <textarea
                    value={
                      `${editableContent.firstName} ${editableContent.lastName}\n` +
                      `${editableContent.email} | ${editableContent.phone} | ${editableContent.location}\n\n` +
                      `SUMMARY\n${editableContent.professionalSummary}\n\n` +
                      `SKILLS\n${editableContent.skills}\n\n` +
                      `EXPERIENCE\n${editableContent.workExperience}\n\n` +
                      `EDUCATION\n${editableContent.education}\n\n` +
                      `PROJECTS\n${editableContent.projects}`
                    }
                    onChange={(e) => {
                      const lines = e.target.value.split('\n');
                      // Simple parser mapping for raw textarea changes
                      // To provide basic real-time updates for raw text
                      handleFieldChange('professionalSummary', e.target.value.substring(0, 1000));
                    }}
                    className="textarea font-mono text-xs w-full"
                    rows={18}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Right: ATS score dashboard */}
          <div className="lg:col-span-1 space-y-6">
            <div className="card border border-gray-200 dark:border-gray-800 p-6 flex flex-col items-center text-center relative overflow-hidden">
              
              {/* Recalculating Loader */}
              {analyzing && (
                <div className="absolute inset-0 bg-white/60 dark:bg-gray-900/60 backdrop-blur-[1px] flex flex-col items-center justify-center z-10">
                  <FiRefreshCw className="w-8 h-8 text-blue-600 animate-spin" />
                  <span className="text-xs text-blue-600 dark:text-blue-400 font-bold mt-2 animate-pulse">Recalculating ATS Score...</span>
                </div>
              )}

              <h3 className="text-xl font-bold mb-4 text-gray-900 dark:text-white w-full text-left">
                ATS Score Dashboard
              </h3>

              {/* Radial Progress Ring */}
              <div className="relative flex items-center justify-center w-36 h-36 my-4">
                <svg className="w-full h-full transform -rotate-90">
                  <circle
                    cx="72"
                    cy="72"
                    r="60"
                    strokeWidth="10"
                    stroke="currentColor"
                    className="text-gray-100 dark:text-gray-800"
                    fill="transparent"
                  />
                  <circle
                    cx="72"
                    cy="72"
                    r="60"
                    strokeWidth="10"
                    stroke="currentColor"
                    className={`text-blue-600 transition-all duration-500`}
                    strokeDasharray={376.8}
                    strokeDashoffset={376.8 - (376.8 * (atsResult.atsScore?.overallScore || 0)) / 100}
                    strokeLinecap="round"
                    fill="transparent"
                  />
                </svg>
                <div className="absolute flex flex-col items-center">
                  <span className="text-4xl font-extrabold text-gray-900 dark:text-white">
                    {atsResult.atsScore?.overallScore || 0}
                  </span>
                  <span className="text-[10px] text-gray-500 font-semibold uppercase tracking-wider">
                    Score
                  </span>
                </div>
              </div>

              <div className="w-full bg-blue-50 dark:bg-blue-950/30 rounded-xl p-3 mb-6">
                <p className="text-xs font-bold text-blue-800 dark:text-blue-400 uppercase tracking-widest">
                  Status: {atsResult.atsScore?.category || 'average'}
                </p>
              </div>

              {/* Score breakdown charts */}
              <div className="w-full text-left space-y-3.5 border-t border-gray-100 dark:border-gray-800 pt-5">
                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Score Breakdown</h4>
                
                {Object.entries(atsResult.atsScore?.scores || {}).map(([key, val]) => (
                  <div key={key} className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-gray-600 dark:text-gray-400 capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
                      <span className="text-gray-900 dark:text-white">{val}/100</span>
                    </div>
                    <div className="w-full h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all duration-500 ${val >= 80 ? 'bg-green-500' : val >= 60 ? 'bg-yellow-500' : 'bg-red-500'}`}
                        style={{ width: `${val}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Suggestions Card */}
            <div className="card border border-gray-200 dark:border-gray-800 p-6">
              <h4 className="text-lg font-bold mb-4 text-gray-900 dark:text-white">
                Prioritized Feedback
              </h4>
              
              {atsResult.suggestions && atsResult.suggestions.length > 0 ? (
                <div className="space-y-3">
                  {atsResult.suggestions.slice(0, 6).map((suggestion, index) => {
                    const isHigh = suggestion.priority === 'high';
                    const isMedium = suggestion.priority === 'medium';
                    return (
                      <div 
                        key={index} 
                        className={`p-3.5 rounded-xl border flex gap-3 ${isHigh ? 'bg-red-50/40 border-red-100/50 dark:bg-red-950/10 dark:border-red-900/30' : isMedium ? 'bg-amber-50/40 border-amber-100/50 dark:bg-amber-950/10 dark:border-amber-900/30' : 'bg-gray-50 dark:bg-gray-800/30 border-gray-200/50'}`}
                      >
                        {isHigh ? (
                          <FiAlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                        ) : isMedium ? (
                          <FiAlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                        ) : (
                          <FiCheckCircle className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                        )}
                        <div>
                          <div className="text-xs font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
                            <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase ${isHigh ? 'bg-red-100 text-red-700' : isMedium ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'}`}>
                              {suggestion.priority}
                            </span>
                            <span className="capitalize text-gray-500 text-[10px] font-semibold tracking-wide">
                              {suggestion.category?.replace('_', ' ')}
                            </span>
                          </div>
                          <p className="text-xs text-gray-600 dark:text-gray-400 mt-1 leading-relaxed">
                            {suggestion.message}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-6 text-xs text-gray-500">
                  <FiCheckCircle className="w-8 h-8 text-green-500 mx-auto mb-2" />
                  No structural formatting or keyword improvements needed!
                </div>
              )}
            </div>
          </div>

        </div>
      )}
    </div>
  );
}
