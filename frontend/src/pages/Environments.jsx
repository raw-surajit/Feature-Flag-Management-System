import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  getEnvironments
} from "../services/api";

import "./Environments.css";

function Environments() {

  const navigate = useNavigate();

  const [environments, setEnvironments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");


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
   * LOGOUT
   */

  const handleLogout = () => {

    localStorage.removeItem(
      "isAuthenticated"
    );

    navigate("/login");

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


        <button
          className="environments-logout"
          onClick={handleLogout}
        >
          Logout
        </button>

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


          <button
            className="back-dashboard-button"
            onClick={() =>
              navigate("/admin-dashboard")
            }
          >
            ← Admin Dashboard
          </button>

        </div>


        {/* =====================================
            ERROR MESSAGE
            ===================================== */}

        {error && (

          <div className="environment-error">

            {error}

            <button
              onClick={loadEnvironments}
            >
              Retry
            </button>

          </div>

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