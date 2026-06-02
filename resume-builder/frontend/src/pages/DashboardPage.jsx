import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiPlus, FiDownload, FiTrash2, FiEdit2 } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { useDashboardStore, useResumeStore } from '../store/store';
import { formatDate } from '../utils/helpers';

export default function DashboardPage() {
  const { getDashboardStats, stats } = useDashboardStore();
  const { getResumes, resumes, deleteResume } = useResumeStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        await Promise.all([getDashboardStats(), getResumes()]);
      } catch (error) {
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const handleDeleteResume = async (id) => {
    if (!window.confirm('Are you sure you want to delete this resume?')) {
      return;
    }

    try {
      await deleteResume(id);
      await getResumes();
      toast.success('Resume deleted successfully');
    } catch (error) {
      toast.error('Unable to delete resume');
    }
  };

  if (loading) {
    return <div className="max-w-7xl mx-auto px-4 py-12">Loading...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
        <Link
          to="/editor/new"
          className="btn-primary inline-flex items-center justify-center gap-2 transition-all shadow-sm shadow-blue-500/10"
        >
          <FiPlus className="w-5 h-5 shrink-0" />
          <span>New Resume</span>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <div className="card text-center">
          <p className="text-gray-600 dark:text-gray-400 text-sm font-medium">Total Resumes</p>
          <p className="text-4xl font-bold text-blue-600 mt-2">{stats?.stats?.totalResumes || 0}</p>
        </div>
        <div className="card text-center">
          <p className="text-gray-600 dark:text-gray-400 text-sm font-medium">Avg ATS Score</p>
          <p className="text-4xl font-bold text-blue-600 mt-2">
            {stats?.stats?.averageAtsScore || 0}
          </p>
        </div>
        <div className="card text-center">
          <p className="text-gray-600 dark:text-gray-400 text-sm font-medium">Downloads</p>
          <p className="text-4xl font-bold text-blue-600 mt-2">
            {stats?.stats?.totalDownloads || 0}
          </p>
        </div>
      </div>

      {/* Recent Resumes */}
      <div className="card">
        <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">Your Resumes</h2>

        {resumes && resumes.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="text-left py-3 px-4 font-semibold text-gray-900 dark:text-white">
                    Title
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-900 dark:text-white">
                    Template
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-900 dark:text-white">
                    ATS Score
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-900 dark:text-white">
                    Modified
                  </th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-900 dark:text-white">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {resumes.map((resume) => (
                  <tr
                    key={resume.id}
                    className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800/50"
                  >
                    <td className="py-4 px-4 text-gray-900 dark:text-white">{resume.title}</td>
                    <td className="py-4 px-4 text-gray-600 dark:text-gray-400 capitalize">
                      {resume.template}
                    </td>
                    <td className="py-4 px-4">
                      <span className="badge-primary">{resume.atsScore || 0}</span>
                    </td>
                    <td className="py-4 px-4 text-gray-600 dark:text-gray-400">
                      {formatDate(resume.updatedAt)}
                    </td>
                    <td className="py-4 px-4 text-right">
                      <div className="flex gap-2 justify-end items-center">
                        <Link
                          to={`/editor/${resume.id}`}
                          className="inline-flex items-center justify-center p-2 hover:bg-blue-100 dark:hover:bg-blue-900 rounded-lg text-blue-600 transition-colors"
                          title="Edit Resume"
                        >
                          <FiEdit2 className="w-4 h-4 shrink-0" />
                        </Link>
                        <button
                          onClick={() => handleDeleteResume(resume.id)}
                          className="inline-flex items-center justify-center p-2 hover:bg-red-100 dark:hover:bg-red-900 rounded-lg text-red-600 transition-colors"
                          title="Delete Resume"
                        >
                          <FiTrash2 className="w-4 h-4 shrink-0" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-600 dark:text-gray-400 mb-4">No resumes yet</p>
            <Link to="/editor/new" className="btn-primary">
              Create Your First Resume
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
