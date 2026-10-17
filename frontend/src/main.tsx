
import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import App from "./App";
import Auth from "./Auth";
import RoleDashboard from "./Dashboards";
import HostAdmin from "./host-admin/HostAdmin";

import "./styles.css";

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        {/* Public homepage */}
        <Route path="/" element={<App />} />

        {/* Login and registration */}
        <Route path="/login" element={<Auth />} />

        {/* Role dashboards */}
        <Route
          path="/dashboard/faculty"
          element={<RoleDashboard role="faculty" />}
        />
        <Route
          path="/dashboard/hod"
          element={<RoleDashboard role="hod" />}
        />
        <Route
          path="/dashboard/coordinator"
          element={<RoleDashboard role="coordinator" />}
        />

        {/* Restricted Host Admin portal */}
        <Route path="/host-admin" element={<HostAdmin />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);
