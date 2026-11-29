import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import LandingPage from "./pages/LandingPage/LandingPage.jsx";
import LoginPage from "./pages/LoginPage/LoginPage.jsx";
import OfficialPage from "./pages/OfficialPage/OfficialPage.jsx";
import AppLayout from "./components/AppLayout/AppLayout.jsx";
import ProtectedRoute from "./components/ProtectedRoute/ProtectedRoute.jsx";
import Dashboard from "./components/Dashboard/Dashboard.jsx";
import Game from "./components/Game/Game.jsx";
import Results from "./components/Results/Results.jsx";
import History from "./components/History/History.jsx";
import Ranking from "./components/Ranking/Ranking.jsx";
import Admin from "./components/Admin/Admin.jsx";
function AdminAccess() {
  return (
    <ProtectedRoute adminOnly>
      <Admin />
    </ProtectedRoute>
  );
}
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/app" element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route element={<OfficialPage />}>
            <Route index element={<Dashboard />} />
            <Route path="game" element={<Game />} />
            <Route path="results" element={<Results />} />
            <Route path="history" element={<History />} />
            <Route path="ranking" element={<Ranking />} />
            <Route path="admin" element={<AdminAccess />} />
          </Route>
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
