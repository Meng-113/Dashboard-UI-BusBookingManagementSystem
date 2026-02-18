import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminLayout from "./components/layout/AdminLayout";
import BookingsPage from "./pages/BookingsPage";
import BusesPage from "./pages/BusesPage";
import DashboardPage from "./pages/DashboardPage";
import LocationsPage from "./pages/LocationsPage";
import LoginPage from "./pages/LoginPage";
import OperatorsPage from "./pages/OperatorsPage";
import RoutesPage from "./pages/RoutesPage";
import SchedulesPage from "./pages/SchedulesPage";
import UsersPage from "./pages/UsersPage";

function App() {
  return (
    <Routes>
      <Route path="/admin/login" element={<LoginPage />} />

      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path="bookings" element={<BookingsPage />} />
        <Route path="routes" element={<RoutesPage />} />
        <Route path="schedules" element={<SchedulesPage />} />
        <Route path="buses" element={<BusesPage />} />
        <Route path="locations" element={<LocationsPage />} />
        <Route path="operators" element={<OperatorsPage />} />
        <Route path="users" element={<UsersPage />} />
      </Route>

      <Route path="/" element={<Navigate to="/admin" replace />} />
      <Route path="*" element={<Navigate to="/admin" replace />} />
    </Routes>
  );
}

export default App;
