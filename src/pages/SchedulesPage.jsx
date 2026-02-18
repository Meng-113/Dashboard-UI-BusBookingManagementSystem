import { useCallback, useEffect, useMemo, useState } from "react";
import { Armchair, Pencil, Plus, RefreshCcw, Trash2 } from "lucide-react";
import apiClient from "../api/apiClient";
import SeatMap from "../components/SeatMap";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../components/ui/dialog";
import { Input } from "../components/ui/input";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "../components/ui/sheet";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { formatCellValue, getEntityId, toArray } from "../utils/apiHelpers";

const initialScheduleForm = {
  bus_id: "",
  route_id: "",
  departure_datetime: "",
  arrival_datetime: "",
  price: "",
  available_seats: "",
  status: "active",
};

function toInputDateTime(value) {
  if (!value) {
    return "";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  const pad = (number) => String(number).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(
    date.getMinutes()
  )}`;
}

function SchedulesPage() {
  const [schedules, setSchedules] = useState([]);
  const [buses, setBuses] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState(null);
  const [formData, setFormData] = useState(initialScheduleForm);
  const [submitting, setSubmitting] = useState(false);

  const [seatSheetOpen, setSeatSheetOpen] = useState(false);
  const [activeSchedule, setActiveSchedule] = useState(null);
  const [scheduleSeats, setScheduleSeats] = useState([]);
  const [seatLoading, setSeatLoading] = useState(false);
  const [seatError, setSeatError] = useState("");

  const busMap = useMemo(
    () =>
      buses.reduce((map, bus) => {
        map[bus.bus_id] = bus.bus_name;
        return map;
      }, {}),
    [buses]
  );

  const locationMap = useMemo(
    () =>
      locations.reduce((map, location) => {
        map[location.location_id] = location.name;
        return map;
      }, {}),
    [locations]
  );

  const routeMap = useMemo(
    () =>
      routes.reduce((map, route) => {
        const originName = locationMap[route.origin_location_id];
        const destinationName = locationMap[route.destination_location_id];
        map[route.route_id] =
          originName && destinationName
            ? `${originName} -> ${destinationName}`
            : `Route #${route.route_id}`;
        return map;
      }, {}),
    [routes, locationMap]
  );

  const fetchSchedules = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const [schedulesResponse, busesResponse, routesResponse, locationsResponse] = await Promise.all([
        apiClient.get("/schedules"),
        apiClient.get("/buses"),
        apiClient.get("/routes"),
        apiClient.get("/locations"),
      ]);
      setSchedules(toArray(schedulesResponse.data));
      setBuses(toArray(busesResponse.data));
      setRoutes(toArray(routesResponse.data));
      setLocations(toArray(locationsResponse.data));
    } catch (requestError) {
      const message =
        requestError?.response?.data?.message || requestError?.response?.data?.error || "Unable to load schedules.";
      setError(message);
      setSchedules([]);
      setBuses([]);
      setRoutes([]);
      setLocations([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSchedules();
  }, [fetchSchedules]);

  const openCreateDialog = () => {
    setEditingSchedule(null);
    setFormData(initialScheduleForm);
    setDialogOpen(true);
  };

  const openEditDialog = (schedule) => {
    setEditingSchedule(schedule);
    setFormData({
      bus_id: schedule.bus_id ? String(schedule.bus_id) : "",
      route_id: schedule.route_id ? String(schedule.route_id) : "",
      departure_datetime: toInputDateTime(schedule.departure_datetime),
      arrival_datetime: toInputDateTime(schedule.arrival_datetime),
      price: schedule.price ?? "",
      available_seats: schedule.available_seats ?? "",
      status: schedule.status ?? "active",
    });
    setDialogOpen(true);
  };

  const onInputChange = (event) => {
    const { name, value } = event.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
  };

  const closeDialog = () => {
    setDialogOpen(false);
    setEditingSchedule(null);
    setFormData(initialScheduleForm);
  };

  const saveSchedule = async (event) => {
    event.preventDefault();

    const payload = {
      bus_id: Number(formData.bus_id),
      route_id: Number(formData.route_id),
      departure_datetime: formData.departure_datetime,
      arrival_datetime: formData.arrival_datetime,
      price: Number(formData.price),
      available_seats: Number(formData.available_seats),
      status: formData.status,
    };

    try {
      setSubmitting(true);
      if (editingSchedule) {
        const scheduleId = editingSchedule?.schedule_id ?? getEntityId(editingSchedule);
        await apiClient.put(`/schedules/${scheduleId}`, payload);
      } else {
        await apiClient.post("/schedules", payload);
      }
      closeDialog();
      fetchSchedules();
    } catch (requestError) {
      const message =
        requestError?.response?.data?.message || requestError?.response?.data?.error || "Unable to save schedule.";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  const deleteSchedule = async (schedule) => {
    const scheduleId = schedule?.schedule_id ?? getEntityId(schedule);
    if (!scheduleId) {
      return;
    }

    const confirmed = window.confirm("Delete this schedule?");
    if (!confirmed) {
      return;
    }

    try {
      await apiClient.delete(`/schedules/${scheduleId}`);
      fetchSchedules();
    } catch (requestError) {
      const message =
        requestError?.response?.data?.message || requestError?.response?.data?.error || "Unable to delete schedule.";
      setError(message);
    }
  };

  const loadScheduleSeats = useCallback(async (schedule) => {
    if (!schedule) {
      return;
    }

    const scheduleId = schedule?.schedule_id ?? getEntityId(schedule);
    if (!scheduleId) {
      return;
    }

    try {
      setSeatLoading(true);
      setSeatError("");
      const response = await apiClient.get(`/schedules/${scheduleId}/seats`);
      setScheduleSeats(toArray(response.data));
    } catch (requestError) {
      const message =
        requestError?.response?.data?.message ||
        requestError?.response?.data?.error ||
        "Unable to load seat map for this schedule.";
      setSeatError(message);
      setScheduleSeats([]);
    } finally {
      setSeatLoading(false);
    }
  }, []);

  const openSeatSheet = async (schedule) => {
    setActiveSchedule(schedule);
    setSeatSheetOpen(true);
    await loadScheduleSeats(schedule);
  };

  const seatNumbers = useMemo(
    () => scheduleSeats.map((seat) => Number(seat.seat_number)).filter(Number.isFinite),
    [scheduleSeats]
  );

  const bookedSeats = useMemo(
    () =>
      scheduleSeats
        .filter((seat) => Boolean(seat.is_booked))
        .map((seat) => Number(seat.seat_number))
        .filter(Number.isFinite),
    [scheduleSeats]
  );

  const totalSeats = useMemo(() => {
    if (seatNumbers.length > 0) {
      return Math.max(...seatNumbers);
    }

    const fallback = Number(activeSchedule?.available_seats);
    if (Number.isFinite(fallback) && fallback > 0) {
      return fallback;
    }

    return 40;
  }, [seatNumbers, activeSchedule]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Schedules</h1>
          <p className="text-sm text-muted-foreground">Manage schedules and inspect taken seats for each schedule.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={fetchSchedules}>
            <RefreshCcw className="mr-2 h-4 w-4" />
            Refresh
          </Button>
          <Button onClick={openCreateDialog}>
            <Plus className="mr-2 h-4 w-4" />
            New Schedule
          </Button>
        </div>
      </div>

      {error && <p className="rounded-md border border-red-300 bg-red-50 p-2 text-sm text-red-700">{error}</p>}

      <Card className="border-slate-200/80 bg-card/95 backdrop-blur dark:border-slate-800/80">
        <CardHeader>
          <CardTitle>Schedule List</CardTitle>
          <CardDescription>Use names for buses and routes. Seats action shows booked seats for each schedule.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Bus</TableHead>
                <TableHead>Route</TableHead>
                <TableHead>Departure</TableHead>
                <TableHead>Arrival</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Available</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={9}>Loading schedules...</TableCell>
                </TableRow>
              ) : schedules.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9}>No schedules found.</TableCell>
                </TableRow>
              ) : (
                schedules.map((schedule) => (
                  <TableRow key={schedule.schedule_id || getEntityId(schedule) || JSON.stringify(schedule)}>
                    <TableCell>{formatCellValue(schedule.schedule_id || getEntityId(schedule))}</TableCell>
                    <TableCell>
                      {busMap[schedule.bus_id] ? `${busMap[schedule.bus_id]}` : `Bus #${formatCellValue(schedule.bus_id)}`}
                    </TableCell>
                    <TableCell>
                      {routeMap[schedule.route_id] ? `${routeMap[schedule.route_id]}` : `Route #${formatCellValue(schedule.route_id)}`}
                    </TableCell>
                    <TableCell>{formatCellValue(schedule.departure_datetime)}</TableCell>
                    <TableCell>{formatCellValue(schedule.arrival_datetime)}</TableCell>
                    <TableCell>{formatCellValue(schedule.price)}</TableCell>
                    <TableCell>{formatCellValue(schedule.available_seats)}</TableCell>
                    <TableCell>
                      <Badge variant={schedule.status === "active" ? "success" : "secondary"}>
                        {formatCellValue(schedule.status)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-2">
                        <Button size="sm" variant="outline" onClick={() => openSeatSheet(schedule)}>
                          <Armchair className="mr-1 h-4 w-4" />
                          Seats
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => openEditDialog(schedule)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="destructive" onClick={() => deleteSchedule(schedule)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingSchedule ? "Edit Schedule" : "Create Schedule"}</DialogTitle>
            <DialogDescription>Select bus and route by name, then fill schedule fields.</DialogDescription>
          </DialogHeader>
          <form className="space-y-4" onSubmit={saveSchedule}>
            <div className="space-y-1">
              <label className="text-sm font-semibold">Bus</label>
              <select
                name="bus_id"
                className="flex h-10 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
                value={formData.bus_id}
                onChange={onInputChange}
                required
              >
                <option value="" disabled>
                  Select bus
                </option>
                {buses.map((bus) => (
                  <option key={bus.bus_id} value={bus.bus_id}>
                    {bus.bus_name} ({bus.bus_type})
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-sm font-semibold">Route</label>
              <select
                name="route_id"
                className="flex h-10 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
                value={formData.route_id}
                onChange={onInputChange}
                required
              >
                <option value="" disabled>
                  Select route
                </option>
                {routes.map((route) => {
                  const label = routeMap[route.route_id] || `Route #${route.route_id}`;
                  return (
                    <option key={route.route_id} value={route.route_id}>
                      {label}
                    </option>
                  );
                })}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-sm font-semibold">Departure</label>
              <Input
                type="datetime-local"
                name="departure_datetime"
                value={formData.departure_datetime}
                onChange={onInputChange}
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-semibold">Arrival</label>
              <Input
                type="datetime-local"
                name="arrival_datetime"
                value={formData.arrival_datetime}
                onChange={onInputChange}
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-semibold">Price</label>
              <Input type="number" name="price" value={formData.price} onChange={onInputChange} required />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-semibold">Available Seats</label>
              <Input
                type="number"
                name="available_seats"
                value={formData.available_seats}
                onChange={onInputChange}
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-semibold">Status</label>
              <Input name="status" value={formData.status} onChange={onInputChange} placeholder="active / inactive" required />
            </div>
            <DialogFooter>
              <Button type="button" variant="secondary" onClick={closeDialog}>
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? "Saving..." : "Save Schedule"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Sheet open={seatSheetOpen} onOpenChange={setSeatSheetOpen}>
        <SheetContent side="right" className="flex w-full flex-col sm:max-w-xl">
          <SheetHeader>
            <SheetTitle>Schedule Seat Map</SheetTitle>
            <SheetDescription>
              Schedule ID: {formatCellValue(activeSchedule?.schedule_id || getEntityId(activeSchedule || {}))} | Bus:{" "}
              {busMap[activeSchedule?.bus_id] || formatCellValue(activeSchedule?.bus_id)}
            </SheetDescription>
          </SheetHeader>

          <div className="mt-4 flex-1 space-y-4 overflow-y-auto pr-1">
            {seatError && <p className="rounded-md border border-red-300 bg-red-50 p-2 text-sm text-red-700">{seatError}</p>}

            {seatLoading ? (
              <p className="text-sm text-muted-foreground">Loading seat map...</p>
            ) : seatError ? null : scheduleSeats.length > 0 ? (
              <>
                <SeatMap
                  totalSeats={totalSeats}
                  bookedSeats={bookedSeats}
                  selectedSeats={[]}
                  onToggleSeat={() => {}}
                  readOnly
                />

                <div className="rounded-md border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900">
                  <p className="text-sm font-semibold">Seat Summary</p>
                  <p className="mt-1 text-sm text-muted-foreground">Booked: {bookedSeats.length}</p>
                  <p className="text-sm text-muted-foreground">Available: {Math.max(totalSeats - bookedSeats.length, 0)}</p>
                </div>
              </>
            ) : (
              <p className="text-sm text-muted-foreground">No seat data.</p>
            )}
          </div>

          <SheetFooter className="border-t pt-4">
            <Button variant="outline" onClick={() => loadScheduleSeats(activeSchedule)} disabled={seatLoading || !activeSchedule}>
              Refresh Seats
            </Button>
            <Button variant="secondary" onClick={() => setSeatSheetOpen(false)}>
              Close
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  );
}

export default SchedulesPage;
