import { useMemo, useState } from "react";

function AuditLogViewer({
  logs,
  flags
}) {

  const [userFilter, setUserFilter] = useState("");
  const [flagFilter, setFlagFilter] = useState("");


  const filteredLogs = useMemo(() => {

    return logs.filter((log) => {

      const userMatches =
        !userFilter ||
        log.actor
          ?.toLowerCase()
          .includes(userFilter.toLowerCase());

      const flagMatches =
        !flagFilter ||
        log.flag_key === flagFilter;

      return userMatches && flagMatches;

    });

  }, [logs, userFilter, flagFilter]);


  return (

    <div className="dashboard-card">

      <div className="card-header">

        <div>

          <h2>
            Audit Logs
          </h2>

          <p>
            Review configuration changes and actors.
          </p>

        </div>

      </div>


      <div className="audit-filters">

        <input
          type="text"
          placeholder="Filter by user..."
          value={userFilter}
          onChange={(event) =>
            setUserFilter(event.target.value)
          }
        />


        <select
          value={flagFilter}
          onChange={(event) =>
            setFlagFilter(event.target.value)
          }
        >

          <option value="">
            All Flags
          </option>

          {flags.map((flag) => (

            <option
              key={flag.id}
              value={flag.key}
            >
              {flag.key}
            </option>

          ))}

        </select>

      </div>


      {filteredLogs.length === 0 ? (

        <div className="empty-state">
          No audit logs found.
        </div>

      ) : (

        <div className="table-wrapper">

          <table className="audit-table">

            <thead>

              <tr>

                <th>
                  Time
                </th>

                <th>
                  User
                </th>

                <th>
                  Flag
                </th>

                <th>
                  Action
                </th>

                <th>
                  Environment
                </th>

              </tr>

            </thead>


            <tbody>

              {filteredLogs.map((log) => (

                <tr key={log.id}>

                  <td>
                    {log.timestamp
                      ? new Date(
                          log.timestamp
                        ).toLocaleString()
                      : "-"}
                  </td>

                  <td>
                    {log.actor}
                  </td>

                  <td>
                    {log.flag_key}
                  </td>

                  <td>

                    <span className="action-badge">
                      {log.action}
                    </span>

                  </td>

                  <td>
                    {log.environment_id}
                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

      )}

    </div>

  );
}

export default AuditLogViewer;