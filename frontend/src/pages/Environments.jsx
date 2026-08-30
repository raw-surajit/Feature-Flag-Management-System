import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  getEnvironments,
  createEnvironment,
  updateEnvironment,
  deleteEnvironment
} from "../services/api";

import "./Environments.css";

function Environments() {

  const navigate = useNavigate();

  const [environments, setEnvironments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingEnvironment, setEditingEnvironment] = useState(null);

  const [formData, setFormData] = useState({
    id: "",
    name: "",
    description: ""
  });

  const [saving, setSaving] = useState(false);


  /*
   * LOAD ENVIRONMENTS
   */

  useEffect(() => {

    loadEnvironments();

  }, []);


  const loadEnvironments = async () => {

    try {

      setLoading(true);
      setError("");

      const response = await getEnvironments();

      setEnvironments(response.data);

    } catch (error) {

      console.error(
        "Failed to load environments:",
        error
      );

      setError(
        "Unable to load environments."
      );

    } finally {

      setLoading(false);

    }

  };


  /*
   * FORM HANDLING
   */

  const handleInputChange = (event) => {

    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));

  };


  /*
   * OPEN CREATE FORM
   */

  const handleCreateClick = () => {

    setEditingEnvironment(null);

    setFormData({
      id: "",
      name: "",
      description: ""
    });

    setShowForm(true);

    setError("");

  };


  /*
   * OPEN EDIT FORM
   */

  const handleEditClick = (environment) => {

    setEditingEnvironment(environment);

    setFormData({
      id: environment.id || "",
      name: environment.name || "",
      description: environment.description || ""
    });

    setShowForm(true);

    setError("");

  };


  /*
   * CLOSE FORM
   */

  const handleCancel = () => {

    setShowForm(false);

    setEditingEnvironment(null);

    setFormData({
      id: "",
      name: "",
      description: ""
    });

  };


  /*
   * CREATE / UPDATE
   */

  const handleSubmit = async (event) => {

    event.preventDefault();

    if (!formData.id.trim()) {

      setError("Environment ID is required.");

      return;

    }

    if (!formData.name.trim()) {

      setError("Environment name is required.");

      return;

    }


    try {

      setSaving(true);
      setError("");


      if (editingEnvironment) {

        await updateEnvironment(
          editingEnvironment.id,
          {
            name: formData.name,
            description:
              formData.description || null
          }
        );

      } else {

        await createEnvironment({
          id: formData.id,
          name: formData.name,
          description:
            formData.description || null
        });

      }


      await loadEnvironments();

      handleCancel();

    } catch (error) {

      console.error(
        "Failed to save environment:",
        error
      );

      const message =
        error?.response?.data?.detail ||
        "Unable to save environment.";

      setError(message);

    } finally {

      setSaving(false);

    }

  };


  /*
   * DELETE ENVIRONMENT
   */

  const handleDeleteClick = async (environment) => {

    const confirmed = window.confirm(
      `Are you sure you want to delete the environment "${environment.name}"?`
    );

    if (!confirmed) {
      return;
    }


    try {

      setError("");

      await deleteEnvironment(
        environment.id
      );

      await loadEnvironments();

    } catch (error) {

      console.error(
        "Failed to delete environment:",
        error
      );

      const message =
        error?.response?.data?.detail ||
        "Unable to delete environment.";

      setError(message);

    }

  };



  /*
   * LOADING
   */

  if (loading) {

    return (
      <div className="environments-loading">
        Loading environments...
      </div>
    );

  }


  return (

    <div className="environments-page">


      {/* =====================================
          HEADER
          ===================================== */}

      <header className="environments-header">

        <div className="environments-header-left">

  <div className="environments-label">
    ADMIN CONSOLE
  </div>

  <h1>
    Environments
  </h1>

  <p>
    Manage the environments used to
    control feature flag releases.
  </p>

</div>


<div className="environment-toolbar-actions">

  <button
    className="create-environment-button"
    onClick={handleCreateClick}
  >
    + New Environment
  </button>


  <button
    className="back-dashboard-button"
    onClick={() =>
      navigate("/admin-dashboard")
    }
  >
    ← Admin Dashboard
  </button>

</div>

      </header>


      {/* =====================================
          MAIN CONTENT
          ===================================== */}

      <main className="environments-content">


        {/* =====================================
            TOOLBAR
            ===================================== */}

        <div className="environments-toolbar">

          <div>

            <h2>
              Available Environments
            </h2>

            <p>

              {environments.length}

              {" "}

              environment
              {environments.length !== 1
                ? "s"
                : ""}

              {" "}configured

            </p>

          </div>



        </div>


        {/* =====================================
            ERROR MESSAGE
            ===================================== */}

        {error && (

          <div className="environment-error">

            <span>
              {error}
            </span>

            <button
              onClick={() => setError("")}
            >
              ×
            </button>

          </div>

        )}


        {/* =====================================
            CREATE / EDIT FORM
            ===================================== */}

        {showForm && (

          <section className="environment-form-card">

            <div className="environment-form-header">

              <div>

                <h2>
                  {editingEnvironment
                    ? "Edit Environment"
                    : "Create New Environment"}
                </h2>

                <p>
                  {editingEnvironment
                    ? "Update the environment details."
                    : "Add a new environment to your feature flag system."}
                </p>

              </div>

            </div>


            <form
              className="environment-form"
              onSubmit={handleSubmit}
            >


              {/* ID */}

              <div className="environment-form-group">

                <label htmlFor="environment-id">
                  Environment ID
                </label>

                <input
                  id="environment-id"
                  name="id"
                  type="text"
                  value={formData.id}
                  onChange={handleInputChange}
                  placeholder="e.g. staging"
                  disabled={Boolean(editingEnvironment)}
                />

                {!editingEnvironment && (
                  <small>
                    Use a unique ID such as dev, staging or production.
                  </small>
                )}

              </div>


              {/* NAME */}

              <div className="environment-form-group">

                <label htmlFor="environment-name">
                  Environment Name
                </label>

                <input
                  id="environment-name"
                  name="name"
                  type="text"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="e.g. Staging"
                />

              </div>


              {/* DESCRIPTION */}

              <div className="environment-form-group">

                <label htmlFor="environment-description">
                  Description
                </label>

                <textarea
                  id="environment-description"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Describe this environment..."
                  rows="4"
                />

              </div>


              {/* ACTIONS */}

              <div className="environment-form-actions">

                <button
                  type="button"
                  className="environment-cancel-button"
                  onClick={handleCancel}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="environment-save-button"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingEnvironment
                      ? "Update Environment"
                      : "Create Environment"}
                </button>

              </div>


            </form>

          </section>

        )}


        {/* =====================================
            ENVIRONMENT LIST
            ===================================== */}

        <section className="environment-grid">


          {environments.length === 0 ? (

            <div className="empty-environments">

              <div className="empty-icon">
                ◉
              </div>

              <h3>
                No environments found
              </h3>

              <p>
                No environments have been
                configured yet.
              </p>

              <button
                className="create-environment-button empty-create-button"
                onClick={handleCreateClick}
              >
                + Create Environment
              </button>

            </div>

          ) : (

            environments.map(
              (environment) => (

                <article
                  key={environment.id}
                  className="environment-card"
                >


                  {/* CARD HEADER */}

                  <div className="environment-card-header">

                    <div className="environment-icon">
                      ◉
                    </div>

                    <span className="environment-status">
                      Active
                    </span>

                  </div>


                  {/* ENVIRONMENT NAME */}

                  <h3>
                    {environment.name}
                  </h3>


                  {/* ENVIRONMENT ID */}

                  <div className="environment-id">

                    <span>
                      Environment ID
                    </span>

                    <strong>
                      {environment.id}
                    </strong>

                  </div>


                  {/* DESCRIPTION */}

                  <p className="environment-description">

                    {environment.description ||
                      "No description provided."}

                  </p>


                  {/* CARD ACTIONS */}

                  <div className="environment-actions">

                    <button
                      className="environment-edit-button"
                      onClick={() =>
                        handleEditClick(environment)
                      }
                    >
                      Edit
                    </button>


                    <button
                      className="environment-delete-button"
                      onClick={() =>
                        handleDeleteClick(environment)
                      }
                    >
                      Delete
                    </button>

                  </div>


                </article>

              )
            )

          )}

        </section>


      </main>

    </div>

  );

}

export default Environments;