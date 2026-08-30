import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  getTargetingRules,
  createTargetingRule,
  updateTargetingRule,
  deleteTargetingRule,
  getFlags
} from "../services/api";

import "./TargetingRules.css";


function TargetingRules() {

  const navigate = useNavigate();


  const [rules, setRules] = useState([]);
  const [flags, setFlags] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingRule, setEditingRule] = useState(null);


  const [formData, setFormData] = useState({
    id: "",
    flag_id: "",
    rule_type: "user",
    priority: 0,
    target_users: "",
    target_groups: "",
    rollout_percentage: "",
    value: ""
  });


  /*
   * LOAD TARGETING RULES
   */

  useEffect(() => {

    loadData();

  }, []);


  const loadData = async () => {

    try {

      setLoading(true);
      setError("");

      const [
        rulesResponse,
        flagsResponse
      ] = await Promise.all([
        getTargetingRules(),
        getFlags()
      ]);

      setRules(
        rulesResponse.data
      );

      setFlags(
        flagsResponse.data
      );

    } catch (error) {

      console.error(
        "Failed to load targeting rules:",
        error
      );

      setError(
        "Unable to load targeting rules."
      );

    } finally {

      setLoading(false);

    }

  };


  /*
   * GET FLAG KEY
   */

  const getFlagKey = (flagId) => {

    const flag = flags.find(
      (item) => item.id === flagId
    );

    return flag
      ? flag.key
      : flagId;

  };


  /*
   * FORM CHANGE
   */

  const handleChange = (event) => {

    const {
      name,
      value
    } = event.target;

    setFormData(
      (previous) => ({
        ...previous,
        [name]: value
      })
    );

  };


  /*
   * OPEN CREATE FORM
   */

  const handleCreateClick = () => {

    setEditingRule(null);

    setFormData({
      id: "",
      flag_id: "",
      rule_type: "user",
      priority: 0,
      target_users: "",
      target_groups: "",
      rollout_percentage: "",
      value: ""
    });

    setShowForm(true);

  };


  /*
   * OPEN EDIT FORM
   */

  const handleEditClick = (rule) => {

    setEditingRule(rule);

    setFormData({

      id: rule.id,

      flag_id: rule.flag_id,

      rule_type:
        rule.rule_type || "user",

      priority:
        rule.priority ?? 0,

      target_users:
        rule.target_users
          ? rule.target_users.join(", ")
          : "",

      target_groups:
        rule.target_groups
          ? rule.target_groups.join(", ")
          : "",

      rollout_percentage:
        rule.rollout_percentage ?? "",

      value:
        rule.value || ""

    });

    setShowForm(true);

  };


  /*
   * CLOSE FORM
   */

  const handleCancel = () => {

    setShowForm(false);
    setEditingRule(null);

  };


  /*
   * CREATE / UPDATE
   */

  const handleSubmit = async (event) => {

    event.preventDefault();

    try {

      setError("");


      const payload = {

        flag_id:
          formData.flag_id,

        rule_type:
          formData.rule_type,

        priority:
          Number(formData.priority),

        target_users:
          formData.target_users
            ? formData.target_users
                .split(",")
                .map(
                  (user) => user.trim()
                )
                .filter(Boolean)
            : null,

        target_groups:
          formData.target_groups
            ? formData.target_groups
                .split(",")
                .map(
                  (group) => group.trim()
                )
                .filter(Boolean)
            : null,

        rollout_percentage:
          formData.rollout_percentage === ""
            ? null
            : Number(
                formData.rollout_percentage
              ),

        value:
          formData.value

      };


      if (editingRule) {

        await updateTargetingRule(
          editingRule.id,
          payload
        );

      } else {

        await createTargetingRule({

          id:
            formData.id,

          ...payload

        });

      }


      setShowForm(false);
      setEditingRule(null);

      await loadData();

    } catch (error) {

      console.error(
        "Failed to save targeting rule:",
        error
      );

      setError(
        "Unable to save targeting rule."
      );

    }

  };


  /*
   * DELETE RULE
   */

  const handleDelete = async (ruleId) => {

    const confirmed =
      window.confirm(
        "Are you sure you want to delete this targeting rule?"
      );

    if (!confirmed) {
      return;
    }


    try {

      setError("");

      await deleteTargetingRule(
        ruleId
      );

      await loadData();

    } catch (error) {

      console.error(
        "Failed to delete targeting rule:",
        error
      );

      setError(
        "Unable to delete targeting rule."
      );

    }

  };


  /*
   * LOADING
   */

  if (loading) {

    return (
      <div className="targeting-loading">
        Loading targeting rules...
      </div>
    );

  }


  return (

    <div className="targeting-page">


      {/* =====================================
          HEADER
          ===================================== */}

      <header className="targeting-header">

        <div>

          <div className="targeting-label">
            TARGETING MANAGEMENT
          </div>

          <h1>
            Targeting Rules
          </h1>

          <p>
            Manage rules that control how
            feature flags are released.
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

      <main className="targeting-content">


        {/* =====================================
            TOOLBAR
            ===================================== */}

        <div className="targeting-toolbar">

          <div>

            <h2>
              Available Targeting Rules
            </h2>

            <p>

              {rules.length}

              {" "}

              rule
              {rules.length !== 1
                ? "s"
                : ""}

              {" "}configured

            </p>

          </div>


          <button
            className="create-targeting-button"
            onClick={handleCreateClick}
          >
            + New Targeting Rule
          </button>

        </div>


        {/* =====================================
            ERROR
            ===================================== */}

        {error && (

          <div className="targeting-error">

            <span>
              {error}
            </span>

            <button
              onClick={loadData}
            >
              Retry
            </button>

          </div>

        )}


        {/* =====================================
            FORM
            ===================================== */}

        {showForm && (

          <section className="targeting-form-section">

            <div className="targeting-form-header">

              <div>

                <h2>
                  {editingRule
                    ? "Edit Targeting Rule"
                    : "Create Targeting Rule"}
                </h2>

                <p>
                  Configure how this rule should
                  target users or groups.
                </p>

              </div>

            </div>


            <form
              className="targeting-form"
              onSubmit={handleSubmit}
            >


              {/* RULE ID */}

              {!editingRule && (

                <div className="targeting-form-group">

                  <label>
                    Rule ID
                  </label>

                  <input
                    type="text"
                    name="id"
                    value={formData.id}
                    onChange={handleChange}
                    placeholder="rule_001"
                    required
                  />

                </div>

              )}


              {/* FLAG */}

              <div className="targeting-form-group">

                <label>
                  Feature Flag
                </label>

                <select
                  name="flag_id"
                  value={formData.flag_id}
                  onChange={handleChange}
                  required
                >

                  <option value="">
                    Select a feature flag
                  </option>

                  {flags.map(
                    (flag) => (

                      <option
                        key={flag.id}
                        value={flag.id}
                      >
                        {flag.key}
                      </option>

                    )
                  )}

                </select>

              </div>


              {/* RULE TYPE */}

              <div className="targeting-form-group">

                <label>
                  Rule Type
                </label>

                <select
                  name="rule_type"
                  value={formData.rule_type}
                  onChange={handleChange}
                  required
                >

                  <option value="user">
                    User
                  </option>

                  <option value="group">
                    Group
                  </option>

                  <option value="percentage">
                    Percentage
                  </option>

                </select>

              </div>


              {/* PRIORITY */}

              <div className="targeting-form-group">

                <label>
                  Priority
                </label>

                <input
                  type="number"
                  name="priority"
                  value={formData.priority}
                  onChange={handleChange}
                  min="0"
                  required
                />

              </div>


              {/* TARGET USERS */}

              <div className="targeting-form-group">

                <label>
                  Target Users
                </label>

                <input
                  type="text"
                  name="target_users"
                  value={formData.target_users}
                  onChange={handleChange}
                  placeholder="user1, user2, user3"
                />

                <small>
                  Enter user IDs separated by commas.
                </small>

              </div>


              {/* TARGET GROUPS */}

              <div className="targeting-form-group">

                <label>
                  Target Groups
                </label>

                <input
                  type="text"
                  name="target_groups"
                  value={formData.target_groups}
                  onChange={handleChange}
                  placeholder="beta-users, internal-users"
                />

                <small>
                  Enter group names separated by commas.
                </small>

              </div>


              {/* ROLLOUT PERCENTAGE */}

              <div className="targeting-form-group">

                <label>
                  Rollout Percentage
                </label>

                <input
                  type="number"
                  name="rollout_percentage"
                  value={
                    formData.rollout_percentage
                  }
                  onChange={handleChange}
                  min="0"
                  max="100"
                  placeholder="50"
                />

                <small>
                  Enter a percentage between 0 and 100.
                </small>

              </div>


              {/* VALUE */}

              <div className="targeting-form-group">

                <label>
                  Flag Value
                </label>

                <input
                  type="text"
                  name="value"
                  value={formData.value}
                  onChange={handleChange}
                  placeholder="true"
                  required
                />

              </div>


              {/* ACTIONS */}

              <div className="targeting-form-actions">

                <button
                  type="button"
                  className="targeting-cancel-button"
                  onClick={handleCancel}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="targeting-save-button"
                >
                  {editingRule
                    ? "Update Rule"
                    : "Create Rule"}
                </button>

              </div>


            </form>

          </section>

        )}


        {/* =====================================
            TABLE
            ===================================== */}

        {rules.length === 0 ? (

          <div className="targeting-empty">

            <div className="targeting-empty-icon">
              ◈
            </div>

            <h3>
              No targeting rules found
            </h3>

            <p>
              Create a targeting rule to control
              feature flag releases.
            </p>

          </div>

        ) : (

          <div className="targeting-table-wrapper">

            <table className="targeting-table">

              <thead>

                <tr>

                  <th>
                    Rule
                  </th>

                  <th>
                    Feature Flag
                  </th>

                  <th>
                    Type
                  </th>

                  <th>
                    Priority
                  </th>

                  <th>
                    Target
                  </th>

                  <th>
                    Rollout
                  </th>

                  <th>
                    Value
                  </th>

                  <th>
                    Actions
                  </th>

                </tr>

              </thead>


              <tbody>

                {rules.map(
                  (rule) => (

                    <tr
                      key={rule.id}
                    >

                      <td>

                        <strong>
                          {rule.id}
                        </strong>

                      </td>


                      <td>

                        <strong>
                          {getFlagKey(
                            rule.flag_id
                          )}
                        </strong>

                      </td>


                      <td>

                        <span className="rule-type-badge">
                          {rule.rule_type}
                        </span>

                      </td>


                      <td>
                        {rule.priority}
                      </td>


                      <td>

                        {rule.target_users?.length > 0
                          ? `${rule.target_users.length} user(s)`
                          : rule.target_groups?.length > 0
                          ? `${rule.target_groups.length} group(s)`
                          : "—"}

                      </td>


                      <td>

                        {rule.rollout_percentage !== null &&
                        rule.rollout_percentage !== undefined
                          ? `${rule.rollout_percentage}%`
                          : "—"}

                      </td>


                      <td>

                        <span className="rule-value">
                          {rule.value}
                        </span>

                      </td>


                      <td>

                        <div className="rule-actions">

                          <button
                            className="rule-edit-button"
                            onClick={() =>
                              handleEditClick(
                                rule
                              )
                            }
                          >
                            Edit
                          </button>

                          <button
                            className="rule-delete-button"
                            onClick={() =>
                              handleDelete(
                                rule.id
                              )
                            }
                          >
                            Delete
                          </button>

                        </div>

                      </td>

                    </tr>

                  )
                )}

              </tbody>

            </table>

          </div>

        )}

      </main>

    </div>

  );

}


export default TargetingRules;