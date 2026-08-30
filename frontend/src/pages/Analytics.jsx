import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  getAnalytics,
  getFlags,
  getEnvironments
} from "../services/api";

import AnalyticsChart from "../components/AnalyticsChart";

import "./Analytics.css";


function Analytics() {

  const navigate = useNavigate();


  const [analytics, setAnalytics] = useState([]);
  const [flags, setFlags] = useState([]);
  const [environments, setEnvironments] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");


  /*
   * =========================================
   * LOAD ANALYTICS DATA
   * =========================================
   */

  useEffect(() => {

    loadAnalytics();

  }, []);


  const loadAnalytics = async () => {

    try {

      setLoading(true);
      setError("");


      const [
        analyticsResponse,
        flagsResponse,
        environmentsResponse
      ] = await Promise.all([

        getAnalytics(),

        getFlags(),

        getEnvironments()

      ]);


      setAnalytics(
        analyticsResponse.data || []
      );


      setFlags(
        flagsResponse.data || []
      );


      setEnvironments(
        environmentsResponse.data || []
      );


    } catch (error) {

      console.error(
        "Failed to load analytics:",
        error
      );


      setError(
        "Unable to load analytics."
      );


    } finally {

      setLoading(false);

    }

  };


  /*
   * =========================================
   * TOTAL EVALUATIONS
   * =========================================
   */

  const totalEvaluations =
    analytics.reduce(
      (total, item) =>
        total +
        Number(
          item.evaluation_count || 0
        ),
      0
    );


  /*
   * =========================================
   * TOTAL FLAGS
   *
   * Uses the complete flag list instead
   * of only analytics records.
   * =========================================
   */

  const totalFlags =
    flags.length;


  /*
   * =========================================
   * TOTAL ENVIRONMENTS
   *
   * Uses the complete environment list.
   * =========================================
   */

  const totalEnvironments =
    environments.length;


  /*
   * =========================================
   * MOST EVALUATED FLAG
   * =========================================
   */

  const flagEvaluationTotals =
    analytics.reduce(
      (totals, item) => {

        const flagId =
          item.flag_id;


        if (!flagId) {

          return totals;

        }


        totals[flagId] =
          (totals[flagId] || 0) +
          Number(
            item.evaluation_count || 0
          );


        return totals;

      },
      {}
    );


  const mostEvaluatedFlag =
    Object.entries(
      flagEvaluationTotals
    )
      .sort(
        (a, b) =>
          b[1] - a[1]
      )[0];


  /*
   * =========================================
   * MOST EVALUATED FLAG NAME
   *
   * Try to display the actual flag key
   * instead of only the database ID.
   * =========================================
   */

  const mostEvaluatedFlagData =
    mostEvaluatedFlag
      ? flags.find(
          (flag) =>
            flag.id ===
            mostEvaluatedFlag[0]
        )
      : null;


  const mostEvaluatedFlagName =
    mostEvaluatedFlagData
      ? mostEvaluatedFlagData.key
      : mostEvaluatedFlag
        ? mostEvaluatedFlag[0]
        : "—";


  /*
   * =========================================
   * LOADING
   * =========================================
   */

  if (loading) {

    return (

      <div className="analytics-loading">

        Loading analytics...

      </div>

    );

  }


  return (

    <div className="analytics-page">


      {/* =====================================
          HEADER
          ===================================== */}

      <header className="analytics-header">


        <div>

          <div className="analytics-label">
            EVALUATION ANALYTICS
          </div>


          <h1>
            Analytics
          </h1>


          <p>
            Monitor feature flag evaluation
            activity across your system.
          </p>

        </div>


        <button
          className="back-dashboard-button"
          onClick={() =>
            navigate("/admin-dashboard")
          }
        >
          ← Admin Dashboard
        </button>


      </header>


      {/* =====================================
          MAIN CONTENT
          ===================================== */}

      <main className="analytics-content">


        {/* =====================================
            TOOLBAR
            ===================================== */}

        <div className="analytics-toolbar">


          <div>

            <h2>
              Evaluation Overview
            </h2>


            <p>
              Track how frequently feature
              flags are evaluated.
            </p>

          </div>


        </div>


        {/* =====================================
            ERROR
            ===================================== */}

        {error && (

          <div className="analytics-error">

            <span>
              {error}
            </span>


            <button
              onClick={loadAnalytics}
            >
              Retry
            </button>

          </div>

        )}


        {/* =====================================
            STATISTICS
            ===================================== */}

        <section className="analytics-stat-grid">


          {/* TOTAL EVALUATIONS */}

          <div className="analytics-stat-card">

            <span>
              Total Evaluations
            </span>


            <strong>
              {totalEvaluations}
            </strong>


            <div className="analytics-bar">

              <div
                className="analytics-bar-fill evaluations-bar"
                style={{
                  width:
                    totalEvaluations > 0
                      ? `${Math.min(
                          totalEvaluations,
                          100
                        )}%`
                      : "0%"
                }}
              />

            </div>


            <p>
              Flag evaluations recorded
            </p>

          </div>


          {/* TOTAL FLAGS */}

          <div className="analytics-stat-card">

            <span>
              Total Flags
            </span>


            <strong>
              {totalFlags}
            </strong>


            <div className="analytics-bar">

              <div
                className="analytics-bar-fill flags-bar"
                style={{
                  width:
                    totalFlags > 0
                      ? `${Math.min(
                          totalFlags * 20,
                          100
                        )}%`
                      : "0%"
                }}
              />

            </div>


            <p>
              Feature flags configured
            </p>

          </div>


          {/* TOTAL ENVIRONMENTS */}

          <div className="analytics-stat-card">

            <span>
              Environments
            </span>


            <strong>
              {totalEnvironments}
            </strong>


            <div className="analytics-bar">

              <div
                className="analytics-bar-fill environments-bar"
                style={{
                  width:
                    totalEnvironments > 0
                      ? `${Math.min(
                          totalEnvironments * 25,
                          100
                        )}%`
                      : "0%"
                }}
              />

            </div>


            <p>
              Environments configured
            </p>

          </div>


          {/* MOST EVALUATED FLAG */}

          <div className="analytics-stat-card">

            <span>
              Most Evaluated
            </span>


            <strong>
              {mostEvaluatedFlagName}
            </strong>


            <div className="analytics-bar">

              <div
                className="analytics-bar-fill most-evaluated-bar"
                style={{
                  width:
                    mostEvaluatedFlag &&
                    totalEvaluations > 0
                      ? `${
                          Math.min(
                            (
                              mostEvaluatedFlag[1] /
                              totalEvaluations
                            ) * 100,
                            100
                          )
                        }%`
                      : "0%"
                }}
              />

            </div>


            <p>
              {mostEvaluatedFlag
                ? `${mostEvaluatedFlag[1]} evaluations`
                : "No evaluation data"}
            </p>

          </div>


        </section>


        {/* =====================================
            ANALYTICS CHARTS
            ===================================== */}

        <section className="analytics-chart-section">


          <AnalyticsChart
            analytics={analytics}
            flags={flags}
            environments={environments}
          />


        </section>


        {/* =====================================
            ANALYTICS TABLE
            ===================================== */}

        <section className="analytics-table-section">


          <div className="analytics-section-header">


            <div>

              <h2>
                Flag Evaluation Activity
              </h2>


              <p>
                Evaluation activity recorded
                by flag and environment.
              </p>

            </div>


            <div className="analytics-record-count">

              {analytics.length}

              {" "}

              record
              {analytics.length !== 1
                ? "s"
                : ""}

            </div>


          </div>


          {analytics.length === 0 ? (

            <div className="analytics-empty">


              <div className="analytics-empty-icon">
                ◫
              </div>


              <h3>
                No analytics data found
              </h3>


              <p>
                No feature flag evaluations
                have been recorded yet.
              </p>


            </div>

          ) : (

            <div className="analytics-table-wrapper">


              <table className="analytics-table">


                <thead>

                  <tr>

                    <th>
                      Feature Flag
                    </th>


                    <th>
                      Environment
                    </th>


                    <th>
                      Date
                    </th>


                    <th>
                      Hour
                    </th>


                    <th>
                      Evaluations
                    </th>

                  </tr>

                </thead>


                <tbody>

                  {analytics.map(
                    (item, index) => (

                      <tr
                        key={
                          item.id ||
                          `${item.flag_id}-${item.environment_id}-${item.evaluation_date}-${item.evaluation_hour}-${index}`
                        }
                      >


                        <td>

                          <strong>
                            {item.flag_id || "—"}
                          </strong>

                        </td>


                        <td>

                          <span className="analytics-environment">

                            {item.environment_id || "—"}

                          </span>

                        </td>


                        <td>

                          {item.evaluation_date || "—"}

                        </td>


                        <td>

                          {item.evaluation_hour !==
                          undefined &&
                          item.evaluation_hour !==
                          null
                            ? `${String(
                                item.evaluation_hour
                              ).padStart(2, "0")}:00`
                            : "—"}

                        </td>


                        <td>

                          <span className="evaluation-count">

                            {Number(
                              item.evaluation_count || 0
                            )}

                          </span>

                        </td>


                      </tr>

                    )
                  )}

                </tbody>


              </table>


            </div>

          )}


        </section>


      </main>


    </div>

  );

}


export default Analytics;