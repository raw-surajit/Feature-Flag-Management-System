import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Login.css";

import { loginAdmin } from "../services/api";

function Login() {

  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");

  const handleLogin = async (event) => {

  event.preventDefault();

  setError("");

  try {

    const response = await loginAdmin({
      username: username,
      password: password
    });

    const data = response.data;

    localStorage.setItem(
      "access_token",
      data.access_token
    );

    localStorage.setItem(
      "isAuthenticated",
      "true"
    );

    localStorage.setItem(
      "admin_user",
      JSON.stringify(data.user)
    );

    navigate("/admin-dashboard");

  } catch (error) {

    if (error.response) {

      setError(
        error.response.data.detail ||
        "Invalid username or password."
      );

    } else {

      setError(
        "Unable to connect to the server."
      );

    }

  }
};


  return (

    <div className="login-page">

      <div className="login-container">

        {/* LOGO */}

        <div className="login-brand">

          <div className="login-brand-icon">
            ⚑
          </div>

          <span>
            FeatureFlag
          </span>

        </div>


        {/* LOGIN CARD */}

        <div className="login-card">

          <div className="login-header">

            <div className="login-label">
              ADMIN ACCESS
            </div>

            <h1>
              Welcome back
            </h1>

            <p>
              Sign in to access the FeatureFlag
              administration console.
            </p>

          </div>


          <form onSubmit={handleLogin}>

            {/* USERNAME */}

            <div className="form-group">

              <label htmlFor="username">
                Username
              </label>

              <input
                id="username"
                type="text"
                placeholder="Enter your username"
                value={username}
                onChange={(event) =>
                  setUsername(event.target.value)
                }
                autoComplete="username"
                required
              />

            </div>


            {/* PASSWORD */}

            <div className="form-group">

              <label htmlFor="password">
                Password
              </label>

              <input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(event) =>
                  setPassword(event.target.value)
                }
                autoComplete="current-password"
                required
              />

            </div>


            {/* ERROR */}

            {error && (

              <div className="login-error">
                {error}
              </div>

            )}


            {/* LOGIN BUTTON */}

            <button
              type="submit"
              className="login-button"
            >
              Sign In →
            </button>

          </form>


          <div className="login-footer">

            <span>
              Feature Flag Management System
            </span>

          </div>

        </div>


        {/* BACK TO LANDING */}

        <button
          className="back-button"
          onClick={() => navigate("/")}
        >
          ← Back to Home
        </button>

      </div>

    </div>

  );
}

export default Login;