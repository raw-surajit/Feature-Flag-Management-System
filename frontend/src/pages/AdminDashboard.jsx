import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  getEnvironments,
  getFlags,
  getAnalytics,
  getAuditLogs
} from "../services/api";

import "./AdminDashboard.css";

function AdminDashboard() {

  const navigate = useNavigate();

  const [flags, setFlags] = useState([]);
  const [environments, setEnvironments] = useState([]);
  const [analytics, setAnalytics] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);

  const [loading, setLoading] = useState(true);


  useEffect(() => {

    loadDashboardData();

  }, []);


  const loadDashboardData = async () => {

    try {

      setLoading(true);

      const [
        flagsResponse,
        environmentsResponse,
        analyticsResponse,
        auditResponse
      ] = await Promise.all([
        getFlags(),
        getEnvironments(),
        getAnalytics(),
        getAuditLogs()
      ]);


      setFlags(flagsResponse.data);

      setEnvironments(
        environmentsResponse.data
      );

      setAnalytics(
        analyticsResponse.data
      );

      setAuditLogs(
        auditResponse.data
      );


    } catch (error) {

      console.error(
        "Failed to load admin dashboard:",
        error
      );

    } finally {

      setLoading(false);

    }

  };


  const handleLogout = () => {

    localStorage.removeItem(
      "isAuthenticated"
    );

    navigate("/login");

  };


  if (loading) {

    return (
      <div className="admin-dashboard-loading">
        Loading dashboard...
      </div>
    );

  }


  return (

    <div className="admin-dashboard">


      {/* HEADER */}

      <header className="admin-dashboard-header">

        <div>

          <div className="admin-dashboard-label">
            ADMIN CONSOLE
          </div>

          <h1>
            Dashboard Overview
          </h1>

          <p>
            Monitor your feature flag system
            from one centralized dashboard.
          </p>

        </div>


        <button
          className="admin-logout-button"
          onClick={handleLogout}
        >
          Logout
        </button>

      </header>


      {/* STATISTICS */}

      <section className="admin-stat-grid">


        <div className="admin-stat-card">

          <span>
            Total Flags
          </span>

          <strong>
            {flags.length}
          </strong>

          <p>
            Feature flags configured
          </p>

        </div>


        <div className="admin-stat-card">

          <span>
            Environments
          </span>

          <strong>
            {environments.length}
          </strong>

          <p>
            Available environments
          </p>

        </div>


        <div className="admin-stat-card">

          <span>
            Evaluations
          </span>

          <strong>
            {analytics.reduce(
              (total, item) =>
                total +
                (item.evaluation_count || 0),
              0
            )}
          </strong>

          <p>
            Total flag evaluations
          </p>

        </div>


        <div className="admin-stat-card">

          <span>
            Audit Events
          </span>

          <strong>
            {auditLogs.length}
          </strong>

          <p>
            Recorded system changes
          </p>

        </div>

      </section>


      {/* QUICK ACCESS */}

      <section className="admin-dashboard-section">

        <div className="admin-section-header">

          <div>

            <h2>
              Quick Access
            </h2>

            <p>
              Manage different parts of the
              feature flag system.
            </p>

          </div>

        </div>


        <div className="admin-quick-grid">


          <button
            onClick={() => navigate("/flags")}
            className="admin-quick-card"
          >

            <div className="admin-quick-icon">
              ⚑
            </div>

            <div>

              <h3>
                Feature Flags
              </h3>

              <p>
                Create, update and manage
                feature flags.
              </p>

            </div>

          </button>


          <button
            onClick={() => navigate("/environments")}
            className="admin-quick-card"
          >

            <div className="admin-quick-icon">
              ◉
            </div>

            <div>

              <h3>
                Environments
              </h3>

              <p>
                Manage development,
                staging and production.
              </p>

            </div>

          </button>


          <button
            onClick={() => navigate("/analytics")}
            className="admin-quick-card"
          >

            <div className="admin-quick-icon">
              ◫
            </div>

            <div>

              <h3>
                Analytics
              </h3>

              <p>
                Monitor feature flag
                evaluation activity.
              </p>

            </div>

          </button>


          <button
            onClick={() => navigate("/audit-logs")}
            className="admin-quick-card"
          >

            <div className="admin-quick-icon">
              ◷
            </div>

            <div>

              <h3>
                Audit Logs
              </h3>

              <p>
                Review system changes
                and activity history.
              </p>

            </div>

          </button>


        </div>

      </section>


      {/* SYSTEM SUMMARY */}

      <section className="admin-dashboard-section">

        <div className="admin-summary-card">

          <div>

            <h2>
              Feature Flag Management System
            </h2>

            <p>
              Your system is connected to the
              backend and ready to manage
              feature releases.
            </p>

          </div>

          <div className="admin-system-status">

            <span className="status-dot">
              ●
            </span>

            System Connected

          </div>

        </div>

      </section>


    </div>

  );

}

export default AdminDashboard;