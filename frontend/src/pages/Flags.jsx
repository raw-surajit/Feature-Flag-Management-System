import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  getFlags,
  getEnvironments,
  createFlag,
  updateFlag,
  deleteFlag
} from "../services/api";

import FlagTable from "../components/FlagTable";

import "./Flags.css";


function Flags() {

  const navigate = useNavigate();

  const [flags, setFlags] = useState([]);

  const [environments, setEnvironments] = useState([]);

  const [selectedFlag, setSelectedFlag] =
    useState(null);

  const [editingFlag, setEditingFlag] =
    useState(null);

  const [showForm, setShowForm] =
    useState(false);

  const [loading, setLoading] =
    useState(true);

  const [saving, setSaving] =
    useState(false);


  const [formData, setFormData] = useState({

    id: "",

    key: "",

    type: "boolean",

    default_value: "false",

    enabled: false,

    description: "",

    owner_team: "",

    environment_id: ""

  });


  useEffect(() => {

    loadData();

  }, []);


  const loadData = async () => {

    try {

      setLoading(true);

      const [
        flagsResponse,
        environmentsResponse
      ] = await Promise.all([

        getFlags(),

        getEnvironments()

      ]);


      setFlags(
        flagsResponse.data
      );

      setEnvironments(
        environmentsResponse.data
      );


    } catch (error) {

      console.error(
        "Failed to load flags:",
        error
      );

    } finally {

      setLoading(false);

    }

  };


  const handleInputChange = (event) => {

    const {
      name,
      value,
      type,
      checked
    } = event.target;


    setFormData((previous) => ({

      ...previous,

      [name]:
        type === "checkbox"
          ? checked
          : value

    }));

  };


  const handleCreateClick = () => {

    setEditingFlag(null);

    setFormData({

      id: "",

      key: "",

      type: "boolean",

      default_value: "false",

      enabled: false,

      description: "",

      owner_team: "",

      environment_id:
        environments.length > 0
          ? environments[0].id
          : ""

    });

    setShowForm(true);

  };


  const handleEditClick = (flag) => {

    setEditingFlag(flag);

    setFormData({

      id: flag.id || "",

      key: flag.key || "",

      type: flag.type || "boolean",

      default_value:
        String(flag.default_value ?? ""),

      enabled:
        Boolean(flag.enabled),

      description:
        flag.description || "",

      owner_team:
        flag.owner_team || "",

      environment_id:
        flag.environment_id || ""

    });

    setShowForm(true);

    setSelectedFlag(flag);

  };


  const handleCancel = () => {

    setShowForm(false);

    setEditingFlag(null);

    setFormData({

      id: "",

      key: "",

      type: "boolean",

      default_value: "false",

      enabled: false,

      description: "",

      owner_team: "",

      environment_id: ""

    });

  };


  const handleSubmit = async (event) => {

    event.preventDefault();


    if (!formData.key.trim()) {

      alert("Please enter a flag key.");

      return;

    }


    if (!formData.environment_id) {

      alert("Please select an environment.");

      return;

    }


    try {

      setSaving(true);


      const data = {

        key: formData.key.trim(),

        type: formData.type,

        default_value:
          String(formData.default_value),

        enabled: formData.enabled,

        description:
          formData.description.trim() || null,

        owner_team:
          formData.owner_team.trim() || null,

        environment_id:
          formData.environment_id

      };


      if (editingFlag) {

        await updateFlag(
          editingFlag.id,
          data
        );

        alert("Feature flag updated successfully.");

      } else {

        const generatedId =
          formData.id.trim() ||
          `${formData.key.trim()}_${Date.now()}`;


        await createFlag({

          id: generatedId,

          ...data

        });

        alert("Feature flag created successfully.");

      }


      handleCancel();

      await loadData();


    } catch (error) {

      console.error(
        "Failed to save flag:",
        error
      );


      const message =
        error.response?.data?.detail ||
        "Failed to save feature flag.";


      alert(message);

    } finally {

      setSaving(false);

    }

  };


  const handleDeleteClick = async (flag) => {

    const confirmed =
      window.confirm(
        `Are you sure you want to delete the flag "${flag.key}"?`
      );


    if (!confirmed) {

      return;

    }


    try {

      await deleteFlag(flag.id);

      alert("Feature flag deleted successfully.");

      setSelectedFlag(null);

      await loadData();


    } catch (error) {

      console.error(
        "Failed to delete flag:",
        error
      );


      const message =
        error.response?.data?.detail ||
        "Failed to delete feature flag.";


      alert(message);

    }

  };


  const handleTypeChange = (event) => {

    const type =
      event.target.value;


    let defaultValue = "false";


    if (type === "string") {

      defaultValue = "";

    }


    if (type === "number") {

      defaultValue = "0";

    }


    setFormData((previous) => ({

      ...previous,

      type,

      default_value: defaultValue

    }));

  };


  if (loading) {

    return (

      <div className="flags-loading">

        Loading feature flags...

      </div>

    );

  }


  return (

    <div className="flags-page">


      {/* HEADER */}

      <header className="flags-header">

        <div>

          <div className="flags-label">
            FEATURE FLAGS
          </div>

          <h1>
            Feature Flags
          </h1>

          <p>
            Create, update and manage
            feature flags.
          </p>

        </div>


        <div className="flags-header-actions">

          <button
            className="new-flag-button"
            onClick={handleCreateClick}
          >
            + New Flag
          </button>


          <button
            className="back-dashboard-button"
            onClick={() =>
              navigate("/admin-dashboard")
            }
          >
            ← Dashboard
          </button>

        </div>

      </header>


      {/* CONTENT */}

      <main className="flags-content">


        {/* CREATE / EDIT FORM */}

        {showForm && (

          <section className="flag-form">

            <h2>

              {editingFlag
                ? "Edit Feature Flag"
                : "Create New Feature Flag"}

            </h2>


            <form
              onSubmit={handleSubmit}
            >


              <div className="flag-form-grid">


                {/* FLAG ID */}

                {!editingFlag && (

                  <div className="flag-form-group">

                    <label>
                      Flag ID
                    </label>

                    <input
                      type="text"
                      name="id"
                      value={formData.id}
                      onChange={handleInputChange}
                      placeholder="Optional - generated automatically"
                    />

                  </div>

                )}


                {/* FLAG KEY */}

                <div className="flag-form-group">

                  <label>
                    Flag Key *
                  </label>

                  <input
                    type="text"
                    name="key"
                    value={formData.key}
                    onChange={handleInputChange}
                    placeholder="e.g. dark_mode"
                    required
                  />

                </div>


                {/* TYPE */}

                <div className="flag-form-group">

                  <label>
                    Type
                  </label>

                  <select
                    name="type"
                    value={formData.type}
                    onChange={handleTypeChange}
                  >

                    <option value="boolean">
                      Boolean
                    </option>

                    <option value="string">
                      String
                    </option>

                    <option value="number">
                      Number
                    </option>

                  </select>

                </div>


                {/* DEFAULT VALUE */}

                <div className="flag-form-group">

                  <label>
                    Default Value
                  </label>

                  <input
                    type={
                      formData.type === "number"
                        ? "number"
                        : "text"
                    }
                    name="default_value"
                    value={formData.default_value}
                    onChange={handleInputChange}
                    placeholder="Default value"
                  />

                </div>


                {/* ENVIRONMENT */}

                <div className="flag-form-group">

                  <label>
                    Environment *
                  </label>

                  <select
                    name="environment_id"
                    value={formData.environment_id}
                    onChange={handleInputChange}
                    required
                  >

                    <option value="">
                      Select Environment
                    </option>


                    {environments.map(
                      (environment) => (

                        <option
                          key={environment.id}
                          value={environment.id}
                        >
                          {environment.name}
                        </option>

                      )
                    )}

                  </select>

                </div>


                {/* OWNER TEAM */}

                <div className="flag-form-group">

                  <label>
                    Owner Team
                  </label>

                  <input
                    type="text"
                    name="owner_team"
                    value={formData.owner_team}
                    onChange={handleInputChange}
                    placeholder="e.g. Frontend Team"
                  />

                </div>


                {/* DESCRIPTION */}

                <div className="flag-form-group">

                  <label>
                    Description
                  </label>

                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    placeholder="Describe what this feature flag controls..."
                  />

                </div>


                {/* ENABLED */}

                <div className="flag-form-group">

                  <label>
                    Flag Status
                  </label>

                  <label
                    className="flag-enabled-control"
                  >

                    <input
                      type="checkbox"
                      name="enabled"
                      checked={formData.enabled}
                      onChange={handleInputChange}
                    />

                    <span>
                      {formData.enabled
                        ? "Enabled"
                        : "Disabled"}
                    </span>

                  </label>

                </div>


              </div>


              {/* FORM ACTIONS */}

              <div className="flag-form-actions">

                <button
                  type="submit"
                  className="save-flag-button"
                  disabled={saving}
                >

                  {saving
                    ? "Saving..."
                    : editingFlag
                      ? "Update Flag"
                      : "Create Flag"}

                </button>


                <button
                  type="button"
                  className="cancel-flag-button"
                  onClick={handleCancel}
                  disabled={saving}
                >
                  Cancel
                </button>

              </div>


            </form>

          </section>

        )}


        {/* FLAG TABLE */}

        <FlagTable
          flags={flags}
          selectedFlag={selectedFlag}
          onSelectFlag={setSelectedFlag}
          onEditFlag={handleEditClick}
          onDeleteFlag={handleDeleteClick}
        />


      </main>

    </div>

  );

}


export default Flags;