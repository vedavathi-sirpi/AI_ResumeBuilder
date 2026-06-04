import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './styles/globals.css';

// Pages
import LandingPage from './pages/LandingPage';
import SignupPage from './pages/SignupPage';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import ResumeEditorPage from './pages/ResumeEditorPage';
import ATSAnalyzerPage from './pages/ATSAnalyzerPage';
import UploadResumePage from './pages/UploadResumePage';
import NotFoundPage from './pages/NotFoundPage';

// Components
import PrivateRoute from './components/PrivateRoute';
import RefreshRedirect from './components/RefreshRedirect';
import Header from './components/Header';
import Footer from './components/Footer';

// Store
import { useAuthStore } from './store/store';

export default function App() {
  const { getProfile, accessToken } = useAuthStore();

  useEffect(() => {
    if (accessToken) {
      getProfile().catch(() => {
        // Handle error silently
      });
    }
  }, [accessToken, getProfile]);

  return (
    <BrowserRouter>
      <div className="flex flex-col min-h-screen">
        <Header />
        <RefreshRedirect />
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/login" element={<LoginPage />} />

            <Route
              path="/dashboard"
              element={
                <PrivateRoute>
                  <DashboardPage />
                </PrivateRoute>
              }
            />

            <Route
              path="/editor/:id"
              element={
                <PrivateRoute>
                  <ResumeEditorPage />
                </PrivateRoute>
              }
            />

            <Route
              path="/ats-analyzer"
              element={
                <PrivateRoute>
                  <ATSAnalyzerPage />
                </PrivateRoute>
              }
            />

            <Route
              path="/upload-resume"
              element={
                <PrivateRoute>
                  <UploadResumePage />
                </PrivateRoute>
              }
            />

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>
        <Footer />
      </div>
      <ToastContainer position="top-right" />
    </BrowserRouter>
  );
}
