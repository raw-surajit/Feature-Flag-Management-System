import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom';
import './App.css';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import Flags from "./pages/Flags";
import Environments from "./pages/Environments";
import TargetingRules from "./pages/TargetingRules";
import Analytics from "./pages/Analytics";
import AuditLogs from "./pages/AuditLogs";
import ProtectedRoute from './components/ProtectedRoute';

function LandingPage() {
  // Initialize theme from localStorage or default to dark
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('theme') || 'dark';
  });

  const navigate = useNavigate();

  // Apply theme to document and save to localStorage whenever it changes
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prevTheme) =>
      prevTheme === 'dark' ? 'light' : 'dark'
    );
  };

  return (
    <div className="landing-page">

      {/* NAVBAR */}
      <header className="navbar">

        <div className="brand">
          <div className="brand-icon">⚑</div>
          <span>FeatureFlag</span>
        </div>

        <nav className="nav-links">
          <a href="#features">Features</a>
          <a href="#how-it-works">How It Works</a>
          <a href="#technology">Technology</a>
        </nav>

        <div className="nav-actions">

          <button
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label="Toggle Theme"
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>

          <button
            className="dashboard-button"
            onClick={() => navigate('/login')}
          >
            Admin Login →
          </button>
        </div>
      </header>


      {/* HERO SECTION */}
      <main>

        <section className="hero-section">

          <div className="hero-content">

            <div className="hero-badge">
              FEATURE FLAG MANAGEMENT PLATFORM
            </div>

            <h1>
              Control releases.
              <br />
              <span>Ship with confidence.</span>
            </h1>

            <p className="hero-description">
              Manage feature flags, control releases, target users,
              configure rollouts, and monitor evaluation activity
              from one centralized platform.
            </p>

            <div className="hero-actions">

              <button
                className="primary-button"
                onClick={() => navigate('/login')}
              >
                Get Started →
              </button>

              <a
                href="#features"
                className="secondary-button"
              >
                Explore Features
              </a>

            </div>

          </div>


          <div className="hero-visual">

            <div className="dashboard-preview">

              <div className="preview-header">

                <div className="preview-title">
                  Feature Flags
                </div>

                <div className="status-dot">
                  ● Live
                </div>

              </div>

              <div className="preview-environment">
                Environment: <strong>Production</strong>
              </div>


              <div className="flag-row">

                <div>
                  <strong>new_checkout</strong>
                  <span>Boolean flag</span>
                </div>

                <div className="enabled">
                  ON
                </div>

              </div>


              <div className="flag-row">

                <div>
                  <strong>new_dashboard</strong>
                  <span>Percentage rollout</span>
                </div>

                <div className="rollout">
                  75%
                </div>

              </div>


              <div className="flag-row">

                <div>
                  <strong>beta_features</strong>
                  <span>User targeting</span>
                </div>

                <div className="enabled">
                  ON
                </div>

              </div>


              <div className="analytics-preview">

                <div className="analytics-title">
                  Evaluations
                </div>

                <div className="analytics-bars">

                  <span style={{ height: '35%' }}></span>
                  <span style={{ height: '55%' }}></span>
                  <span style={{ height: '45%' }}></span>
                  <span style={{ height: '75%' }}></span>
                  <span style={{ height: '65%' }}></span>
                  <span style={{ height: '90%' }}></span>
                  <span style={{ height: '80%' }}></span>

                </div>

              </div>

            </div>

          </div>

        </section>


        {/* FEATURES */}
        <section
          id="features"
          className="features-section"
        >

          <div className="section-heading">

            <div className="section-label">
              CAPABILITIES
            </div>

            <h2>
              Everything you need to manage releases
            </h2>

            <p>
              A centralized platform for safely controlling
              feature availability across environments.
            </p>

          </div>


          <div className="feature-grid">

            <div className="feature-card">

              <div className="feature-icon">
                ⚑
              </div>

              <h3>
                Feature Flag Management
              </h3>

              <p>
                Create, update, enable, disable, and manage
                feature flags across development environments.
              </p>

            </div>


            <div className="feature-card">

              <div className="feature-icon">
                ◎
              </div>

              <h3>
                Targeting & Rollouts
              </h3>

              <p>
                Target specific users or groups and gradually
                release features using percentage-based rollouts.
              </p>

            </div>


            <div className="feature-card">

              <div className="feature-icon">
                ◫
              </div>

              <h3>
                Evaluation Analytics
              </h3>

              <p>
                Track how frequently flags are evaluated and
                identify the features actively used by applications.
              </p>

            </div>


            <div className="feature-card">

              <div className="feature-icon">
                ◷
              </div>

              <h3>
                Audit Logging
              </h3>

              <p>
                Maintain a complete history of flag changes,
                targeting updates, actors, timestamps, and state differences.
              </p>

            </div>

          </div>

        </section>


        {/* HOW IT WORKS */}
        <section
          id="how-it-works"
          className="workflow-section"
        >

          <div className="section-heading">

            <div className="section-label">
              WORKFLOW
            </div>

            <h2>
              From idea to controlled release
            </h2>

          </div>


          <div className="workflow">

            <div className="workflow-step">

              <div className="step-number">
                01
              </div>

              <h3>
                Create
              </h3>

              <p>
                Define a feature flag and configure its default state.
              </p>

            </div>


            <div className="workflow-line"></div>


            <div className="workflow-step">

              <div className="step-number">
                02
              </div>

              <h3>
                Configure
              </h3>

              <p>
                Add user targeting, group rules, or percentage rollouts.
              </p>

            </div>


            <div className="workflow-line"></div>


            <div className="workflow-step">

              <div className="step-number">
                03
              </div>

              <h3>
                Release
              </h3>

              <p>
                Gradually enable the feature across your environments.
              </p>

            </div>


            <div className="workflow-line"></div>


            <div className="workflow-step">

              <div className="step-number">
                04
              </div>

              <h3>
                Monitor
              </h3>

              <p>
                Analyze evaluations and review every configuration change.
              </p>

            </div>

          </div>

        </section>


        {/* TECHNOLOGY */}
        <section
          id="technology"
          className="technology-section"
        >

          <div className="section-heading">

            <div className="section-label">
              TECHNOLOGY
            </div>

            <h2>
              Built for modern application delivery
            </h2>

            <p>
              A full-stack architecture combining a fast API,
              persistent storage, caching, and a modern admin interface.
            </p>

          </div>


          <div className="tech-grid">

            <div className="tech-card">
              <strong>FastAPI</strong>
              <span>Backend API</span>
            </div>

            <div className="tech-card">
              <strong>React</strong>
              <span>Admin Interface</span>
            </div>

            <div className="tech-card">
              <strong>PostgreSQL</strong>
              <span>Persistent Storage</span>
            </div>

            <div className="tech-card">
              <strong>Redis</strong>
              <span>High-Speed Caching</span>
            </div>

          </div>

        </section>


        {/* CTA */}
        <section className="cta-section">

          <div>

            <div className="section-label">
              READY TO SHIP?
            </div>

            <h2>
              Take control of your feature releases.
            </h2>

            <p>
              Manage flags, target users, monitor evaluations,
              and keep every change auditable.
            </p>

          </div>

          <button
            className="primary-button"
            onClick={() => navigate('/login')}
          >
            Get Started →
          </button>

        </section>

      </main>


      {/* FOOTER */}
      <footer className="footer">

        <div className="brand">

          <div className="brand-icon">
            ⚑
          </div>

          <span>
            FeatureFlag
          </span>

        </div>

        <p>
          Feature Flag Management System
        </p>

        <p>
          © 2026 FeatureFlag
        </p>

      </footer>

    </div>
  );
}


function App() {
  return (
    <BrowserRouter>

      <Routes>

        <Route
          path="/"
          element={<LandingPage />}
        />

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
  path="/admin-dashboard"
  element={
    <ProtectedRoute>
      <AdminDashboard />
    </ProtectedRoute>
  }
/>

<Route
  path="/flags"
  element={
    <ProtectedRoute>
      <Flags />
    </ProtectedRoute>
  }
/>

        <Route
          path="/environments"
          element={
          <ProtectedRoute>
          <Environments />
          </ProtectedRoute>
        }
        />

        <Route
          path="/targeting-rules"
          element={
          <ProtectedRoute>
          <TargetingRules />
          </ProtectedRoute>
        }
        />

<Route
  path="/analytics"
  element={
    <ProtectedRoute>
      <Analytics />
    </ProtectedRoute>
  }
/>

<Route
  path="/audit-logs"
  element={
    <ProtectedRoute>
      <AuditLogs />
    </ProtectedRoute>
  }
/>


      </Routes>

    </BrowserRouter>
  );
}


export default App;