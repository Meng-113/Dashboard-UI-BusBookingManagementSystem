import { useMemo, useState } from "react";
import {
  Bus,
  CalendarDays,
  LayoutDashboard,
  MapPin,
  Route as RouteIcon,
  Ticket,
  Users,
  UserSquare2,
} from "lucide-react";
import { Outlet } from "react-router-dom";
import { cn } from "../../lib/utils";
import HeaderBar from "./HeaderBar";
import Sidebar from "./Sidebar";

function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = useMemo(
    () => [
      { label: "Dashboard", path: "/admin", icon: LayoutDashboard },
      { label: "Bookings", path: "/admin/bookings", icon: Ticket },
      { label: "Routes", path: "/admin/routes", icon: RouteIcon },
      { label: "Schedules", path: "/admin/schedules", icon: CalendarDays },
      { label: "Buses", path: "/admin/buses", icon: Bus },
      { label: "Locations", path: "/admin/locations", icon: MapPin },
      { label: "Operators", path: "/admin/operators", icon: UserSquare2 },
      { label: "Users", path: "/admin/users", icon: Users },
    ],
    []
  );

  return (
    <div className="min-h-screen">
      <Sidebar
        navItems={navItems}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((previous) => !previous)}
        mobileOpen={mobileOpen}
        onMobileOpenChange={setMobileOpen}
      />

      <div className={cn("min-h-screen transition-all", collapsed ? "lg:pl-20" : "lg:pl-72")}>
        <HeaderBar onOpenMobileMenu={() => setMobileOpen(true)} />
        <main className="p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
