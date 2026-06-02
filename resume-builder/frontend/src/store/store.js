import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import axios from '../utils/api';

const API_URL =
  import.meta.env.VITE_API_URL ||
  import.meta.env.REACT_APP_API_URL ||
  'http://localhost:5000/api';

export const useAuthStore = create(
  immer((set) => ({
    user: null,
    accessToken: localStorage.getItem('accessToken'),
    refreshToken: localStorage.getItem('refreshToken'),
    isLoading: false,
    error: null,

    setUser: (user) => set({ user }),
    setTokens: (accessToken, refreshToken) => {
      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('refreshToken', refreshToken);
      set({ accessToken, refreshToken });
    },

    signup: async (email, password, firstName, lastName) => {
      set({ isLoading: true, error: null });
      try {
        const response = await axios.post(`${API_URL}/auth/signup`, {
          email,
          password,
          firstName,
          lastName,
        });
        set({ user: response.data.user });
        set((state) => {
          state.accessToken = response.data.accessToken;
          state.refreshToken = response.data.refreshToken;
        });
        localStorage.setItem('accessToken', response.data.accessToken);
        localStorage.setItem('refreshToken', response.data.refreshToken);
        return response.data;
      } catch (error) {
        set({ error: error.response?.data?.error || 'Signup failed' });
        throw error;
      } finally {
        set({ isLoading: false });
      }
    },

    login: async (email, password) => {
      set({ isLoading: true, error: null });
      try {
        const response = await axios.post(`${API_URL}/auth/login`, {
          email,
          password,
        });
        set({ user: response.data.user });
        set((state) => {
          state.accessToken = response.data.accessToken;
          state.refreshToken = response.data.refreshToken;
        });
        localStorage.setItem('accessToken', response.data.accessToken);
        localStorage.setItem('refreshToken', response.data.refreshToken);
        return response.data;
      } catch (error) {
        set({ error: error.response?.data?.error || 'Login failed' });
        throw error;
      } finally {
        set({ isLoading: false });
      }
    },

    logout: () => {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      set({ user: null, accessToken: null, refreshToken: null });
    },

    getProfile: async () => {
      try {
        const response = await axios.get(`${API_URL}/auth/profile`);
        set({ user: response.data });
        return response.data;
      } catch (error) {
        set({ error: error.response?.data?.error || 'Failed to get profile' });
        throw error;
      }
    },
  }))
);

export const useResumeStore = create(
  immer((set, get) => ({
    resumes: [],
    templates: [],
    currentResume: null,
    isLoading: false,
    error: null,

    createResume: async (title, template, content = {}) => {
      set({ isLoading: true, error: null });
      try {
        const response = await axios.post(`${API_URL}/resumes`, {
          title,
          template,
          content,
        });
        set((state) => {
          state.resumes.push(response.data.resume);
          state.currentResume = response.data.resume;
        });
        return response.data.resume;
      } catch (error) {
        set({ error: error.response?.data?.error || 'Failed to create resume' });
        throw error;
      } finally {
        set({ isLoading: false });
      }
    },

    getResumes: async (page = 1) => {
      set({ isLoading: true, error: null });
      try {
        const response = await axios.get(`${API_URL}/resumes`, {
          params: { page },
        });
        set({ resumes: response.data.resumes });
        return response.data;
      } catch (error) {
        set({ error: error.response?.data?.error || 'Failed to fetch resumes' });
        throw error;
      } finally {
        set({ isLoading: false });
      }
    },

    getTemplates: async () => {
      set({ isLoading: true, error: null });
      try {
        const response = await axios.get(`${API_URL}/dashboard/templates`);
        set({ templates: response.data });
        return response.data;
      } catch (error) {
        // Fallback to bundled templates data when backend is unavailable
        try {
          const local = await import('../data/templates.json');
          set({ templates: local.default || local });
          return local.default || local;
        } catch (e) {
          set({ error: error.response?.data?.error || 'Failed to fetch templates' });
          throw error;
        }
      } finally {
        set({ isLoading: false });
      }
    },

    getResumeById: async (id) => {
      set({ isLoading: true, error: null });
      try {
        const response = await axios.get(`${API_URL}/resumes/${id}`);
        set({ currentResume: response.data });
        return response.data;
      } catch (error) {
        set({ error: error.response?.data?.error || 'Failed to fetch resume' });
        throw error;
      } finally {
        set({ isLoading: false });
      }
    },

    updateResume: async (id, updates) => {
      set({ isLoading: true, error: null });
      try {
        const response = await axios.put(`${API_URL}/resumes/${id}`, updates);
        set((state) => {
          state.currentResume = response.data.resume;
          const index = state.resumes.findIndex(r => r.id === id);
          if (index !== -1) {
            state.resumes[index] = response.data.resume;
          }
        });
        return response.data.resume;
      } catch (error) {
        set({ error: error.response?.data?.error || 'Failed to update resume' });
        throw error;
      } finally {
        set({ isLoading: false });
      }
    },

    deleteResume: async (id) => {
      set({ isLoading: true, error: null });
      try {
        await axios.delete(`${API_URL}/resumes/${id}`);
        set((state) => {
          state.resumes = state.resumes.filter(r => r.id !== id);
          if (state.currentResume?.id === id) {
            state.currentResume = null;
          }
        });
      } catch (error) {
        set({ error: error.response?.data?.error || 'Failed to delete resume' });
        throw error;
      } finally {
        set({ isLoading: false });
      }
    },

    downloadResume: async (id) => {
      try {
        const response = await axios.get(`${API_URL}/resumes/${id}/download`, {
          responseType: 'blob',
        });
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', 'resume.pdf');
        document.body.appendChild(link);
        link.click();
        link.parentElement.removeChild(link);
      } catch (error) {
        set({ error: 'Failed to download resume' });
        throw error;
      }
    },
  }))
);

export const useATSStore = create(
  immer((set) => ({
    atsScores: [],
    currentScore: null,
    isLoading: false,
    error: null,

    analyzeResume: async (resumeId, jobDescription) => {
      set({ isLoading: true, error: null });
      try {
        const response = await axios.post(`${API_URL}/ats/analyze`, {
          resumeId,
          jobDescription,
        });
        set({ currentScore: response.data });
        return response.data;
      } catch (error) {
        set({ error: error.response?.data?.error || 'Failed to analyze resume' });
        throw error;
      } finally {
        set({ isLoading: false });
      }
    },

    uploadAndAnalyze: async (file, jobDescription = '') => {
      set({ isLoading: true, error: null });
      try {
        const formData = new FormData();
        formData.append('resume', file);
        if (jobDescription) formData.append('jobDescription', jobDescription);

        const response = await axios.post(`${API_URL}/ats/upload-and-analyze`, formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });
        return response.data;
      } catch (error) {
        set({ error: error.response?.data?.error || 'Failed to upload and analyze' });
        throw error;
      } finally {
        set({ isLoading: false });
      }
    },

    compareWithJobDescription: async (resumeId, jobDescription) => {
      set({ isLoading: true, error: null });
      try {
        const response = await axios.post(`${API_URL}/ats/compare/${resumeId}`, {
          jobDescription,
        });
        return response.data;
      } catch (error) {
        set({ error: error.response?.data?.error || 'Failed to compare' });
        throw error;
      } finally {
        set({ isLoading: false });
      }
    },
  }))
);

export const useAIStore = create((set) => ({
  isLoading: false,
  error: null,

  generateSummary: async (jobTitle, experienceLevel, skills) => {
    set({ isLoading: true, error: null });
    try {
      const response = await axios.post(`${API_URL}/ai/generate-summary`, {
        jobTitle,
        experienceLevel,
        skills,
      });
      return response.data.summary;
    } catch (error) {
      set({ error: error.response?.data?.error || 'Failed to generate summary' });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  generateExperience: async (jobTitle, company, responsibilities) => {
    set({ isLoading: true, error: null });
    try {
      const response = await axios.post(`${API_URL}/ai/generate-experience`, {
        jobTitle,
        company,
        responsibilities,
      });
      return response.data.description;
    } catch (error) {
      set({ error: error.response?.data?.error || 'Failed to generate description' });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  suggestSkills: async (jobTitle, experienceLevel, jobDescription = '', existingSkills = []) => {
    set({ isLoading: true, error: null });
    try {
      const response = await axios.post(`${API_URL}/ai/suggest-skills`, {
        jobTitle,
        experienceLevel,
        jobDescription,
        existingSkills,
      });
      return response.data.suggestions;
    } catch (error) {
      set({ error: error.response?.data?.error || 'Failed to suggest skills' });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  enhanceBulletPoint: async (bulletPoint) => {
    set({ isLoading: true, error: null });
    try {
      const response = await axios.post(`${API_URL}/ai/enhance-bullet`, {
        bulletPoint,
      });
      return response.data.enhanced;
    } catch (error) {
      set({ error: error.response?.data?.error || 'Failed to enhance bullet' });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },
}));

export const useDashboardStore = create((set) => ({
  stats: null,
  isLoading: false,
  error: null,

  getDashboardStats: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await axios.get(`${API_URL}/dashboard/stats`);
      set({ stats: response.data });
      return response.data;
    } catch (error) {
      set({ error: error.response?.data?.error || 'Failed to fetch stats' });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },
}));
