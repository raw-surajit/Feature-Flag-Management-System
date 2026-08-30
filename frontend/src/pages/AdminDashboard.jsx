import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  getEnvironments,
  getFlags,
  getAnalytics,
  getAuditLogs,
  getTargetingRules
} from "../services/api";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from "recharts";

import "./AdminDashboard.css";


/* =========================================
   CHART COLORS
   ========================================= */

const CHART_COLORS = {
  blue: "#3b82f6",
  purple: "#8b5cf6",
  green: "#10b981",
  orange: "#f59e0b",
  pink: "#ec4899",
  cyan: "#06b6d4",
  red: "#ef4444"
};


function AdminDashboard() {

  const navigate = useNavigate();

  const [flags, setFlags] = useState([]);
  const [environments, setEnvironments] = useState([]);
  const [analytics, setAnalytics] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [targetingRules, setTargetingRules] = useState([]);

  const [loading, setLoading] = useState(true);


  /* =========================================
     LOAD DASHBOARD DATA
     ========================================= */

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
        auditResponse,
        targetingRulesResponse
      ] = await Promise.all([
        getFlags(),
        getEnvironments(),
        getAnalytics(),
        getAuditLogs(),
        getTargetingRules()
      ]);


      setFlags(
        flagsResponse.data || []
      );

      setEnvironments(
        environmentsResponse.data || []
      );

      setAnalytics(
        analyticsResponse.data || []
      );

      setAuditLogs(
        auditResponse.data || []
      );

      setTargetingRules(
        targetingRulesResponse.data || []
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


  /* =========================================
     LOGOUT
     ========================================= */

  const handleLogout = () => {

    localStorage.removeItem(
      "isAuthenticated"
    );

    navigate("/login");

  };


  /* =========================================
     TOTAL EVALUATIONS
     ========================================= */

  const totalEvaluations = useMemo(() => {

    return analytics.reduce(
      (total, item) =>
        total +
        Number(item.evaluation_count || 0),
      0
    );

  }, [analytics]);


  /* =========================================
     FLAG STATUS DATA
     ========================================= */

  const flagStatusData = useMemo(() => {

    const enabled = flags.filter(
      flag => flag.enabled === true
    ).length;

    const disabled =
      flags.length - enabled;

    return [
      {
        name: "Enabled",
        value: enabled
      },
      {
        name: "Disabled",
        value: disabled
      }
    ];

  }, [flags]);


  /* =========================================
     EVALUATIONS BY ENVIRONMENT
     ========================================= */

  const environmentEvaluationData = useMemo(() => {

    return environments.map(environment => {

      const count = analytics
        .filter(
          item =>
            item.environment_id === environment.id
        )
        .reduce(
          (total, item) =>
            total +
            Number(item.evaluation_count || 0),
          0
        );

      return {
        name: environment.name || environment.id,
        evaluations: count
      };

    });

  }, [environments, analytics]);


  /* =========================================
     AUDIT ACTIVITY DATA
     ========================================= */

  const auditActivityData = useMemo(() => {

    const actionCounts = {};

    auditLogs.forEach(log => {

      const action =
        log.action || "unknown";

      actionCounts[action] =
        (actionCounts[action] || 0) + 1;

    });


    return Object.entries(
      actionCounts
    ).map(
      ([action, count]) => ({
        action,
        count
      })
    );

  }, [auditLogs]);


  /* =========================================
     TARGETING RULE DATA
     ========================================= */

  const targetingRuleData = useMemo(() => {

    const ruleCounts = {};

    targetingRules.forEach(rule => {

      const type =
        rule.rule_type || "unknown";

      ruleCounts[type] =
        (ruleCounts[type] || 0) + 1;

    });


    return Object.entries(
      ruleCounts
    ).map(
      ([type, count]) => ({
        name: type,
        value: count
      })
    );

  }, [targetingRules]);


  /* =========================================
     ANALYTICS TREND DATA
     ========================================= */

  const analyticsTrendData = useMemo(() => {

    return [...analytics]
      .sort((a, b) => {

        if (
          a.evaluation_date !==
          b.evaluation_date
        ) {
          return String(
            a.evaluation_date
          ).localeCompare(
            String(b.evaluation_date)
          );
        }

        return (
          Number(a.evaluation_hour || 0) -
          Number(b.evaluation_hour || 0)
        );

      })
      .map(item => ({

        hour:
          `${item.evaluation_date} ${String(
            item.evaluation_hour ?? 0
          ).padStart(2, "0")}:00`,

        evaluations:
          Number(
            item.evaluation_count || 0
          )

      }));

  }, [analytics]);


  /* =========================================
     LOADING
     ========================================= */

  if (loading) {

    return (
      <div className="admin-dashboard-loading">
        Loading dashboard...
      </div>
    );

  }


  /* =========================================
     DASHBOARD
     ========================================= */

  return (

    <div className="admin-dashboard">


      {/* =========================================
          HEADER
          ========================================= */}

      <header className="admin-dashboard-header">


        {/* HEADER TITLE */}

        <div className="admin-dashboard-heading">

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


        {/* =========================================
            CENTER QUICK NAVIGATION
            ========================================= */}

        <nav className="admin-header-navigation">


          <button
            className="admin-header-link"
            onClick={() =>
              navigate("/flags")
            }
          >
            Flags
          </button>


          <button
            className="admin-header-link"
            onClick={() =>
              navigate("/environments")
            }
          >
            Environments
          </button>


          <button
            className="admin-header-link"
            onClick={() =>
              navigate("/targeting-rules")
            }
          >
            Targeting Rules
          </button>


          <button
            className="admin-header-link"
            onClick={() =>
              navigate("/analytics")
            }
          >
            Analytics
          </button>


          <button
            className="admin-header-link"
            onClick={() =>
              navigate("/audit-logs")
            }
          >
            Audit Logs
          </button>


          <button
            className="admin-header-link"
            onClick={() =>
              window.open(
                "http://127.0.0.1:8000/docs",
                "_blank"
              )
            }
          >
            Swagger UI
          </button>


        </nav>


        {/* =========================================
            LOGOUT
            ========================================= */}

        <button
          className="admin-logout-button"
          onClick={handleLogout}
        >
          Logout
        </button>


      </header>


      {/* =========================================
          STATISTICS
          ========================================= */}

      <section className="admin-stat-grid">


        {/* TOTAL FLAGS */}

        <div className="admin-stat-card">

          <span>
            Total Flags
          </span>

          <div className="admin-stat-chart">

            <div
              className="admin-stat-bar admin-stat-bar-blue"
              style={{
                width: `${Math.min(
                  flags.length * 10,
                  100
                )}%`
              }}
            />

          </div>

          <strong>
            {flags.length}
          </strong>

          <p>
            Feature flags configured
          </p>

        </div>


        {/* ENVIRONMENTS */}

        <div className="admin-stat-card">

          <span>
            Environments
          </span>

          <div className="admin-stat-chart">

            <div
              className="admin-stat-bar admin-stat-bar-purple"
              style={{
                width: `${Math.min(
                  environments.length * 25,
                  100
                )}%`
              }}
            />

          </div>

          <strong>
            {environments.length}
          </strong>

          <p>
            Available environments
          </p>

        </div>


        {/* EVALUATIONS */}

        <div className="admin-stat-card">

          <span>
            Evaluations
          </span>

          <div className="admin-stat-chart">

            <div
              className="admin-stat-bar admin-stat-bar-green"
              style={{
                width: `${Math.min(
                  totalEvaluations * 2,
                  100
                )}%`
              }}
            />

          </div>

          <strong>
            {totalEvaluations}
          </strong>

          <p>
            Total flag evaluations
          </p>

        </div>


        {/* AUDIT EVENTS */}

        <div className="admin-stat-card">

          <span>
            Audit Events
          </span>

          <div className="admin-stat-chart">

            <div
              className="admin-stat-bar admin-stat-bar-orange"
              style={{
                width: `${Math.min(
                  auditLogs.length * 10,
                  100
                )}%`
              }}
            />

          </div>

          <strong>
            {auditLogs.length}
          </strong>

          <p>
            Recorded system changes
          </p>

        </div>


      </section>


      {/* =========================================
          SYSTEM OVERVIEW
          ========================================= */}

      <section className="admin-dashboard-section">


        <div className="admin-section-header">

          <div>

            <h2>
              System Overview
            </h2>

            <p>
              A visual summary of the current
              feature flag system state.
            </p>

          </div>

        </div>


        {/* =========================================
            PRIMARY CHARTS
            ========================================= */}

        <div className="admin-chart-grid">


          {/* FLAG STATUS */}

          <div className="admin-chart-card">

            <div className="admin-chart-header">

              <div>

                <h3>
                  Flag Status
                </h3>

                <p>
                  Enabled and disabled feature flags.
                </p>

              </div>

              <span className="admin-chart-icon admin-chart-icon-blue">
                ⚑
              </span>

            </div>


            <div className="admin-pie-container">

              <ResponsiveContainer
                width="100%"
                height={280}
              >

                <PieChart>

                  <Pie
                    data={flagStatusData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={105}
                    paddingAngle={4}
                  >

                    <Cell
                      fill={
                        CHART_COLORS.green
                      }
                    />

                    <Cell
                      fill={
                        CHART_COLORS.red
                      }
                    />

                  </Pie>

                  <Tooltip />

                  <Legend />

                </PieChart>

              </ResponsiveContainer>

            </div>

          </div>


          {/* EVALUATIONS BY ENVIRONMENT */}

          <div className="admin-chart-card">

            <div className="admin-chart-header">

              <div>

                <h3>
                  Evaluations by Environment
                </h3>

                <p>
                  Flag evaluation activity across
                  environments.
                </p>

              </div>

              <span className="admin-chart-icon admin-chart-icon-green">
                ◫
              </span>

            </div>


            <div className="admin-chart-container">

              <ResponsiveContainer
                width="100%"
                height={280}
              >

                <BarChart
                  data={
                    environmentEvaluationData
                  }
                >

                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="var(--border-card)"
                  />

                  <XAxis
                    dataKey="name"
                    stroke="var(--text-muted)"
                    tick={{
                      fontSize: 11
                    }}
                  />

                  <YAxis
                    stroke="var(--text-muted)"
                    tick={{
                      fontSize: 11
                    }}
                  />

                  <Tooltip />

                  <Bar
                    dataKey="evaluations"
                    name="Evaluations"
                    fill={
                      CHART_COLORS.green
                    }
                    radius={[
                      6,
                      6,
                      0,
                      0
                    ]}
                  />

                </BarChart>

              </ResponsiveContainer>

            </div>

          </div>


        </div>


        {/* =========================================
            SECONDARY CHARTS
            ========================================= */}

        <div className="admin-chart-grid admin-chart-grid-secondary">


          {/* AUDIT ACTIVITY */}

          <div className="admin-chart-card">

            <div className="admin-chart-header">

              <div>

                <h3>
                  Audit Activity
                </h3>

                <p>
                  Recorded changes by action type.
                </p>

              </div>

              <span className="admin-chart-icon admin-chart-icon-orange">
                ◷
              </span>

            </div>


            <div className="admin-chart-container">

              <ResponsiveContainer
                width="100%"
                height={280}
              >

                <BarChart
                  data={
                    auditActivityData
                  }
                  layout="vertical"
                  margin={{
                    left: 15,
                    right: 15
                  }}
                >

                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="var(--border-card)"
                  />

                  <XAxis
                    type="number"
                    stroke="var(--text-muted)"
                    allowDecimals={false}
                  />

                  <YAxis
                    type="category"
                    dataKey="action"
                    stroke="var(--text-muted)"
                    width={125}
                    tick={{
                      fontSize: 10
                    }}
                  />

                  <Tooltip />

                  <Bar
                    dataKey="count"
                    name="Events"
                    fill={
                      CHART_COLORS.orange
                    }
                    radius={[
                      0,
                      6,
                      6,
                      0
                    ]}
                  />

                </BarChart>

              </ResponsiveContainer>

            </div>

          </div>


          {/* TARGETING RULES */}

          <div className="admin-chart-card">

            <div className="admin-chart-header">

              <div>

                <h3>
                  Targeting Rules
                </h3>

                <p>
                  Distribution of configured
                  targeting strategies.
                </p>

              </div>

              <span className="admin-chart-icon admin-chart-icon-purple">
                ◈
              </span>

            </div>


            <div className="admin-pie-container">

              <ResponsiveContainer
                width="100%"
                height={280}
              >

                <PieChart>

                  <Pie
                    data={
                      targetingRuleData
                    }
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={65}
                    outerRadius={105}
                    paddingAngle={3}
                  >

                    {targetingRuleData.map(
                      (entry, index) => {

                        const colors = [
                          CHART_COLORS.blue,
                          CHART_COLORS.purple,
                          CHART_COLORS.pink,
                          CHART_COLORS.cyan,
                          CHART_COLORS.orange
                        ];

                        return (
                          <Cell
                            key={
                              `rule-cell-${index}`
                            }
                            fill={
                              colors[
                                index %
                                colors.length
                              ]
                            }
                          />
                        );

                      }
                    )}

                  </Pie>

                  <Tooltip />

                  <Legend />

                </PieChart>

              </ResponsiveContainer>

            </div>

          </div>


        </div>


        {/* =========================================
            EVALUATION TREND
            ========================================= */}

        <div className="admin-chart-card admin-trend-card">

          <div className="admin-chart-header">

            <div>

              <h3>
                Evaluation Activity
              </h3>

              <p>
                Hourly flag evaluation activity
                currently recorded by the system.
              </p>

            </div>

            <span className="admin-chart-icon admin-chart-icon-cyan">
              ↗
            </span>

          </div>


          <div className="admin-chart-container">

            <ResponsiveContainer
              width="100%"
              height={300}
            >

              <LineChart
                data={analyticsTrendData}
                margin={{
                  top: 10,
                  right: 20,
                  left: 5,
                  bottom: 5
                }}
              >

                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--border-card)"
                />

                <XAxis
                  dataKey="hour"
                  stroke="var(--text-muted)"
                  tick={{
                    fontSize: 10
                  }}
                />

                <YAxis
                  stroke="var(--text-muted)"
                  allowDecimals={false}
                  tick={{
                    fontSize: 10
                  }}
                />

                <Tooltip />

                <Line
                  type="monotone"
                  dataKey="evaluations"
                  name="Evaluations"
                  stroke={
                    CHART_COLORS.cyan
                  }
                  strokeWidth={3}
                  dot={{
                    r: 4,
                    fill:
                      CHART_COLORS.cyan
                  }}
                  activeDot={{
                    r: 6
                  }}
                />

              </LineChart>

            </ResponsiveContainer>

          </div>

        </div>


      </section>


      {/* =========================================
          SYSTEM HEALTH SUMMARY
          ========================================= */}

      <section className="admin-dashboard-section">


        <div className="admin-summary-card">

          <div>

            <div className="admin-summary-label">
              SYSTEM STATUS
            </div>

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