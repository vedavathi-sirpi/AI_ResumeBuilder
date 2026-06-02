import React from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiCheck, FiZap, FiBarChart2, FiShield } from 'react-icons/fi';
import { useAuthStore } from '../store/store';

export default function LandingPage() {
  const { accessToken } = useAuthStore();

  const features = [
    {
      icon: <FiZap className="w-6 h-6" />,
      title: 'AI-Powered Content',
      description:
        'Generate professional summaries, job descriptions, and achievements with AI assistance.',
    },
    {
      icon: <FiBarChart2 className="w-6 h-6" />,
      title: 'ATS Optimization',
      description:
        'Get ATS scores, identify missing keywords, and receive actionable improvement suggestions.',
    },
    {
      icon: <FiShield className="w-6 h-6" />,
      title: 'Multiple Templates',
      description: 'Choose from 6+ professionally designed templates that are ATS-friendly.',
    },
  ];

  const pricing = [
    {
      name: 'Free',
      price: '0',
      features: ['1 Resume', 'Basic Templates', 'ATS Score (Limited)', 'PDF Download'],
    },
    {
      name: 'Premium',
      price: '9.99',
      features: [
        'Unlimited Resumes',
        'All Templates',
        'Full ATS Analysis',
        'Job Description Matching',
        'AI Content Generation',
        'Priority Support',
      ],
      highlighted: true,
    },
    {
      name: 'Enterprise',
      price: '29.99',
      features: [
        'Everything in Premium',
        'LinkedIn Optimizer',
        'Cover Letter Generator',
        'Interview Prep',
        'Team Collaboration',
        'Advanced Analytics',
      ],
    },
  ];

  return (
    <div className="bg-gradient-to-b from-white to-gray-50 dark:from-gray-950 dark:to-gray-900">
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-16">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 dark:text-white mb-6">
            Build Your Perfect Resume
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-blue-800">
              with AI Power
            </span>
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto mb-8">
            Create ATS-optimized resumes, get AI-powered suggestions, and land more interviews with
            Resume Builder.
          </p>
          <div className="flex gap-4 justify-center">
            {accessToken ? (
              <>
                <Link
                  to="/editor/new"
                  className="inline-flex items-center justify-center px-8 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-all duration-200 gap-2 shadow-md shadow-blue-500/10 hover:shadow-blue-500/20"
                >
                  <span>Create Resume</span>
                  <FiArrowRight className="w-5 h-5 shrink-0" />
                </Link>
                <Link
                  to="/dashboard"
                  className="px-8 py-3 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-lg font-semibold hover:bg-gray-100 dark:hover:bg-gray-700 transition border border-gray-200 dark:border-gray-700"
                >
                  Go to Dashboard
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/signup"
                  className="inline-flex items-center justify-center px-8 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-all duration-200 gap-2 shadow-md shadow-blue-500/10 hover:shadow-blue-500/20"
                >
                  <span>Get Started Free</span>
                  <FiArrowRight className="w-5 h-5 shrink-0" />
                </Link>
                <Link
                  to="/login"
                  className="px-8 py-3 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-lg font-semibold hover:bg-gray-100 dark:hover:bg-gray-700 transition border border-gray-200 dark:border-gray-700"
                >
                  Sign In
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 md:grid-cols-3 gap-6 mb-20">
          <div className="text-center">
            <p className="text-3xl font-bold text-blue-600">10K+</p>
            <p className="text-gray-600 dark:text-gray-400">Resumes Created</p>
          </div>
          <div className="text-center">
            <p className="text-3xl font-bold text-blue-600">95%</p>
            <p className="text-gray-600 dark:text-gray-400">Satisfaction Rate</p>
          </div>
          <div className="text-center">
            <p className="text-3xl font-bold text-blue-600">50K+</p>
            <p className="text-gray-600 dark:text-gray-400">Users</p>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <h2 className="text-4xl font-bold text-center mb-12 text-gray-900 dark:text-white">
          Powerful Features
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div key={index} className="card flex flex-col items-start text-left">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 mb-6 shadow-sm border border-blue-100/50 dark:border-blue-950/50 shrink-0">
                {feature.icon}
              </div>
              <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">
                {feature.title}
              </h3>
              <p className="text-gray-600 dark:text-gray-400">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20" id="pricing">
        <h2 className="text-4xl font-bold text-center mb-12 text-gray-900 dark:text-white">
          Flexible Pricing
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {pricing.map((plan, index) => (
            <div
              key={index}
              className={`rounded-xl border-2 p-8 transition transform hover:scale-105 ${
                plan.highlighted
                  ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/20'
                  : 'border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900'
              }`}
            >
              {plan.highlighted && (
                <div className="bg-blue-600 text-white px-3 py-1 rounded-full text-sm font-semibold mb-4 w-fit">
                  Most Popular
                </div>
              )}
              <h3 className="text-2xl font-bold mb-2 text-gray-900 dark:text-white">{plan.name}</h3>
              <p className="text-4xl font-bold mb-6 text-gray-900 dark:text-white">
                ${plan.price}
                <span className="text-lg text-gray-600 dark:text-gray-400">/month</span>
              </p>
              <ul className="space-y-3 mb-6">
                {plan.features.map((feature, i) => (
                  <li key={i} className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                    <FiCheck className="text-green-500" />
                    {feature}
                  </li>
                ))}
              </ul>
              <button
                className={`w-full py-3 rounded-lg font-semibold transition ${
                  plan.highlighted
                    ? 'bg-blue-600 text-white hover:bg-blue-700'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white hover:bg-gray-200 dark:hover:bg-gray-700'
                }`}
              >
                Get Started
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <h2 className="text-4xl font-bold mb-6 text-gray-900 dark:text-white">
          Ready to Create Your Resume?
        </h2>
        <p className="text-xl text-gray-600 dark:text-gray-300 mb-8">
          Join thousands of professionals who have landed their dream jobs with our AI-powered
          resume builder.
        </p>
        <Link
          to={accessToken ? '/editor/new' : '/signup'}
          className="inline-flex items-center justify-center px-8 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-all duration-200 gap-2 shadow-lg shadow-blue-500/20"
        >
          <span>Start Building Now</span>
          <FiArrowRight className="w-5 h-5 shrink-0" />
        </Link>
      </section>
    </div>
  );
}
