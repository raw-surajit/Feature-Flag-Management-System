import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  getAuditLogs
} from "../services/api";

import "./AuditLogs.css";


function AuditLogs() {

  const navigate = useNavigate();

  const [auditLogs, setAuditLogs] = useState([]);
  const [selectedLog, setSelectedLog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Filters
  const [flagFilter, setFlagFilter] = useState("");
  const [actionFilter, setActionFilter] = useState("all");
  const [environmentFilter, setEnvironmentFilter] = useState("all");
  const [actorFilter, setActorFilter] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");


  useEffect(() => {

    loadAuditLogs();

  }, []);


  const loadAuditLogs = async () => {

    try {

      setLoading(true);
      setError("");

      const response = await getAuditLogs();

      setAuditLogs(response.data);

    } catch (error) {

      console.error(
        "Failed to load audit logs:",
        error
      );

      setError(
        "Unable to load audit logs."
      );

    } finally {

      setLoading(false);

    }

  };


  const handleLogout = () => {

    localStorage.removeItem(
      "isAuthenticated"
    );

    localStorage.removeItem(
      "access_token"
    );

    localStorage.removeItem(
      "admin_user"
    );

    navigate("/login");

  };


  const formatDate = (timestamp) => {

    if (!timestamp) {
      return "—";
    }

    return new Date(timestamp).toLocaleString(
      "en-IN",
      {
        dateStyle: "medium",
        timeStyle: "short"
      }
    );

  };


  const getActionLabel = (action) => {

    if (!action) {
      return "Unknown";
    }

    return action
      .replace(/_/g, " ")
      .replace(/\b\w/g, (letter) =>
        letter.toUpperCase()
      );

  };


  const getActionClass = (action) => {

    if (
      action === "create" ||
      action === "targeting_rule_create"
    ) {

      return "audit-action-create";

    }

    if (
      action === "update" ||
      action === "targeting_rule_update"
    ) {

      return "audit-action-update";

    }

    if (action === "enable") {

      return "audit-action-enable";

    }

    if (
      action === "disable" ||
      action === "targeting_rule_delete"
    ) {

      return "audit-action-delete";

    }

    return "audit-action-default";

  };


  const formatValue = (value) => {

    if (
      value === null ||
      value === undefined
    ) {

      return "—";

    }

    if (Array.isArray(value)) {

      if (value.length === 0) {
        return "[]";
      }

      return value.join(", ");

    }

    if (typeof value === "object") {

      return JSON.stringify(value);

    }

    return String(value);

  };


  const getDiffEntries = (log) => {

    if (!log || !log.diff) {
      return [];
    }

    return Object.entries(log.diff);

  };


  const handleRowClick = (log) => {

    setSelectedLog(log);

  };


  const closeDetails = () => {

    setSelectedLog(null);

  };


  /*
   * Create unique feature flag list
   * from the audit logs.
   */
  const uniqueFlags = useMemo(() => {

    return [
      ...new Set(
        auditLogs
          .map((log) => log.flag_key)
          .filter(Boolean)
      )
    ].sort();

  }, [auditLogs]);


  /*
   * Create unique environment list
   * from the audit logs.
   */
  const uniqueEnvironments = useMemo(() => {

    return [
      ...new Set(
        auditLogs
          .map((log) => log.environment_id)
          .filter(Boolean)
      )
    ].sort();

  }, [auditLogs]);


  /*
   * Create unique actor list
   * from the audit logs.
   */
  const uniqueActors = useMemo(() => {

    return [
      ...new Set(
        auditLogs
          .map((log) => log.actor)
          .filter(Boolean)
      )
    ].sort();

  }, [auditLogs]);


  /*
   * Apply all filters.
   */
  const filteredAuditLogs = useMemo(() => {

    return auditLogs.filter((log) => {

      /*
       * Feature flag filter
       */
      const matchesFlag =
        !flagFilter ||
        log.flag_key === flagFilter;


      /*
       * Action filter
       */
      const matchesAction =
        actionFilter === "all" ||
        log.action === actionFilter;


      /*
       * Environment filter
       */
      const matchesEnvironment =
        environmentFilter === "all" ||
        log.environment_id === environmentFilter;


      /*
       * Actor filter
       */
      const matchesActor =
        !actorFilter ||
        log.actor === actorFilter;


      /*
       * From date filter.
       *
       * The selected date starts at
       * 00:00:00 local time.
       */
      const matchesFromDate =
        !fromDate ||
        new Date(log.timestamp) >=
          new Date(`${fromDate}T00:00:00`);


      /*
       * To date filter.
       *
       * The selected date includes the
       * entire day until 23:59:59.
       */
      const matchesToDate =
        !toDate ||
        new Date(log.timestamp) <=
          new Date(`${toDate}T23:59:59.999`);


      return (
        matchesFlag &&
        matchesAction &&
        matchesEnvironment &&
        matchesActor &&
        matchesFromDate &&
        matchesToDate
      );

    });

  }, [
    auditLogs,
    flagFilter,
    actionFilter,
    environmentFilter,
    actorFilter,
    fromDate,
    toDate
  ]);


  /*
   * Check whether any filter is active.
   */
  const hasActiveFilters =
    flagFilter !== "" ||
    actionFilter !== "all" ||
    environmentFilter !== "all" ||
    actorFilter !== "" ||
    fromDate !== "" ||
    toDate !== "";


  /*
   * Clear all filters.
   */
  const clearFilters = () => {

    setFlagFilter("");
    setActionFilter("all");
    setEnvironmentFilter("all");
    setActorFilter("");
    setFromDate("");
    setToDate("");

  };


  if (loading) {

    return (

      <div className="audit-loading">

        Loading audit logs...

      </div>

    );

  }


  return (

    <div className="audit-page">


      {/* HEADER */}

      <header className="audit-header">

        <div>

          <div className="audit-label">
            ADMIN CONSOLE
          </div>

          <h1>
            Audit Logs
          </h1>

          <p>
            Review system changes and activity
            history.
          </p>

        </div>


        {/* ADMIN DASHBOARD BUTTON */}

        <button
          className="audit-back-button"
          onClick={() =>
            navigate("/admin-dashboard")
          }
        >
          ← Admin Dashboard
        </button>

      </header>


      <main className="audit-content">


        {/* TOOLBAR */}

        <div className="audit-toolbar">

          <div>

            <h2>
              System Activity
            </h2>

            <p>

              {filteredAuditLogs.length}

              {" "}

              event
              {filteredAuditLogs.length !== 1
                ? "s"
                : ""}

              {" "}shown

              {hasActiveFilters &&
                ` of ${auditLogs.length}`}

            </p>

          </div>

        </div>


        {/* ERROR */}

        {error && (

          <div className="audit-error">

            <span>
              {error}
            </span>

            <button
              onClick={loadAuditLogs}
            >
              Retry
            </button>

          </div>

        )}


        {/* FILTER ACTIVITY */}

        <section className="audit-filters">


          <div className="audit-filters-header">

            <div>

              <h3>
                Filter Activity
              </h3>

              <p>
                Narrow down audit events by flag,
                action, environment, actor, or date.
              </p>

            </div>


            {hasActiveFilters && (

              <button
                className="audit-clear-filters"
                onClick={clearFilters}
              >
                Clear Filters
              </button>

            )}

          </div>


          <div className="audit-filter-grid">


            {/* FEATURE FLAG */}

            <div className="audit-filter-group">

              <label>
                Feature Flag
              </label>

              <select
                value={flagFilter}
                onChange={(event) =>
                  setFlagFilter(
                    event.target.value
                  )
                }
              >

                <option value="">
                  All Feature Flags
                </option>

                {uniqueFlags.map(
                  (flag) => (

                    <option
                      key={flag}
                      value={flag}
                    >
                      {flag}
                    </option>

                  )
                )}

              </select>

            </div>


            {/* ACTION */}

            <div className="audit-filter-group">

              <label>
                Action
              </label>

              <select
                value={actionFilter}
                onChange={(event) =>
                  setActionFilter(
                    event.target.value
                  )
                }
              >

                <option value="all">
                  All Actions
                </option>

                <option value="create">
                  Create
                </option>

                <option value="update">
                  Update
                </option>

                <option value="enable">
                  Enable
                </option>

                <option value="disable">
                  Disable
                </option>

                <option value="targeting_rule_create">
                  Targeting Rule Create
                </option>

                <option value="targeting_rule_update">
                  Targeting Rule Update
                </option>

                <option value="targeting_rule_delete">
                  Targeting Rule Delete
                </option>

              </select>

            </div>


            {/* ENVIRONMENT */}

            <div className="audit-filter-group">

              <label>
                Environment
              </label>

              <select
                value={environmentFilter}
                onChange={(event) =>
                  setEnvironmentFilter(
                    event.target.value
                  )
                }
              >

                <option value="all">
                  All Environments
                </option>

                {uniqueEnvironments.map(
                  (environment) => (

                    <option
                      key={environment}
                      value={environment}
                    >
                      {environment}
                    </option>

                  )
                )}

              </select>

            </div>


            {/* ACTOR */}

            <div className="audit-filter-group">

              <label>
                Actor
              </label>

              <select
                value={actorFilter}
                onChange={(event) =>
                  setActorFilter(
                    event.target.value
                  )
                }
              >

                <option value="">
                  All Actors
                </option>

                {uniqueActors.map(
                  (actor) => (

                    <option
                      key={actor}
                      value={actor}
                    >
                      {actor}
                    </option>

                  )
                )}

              </select>

            </div>


            {/* FROM DATE */}

            <div className="audit-filter-group">

              <label>
                From Date
              </label>

              <input
                type="date"
                value={fromDate}
                onChange={(event) =>
                  setFromDate(
                    event.target.value
                  )
                }
              />

            </div>


            {/* TO DATE */}

            <div className="audit-filter-group">

              <label>
                To Date
              </label>

              <input
                type="date"
                value={toDate}
                min={fromDate || undefined}
                onChange={(event) =>
                  setToDate(
                    event.target.value
                  )
                }
              />

            </div>


          </div>


          {/* FILTER RESULT */}

          <div className="audit-filter-result">

            Showing{" "}

            <strong>
              {filteredAuditLogs.length}
            </strong>

            {" "}of{" "}

            <strong>
              {auditLogs.length}
            </strong>

            {" "}
            audit event
            {auditLogs.length !== 1
              ? "s"
              : ""}

          </div>


        </section>


        {/* EMPTY / TABLE */}

        {filteredAuditLogs.length === 0 ? (

          <div className="audit-empty">

            <div className="audit-empty-icon">
              ◷
            </div>

            <h3>

              {hasActiveFilters
                ? "No matching audit logs"
                : "No audit logs found"}

            </h3>

            <p>

              {hasActiveFilters
                ? "Try changing or clearing your filters."
                : "No system activity has been recorded yet."}

            </p>


            {hasActiveFilters && (

              <button
                className="audit-empty-clear"
                onClick={clearFilters}
              >
                Clear Filters
              </button>

            )}

          </div>

        ) : (

          <section className="audit-table-wrapper">

            <table className="audit-table">

              <thead>

                <tr>

                  <th>
                    Action
                  </th>

                  <th>
                    Feature Flag
                  </th>

                  <th>
                    Environment
                  </th>

                  <th>
                    Actor
                  </th>

                  <th>
                    Timestamp
                  </th>

                </tr>

              </thead>


              <tbody>

                {filteredAuditLogs.map(
                  (log) => (

                    <tr
                      key={log.id}
                      className={
                        selectedLog?.id === log.id
                          ? "audit-row-selected"
                          : ""
                      }
                      onClick={() =>
                        handleRowClick(log)
                      }
                    >

                      <td>

                        <span
                          className={`audit-action ${getActionClass(
                            log.action
                          )}`}
                        >

                          {getActionLabel(
                            log.action
                          )}

                        </span>

                      </td>


                      <td>

                        <div className="audit-flag">

                          <strong>
                            {log.flag_key || "—"}
                          </strong>

                          {log.diff && (

                            <span>

                              {Object.keys(
                                log.diff
                              ).length}

                              {" "}
                              change
                              {Object.keys(
                                log.diff
                              ).length !== 1
                                ? "s"
                                : ""}

                            </span>

                          )}

                        </div>

                      </td>


                      <td>

                        <span className="audit-environment">

                          {log.environment_id || "—"}

                        </span>

                      </td>


                      <td>

                        <span className="audit-actor">

                          {log.actor || "—"}

                        </span>

                      </td>


                      <td>

                        <span className="audit-timestamp">

                          {formatDate(
                            log.timestamp
                          )}

                        </span>

                      </td>

                    </tr>

                  )
                )}

              </tbody>

            </table>

          </section>

        )}


        {/* DETAILS */}

        {selectedLog && (

          <section className="audit-details">


            <div className="audit-details-header">

              <div>

                <div className="audit-details-label">
                  AUDIT EVENT DETAILS
                </div>

                <h2>
                  {getActionLabel(
                    selectedLog.action
                  )}
                </h2>

              </div>


              <button
                className="audit-close-button"
                onClick={closeDetails}
              >
                Close
              </button>

            </div>


            <div className="audit-details-meta">


              <div className="audit-meta-item">

                <span>
                  Feature Flag
                </span>

                <strong>
                  {selectedLog.flag_key || "—"}
                </strong>

              </div>


              <div className="audit-meta-item">

                <span>
                  Environment
                </span>

                <strong>
                  {selectedLog.environment_id || "—"}
                </strong>

              </div>


              <div className="audit-meta-item">

                <span>
                  Actor
                </span>

                <strong>
                  {selectedLog.actor || "—"}
                </strong>

              </div>


              <div className="audit-meta-item">

                <span>
                  Timestamp
                </span>

                <strong>
                  {formatDate(
                    selectedLog.timestamp
                  )}
                </strong>

              </div>


            </div>


            <div className="audit-changes">

              <div className="audit-changes-header">

                <h3>
                  Changes
                </h3>

                <span>

                  {getDiffEntries(
                    selectedLog
                  ).length}

                  {" "}
                  field
                  {getDiffEntries(
                    selectedLog
                  ).length !== 1
                    ? "s"
                    : ""}

                </span>

              </div>


              {getDiffEntries(
                selectedLog
              ).length === 0 ? (

                <div className="audit-no-changes">

                  No field changes recorded.

                </div>

              ) : (

                <div className="audit-change-list">

                  {getDiffEntries(
                    selectedLog
                  ).map(
                    ([field, change]) => (

                      <div
                        key={field}
                        className="audit-change-row"
                      >

                        <div className="audit-change-field">

                          {field
                            .replace(/_/g, " ")
                            .replace(
                              /\b\w/g,
                              (letter) =>
                                letter.toUpperCase()
                            )}

                        </div>


                        <div className="audit-change-value old-value">

                          <span>
                            Previous
                          </span>

                          <strong>
                            {formatValue(
                              change.old
                            )}
                          </strong>

                        </div>


                        <div className="audit-change-arrow">
                          →
                        </div>


                        <div className="audit-change-value new-value">

                          <span>
                            New
                          </span>

                          <strong>
                            {formatValue(
                              change.new
                            )}
                          </strong>

                        </div>

                      </div>

                    )
                  )}

                </div>

              )}

            </div>


          </section>

        )}


      </main>

    </div>

  );

}


export default AuditLogs;