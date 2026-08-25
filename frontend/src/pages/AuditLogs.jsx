import { useEffect, useState } from "react";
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

    if (value === null ||
        value === undefined) {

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


  if (loading) {

    return (

      <div className="audit-loading">

        Loading audit logs...

      </div>

    );

  }


  return (

    <div className="audit-page">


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


        <button
          className="audit-logout-button"
          onClick={handleLogout}
        >
          Logout
        </button>

      </header>


      <main className="audit-content">


        <div className="audit-toolbar">

          <div>

            <h2>
              System Activity
            </h2>

            <p>

              {auditLogs.length}

              {" "}

              event
              {auditLogs.length !== 1
                ? "s"
                : ""}

              {" "}recorded

            </p>

          </div>


          <button
            className="audit-back-button"
            onClick={() =>
              navigate("/admin-dashboard")
            }
          >
            ← Admin Dashboard
          </button>

        </div>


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


        {auditLogs.length === 0 ? (

          <div className="audit-empty">

            <div className="audit-empty-icon">
              ◷
            </div>

            <h3>
              No audit logs found
            </h3>

            <p>
              No system activity has been
              recorded yet.
            </p>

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

                {auditLogs.map(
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
                  {getDiffEntries(selectedLog).length}
                  {" "}
                  field
                  {getDiffEntries(selectedLog).length !== 1
                    ? "s"
                    : ""}
                </span>

              </div>


              {getDiffEntries(selectedLog).length === 0 ? (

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