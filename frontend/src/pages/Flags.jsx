import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  getFlags
} from "../services/api";

import FlagTable from "../components/FlagTable";

import "./Flags.css";


function Flags() {

  const navigate = useNavigate();

  const [flags, setFlags] = useState([]);

  const [selectedFlag, setSelectedFlag] =
    useState(null);

  const [loading, setLoading] =
    useState(true);


  useEffect(() => {

    loadFlags();

  }, []);


  const loadFlags = async () => {

    try {

      setLoading(true);

      const response =
        await getFlags();

      setFlags(response.data);

    } catch (error) {

      console.error(
        "Failed to load flags:",
        error
      );

    } finally {

      setLoading(false);

    }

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


        <button
          className="back-dashboard-button"
          onClick={() =>
            navigate("/admin-dashboard")
          }
        >
          ← Dashboard
        </button>

      </header>


      {/* CONTENT */}

      <main className="flags-content">

        <FlagTable
          flags={flags}
          selectedFlag={selectedFlag}
          onSelectFlag={setSelectedFlag}
        />

      </main>


    </div>

  );

}


export default Flags;