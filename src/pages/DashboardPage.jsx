import { useCallback, useEffect, useMemo, useState } from "react";
import { Bus, Route as RouteIcon, Ticket, Users } from "lucide-react";
import apiClient from "../api/apiClient";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { formatCellValue, getEntityId, toArray } from "../utils/apiHelpers";

function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [stats, setStats] = useState({
    totalBookings: 0,
    totalUsers: 0,
    totalRoutes: 0,
    totalBuses: 0,
  });
  const [recentBookings, setRecentBookings] = useState([]);

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const bookingsRequest = apiClient.get("/admin/bookings").catch((error) => {
        if (error?.response?.status === 404) {
          return apiClient.get("/bookings");
        }
        throw error;
      });

      const [bookingsResponse, usersResponse, routesResponse, busesResponse] = await Promise.allSettled([
        bookingsRequest,
        apiClient.get("/users"),
        apiClient.get("/routes"),
        apiClient.get("/buses"),
      ]);

      const bookings = bookingsResponse.status === "fulfilled" ? toArray(bookingsResponse.value.data) : [];
      const users = usersResponse.status === "fulfilled" ? toArray(usersResponse.value.data) : [];
      const routes = routesResponse.status === "fulfilled" ? toArray(routesResponse.value.data) : [];
      const buses = busesResponse.status === "fulfilled" ? toArray(busesResponse.value.data) : [];

      setStats({
        totalBookings: bookings.length,
        totalUsers: users.length,
        totalRoutes: routes.length,
        totalBuses: buses.length,
      });

      const hasAnyFailure = [bookingsResponse, usersResponse, routesResponse, busesResponse].some(
        (result) => result.status === "rejected"
      );
      if (hasAnyFailure) {
        setError("Some dashboard endpoints failed. Showing partial data.");
      }

      const sortedBookings = [...bookings].sort((first, second) => {
        const firstDate = new Date(first.booking_time || first.created_at || first.createdAt || 0).getTime();
        const secondDate = new Date(second.booking_time || second.created_at || second.createdAt || 0).getTime();
        return secondDate - firstDate;
      });

      setRecentBookings(sortedBookings.slice(0, 6));
    } catch (requestError) {
      setError("Unable to load dashboard data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const statCards = useMemo(
    () => [
      { title: "Total Bookings", value: stats.totalBookings, icon: Ticket },
      { title: "Total Users", value: stats.totalUsers, icon: Users },
      { title: "Total Routes", value: stats.totalRoutes, icon: RouteIcon },
      { title: "Total Buses", value: stats.totalBuses, icon: Bus },
    ],
    [stats]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Dashboard</h1>
          <p className="text-sm text-muted-foreground">Overview of your bus booking system performance.</p>
        </div>
        <Button variant="outline" onClick={loadDashboard}>
          Refresh Data
        </Button>
      </div>

      {error && <p className="rounded-md border border-red-300 bg-red-50 p-2 text-sm text-red-700">{error}</p>}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => (
          <Card key={card.title} className="border-slate-200/80 bg-card/95 backdrop-blur dark:border-slate-800/80">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-semibold">{card.title}</CardTitle>
              <card.icon className="h-4 w-4 text-emerald-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{loading ? "..." : card.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="border-slate-200/80 bg-card/95 backdrop-blur dark:border-slate-800/80">
        <CardHeader>
          <CardTitle>Recent Bookings</CardTitle>
          <CardDescription>Latest booking records from `/bookings`.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Passenger</TableHead>
                <TableHead>Route</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created At</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={5}>Loading recent bookings...</TableCell>
                </TableRow>
              ) : recentBookings.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5}>No bookings yet.</TableCell>
                </TableRow>
              ) : (
                recentBookings.map((booking) => (
                  <TableRow key={getEntityId(booking) || JSON.stringify(booking)}>
                    <TableCell>{formatCellValue(getEntityId(booking))}</TableCell>
                    <TableCell>{formatCellValue(booking.user_full_name || booking.passenger_name || booking.passengerName)}</TableCell>
                    <TableCell>
                      {formatCellValue(
                        booking.route_name ||
                          booking.route ||
                          (booking.origin_name && booking.destination_name
                            ? `${booking.origin_name} -> ${booking.destination_name}`
                            : booking.route_id)
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant={(booking.booking_status || booking.status) === "confirmed" ? "success" : "secondary"}>
                        {formatCellValue(booking.booking_status || booking.status || "pending")}
                      </Badge>
                    </TableCell>
                    <TableCell>{formatCellValue(booking.booking_time || booking.created_at || booking.createdAt)}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

export default DashboardPage;
