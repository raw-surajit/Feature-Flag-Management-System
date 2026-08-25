import { useState } from "react";

import {
  createTargetingRule,
  deleteTargetingRule
} from "../services/api";

function TargetingPanel({
  flag,
  rules,
  onRefresh
}) {

  const [ruleType, setRuleType] = useState("user");
  const [targetUsers, setTargetUsers] = useState("");
  const [targetGroups, setTargetGroups] = useState("");
  const [rolloutPercentage, setRolloutPercentage] = useState(50);
  const [value, setValue] = useState(true);

  const [saving, setSaving] = useState(false);


  if (!flag) {

    return (

      <div className="dashboard-card">

        <div className="empty-state">
          Select a feature flag to configure targeting.
        </div>

      </div>

    );

  }


  const handleCreateRule = async () => {

    try {

      setSaving(true);

      const payload = {
        id: crypto.randomUUID(),
        flag_id: flag.id,
        rule_type: ruleType,
        priority: rules.length + 1,
        target_users:
          targetUsers
            ? targetUsers
                .split(",")
                .map((user) => user.trim())
            : null,

        target_groups:
          targetGroups
            ? targetGroups
                .split(",")
                .map((group) => group.trim())
            : null,

        rollout_percentage:
          ruleType === "percentage"
            ? rolloutPercentage
            : null,

        value
      };


      await createTargetingRule(payload);

      setTargetUsers("");
      setTargetGroups("");
      setRolloutPercentage(50);

      await onRefresh();

    } catch (error) {

      console.error(
        "Failed to create targeting rule:",
        error
      );

    } finally {

      setSaving(false);

    }

  };


  const handleDeleteRule = async (ruleId) => {

    try {

      await deleteTargetingRule(ruleId);

      await onRefresh();

    } catch (error) {

      console.error(
        "Failed to delete targeting rule:",
        error
      );

    }

  };


  return (

    <div className="dashboard-card">

      <div className="card-header">

        <div>

          <h2>
            Targeting Configuration
          </h2>

          <p>
            Configure how <strong>{flag.key}</strong> is released.
          </p>

        </div>

      </div>


      <div className="targeting-layout">


        {/* EXISTING RULES */}

        <div className="existing-rules">

          <h3>
            Existing Rules
          </h3>


          {rules.length === 0 ? (

            <div className="small-empty">
              No targeting rules configured.
            </div>

          ) : (

            rules.map((rule) => (

              <div
                className="rule-card"
                key={rule.id}
              >

                <div className="rule-header">

                  <span className="rule-type">
                    {rule.rule_type}
                  </span>

                  <button
                    className="delete-rule"
                    onClick={() =>
                      handleDeleteRule(rule.id)
                    }
                  >
                    Delete
                  </button>

                </div>


                <div className="rule-details">

                  <span>
                    Priority: {rule.priority}
                  </span>

                  {rule.rollout_percentage !== null &&
                    rule.rollout_percentage !== undefined && (

                    <span>
                      Rollout: {rule.rollout_percentage}%
                    </span>

                  )}

                </div>

              </div>

            ))

          )}

        </div>


        {/* CREATE RULE */}

        <div className="rule-form">

          <h3>
            Add Targeting Rule
          </h3>


          <label>
            Rule Type
          </label>

          <select
            value={ruleType}
            onChange={(event) =>
              setRuleType(event.target.value)
            }
          >

            <option value="user">
              User Targeting
            </option>

            <option value="group">
              Group Targeting
            </option>

            <option value="percentage">
              Percentage Rollout
            </option>

          </select>


          {ruleType === "user" && (

            <>

              <label>
                User IDs
              </label>

              <input
                value={targetUsers}
                onChange={(event) =>
                  setTargetUsers(event.target.value)
                }
                placeholder="user1, user2, user3"
              />

            </>

          )}


          {ruleType === "group" && (

            <>

              <label>
                Groups
              </label>

              <input
                value={targetGroups}
                onChange={(event) =>
                  setTargetGroups(event.target.value)
                }
                placeholder="beta, internal"
              />

            </>

          )}


          {ruleType === "percentage" && (

            <div className="rollout-control">

              <div className="rollout-value">

                <span>
                  Rollout Percentage
                </span>

                <strong>
                  {rolloutPercentage}%
                </strong>

              </div>


              <input
                type="range"
                min="0"
                max="100"
                value={rolloutPercentage}
                onChange={(event) =>
                  setRolloutPercentage(
                    Number(event.target.value)
                  )
                }
              />


              <div className="slider-labels">

                <span>
                  0%
                </span>

                <span>
                  100%
                </span>

              </div>

            </div>

          )}


          <label>
            Return Value
          </label>

          <select
            value={String(value)}
            onChange={(event) =>
              setValue(
                event.target.value === "true"
              )
            }
          >

            <option value="true">
              Enabled / True
            </option>

            <option value="false">
              Disabled / False
            </option>

          </select>


          <button
            className="primary-button full-width"
            onClick={handleCreateRule}
            disabled={saving}
          >
            {saving
              ? "Saving..."
              : "Add Targeting Rule"}
          </button>

        </div>

      </div>

    </div>

  );
}

export default TargetingPanel;