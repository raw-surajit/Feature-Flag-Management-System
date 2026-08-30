function FlagTable({
  flags,
  selectedFlag,
  onSelectFlag,
  onEditFlag,
  onDeleteFlag
}) {

  return (

    <div className="dashboard-card">

      <div className="card-header">

        <div>

          <h2>
            Feature Flags
          </h2>

          <p>
            Manage feature availability for this environment.
          </p>

        </div>

        <span className="count-badge">
          {flags.length} flags
        </span>

      </div>


      {flags.length === 0 ? (

        <div className="empty-state">
          No flags found for this environment.
        </div>

      ) : (

        <div className="table-wrapper">

          <table className="flag-table">

            <thead>

              <tr>

                <th>
                  Flag
                </th>

                <th>
                  Type
                </th>

                <th>
                  Status
                </th>

                <th>
                  Default Value
                </th>

                <th>
                  Owner
                </th>

                <th>
                  Actions
                </th>

              </tr>

            </thead>


            <tbody>

              {flags.map((flag) => (

                <tr
                  key={flag.id}
                  className={
                    selectedFlag?.id === flag.id
                      ? "selected-row"
                      : ""
                  }
                >

                  <td>

                    <div className="flag-name">
                      {flag.key}
                    </div>

                    <div className="flag-description">
                      {flag.description || "No description"}
                    </div>

                  </td>


                  <td>

                    <span className="type-badge">
                      {flag.type}
                    </span>

                  </td>


                  <td>

                    <span
                      className={
                        flag.enabled
                          ? "status enabled-status"
                          : "status disabled-status"
                      }
                    >
                      {flag.enabled ? "ON" : "OFF"}
                    </span>

                  </td>


                  <td>
                    {String(flag.default_value)}
                  </td>


                  <td>
                    {flag.owner_team || "-"}
                  </td>


                  <td>

                    <div className="flag-actions">

                      <button
                        className="select-flag-button"
                        onClick={() =>
                          onSelectFlag(flag)
                        }
                      >
                        Configure
                      </button>


                      <button
                        className="edit-flag-button"
                        onClick={() =>
                          onEditFlag(flag)
                        }
                      >
                        Edit
                      </button>


                      <button
                        className="delete-flag-button"
                        onClick={() =>
                          onDeleteFlag(flag)
                        }
                      >
                        Delete
                      </button>

                    </div>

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

export default FlagTable;