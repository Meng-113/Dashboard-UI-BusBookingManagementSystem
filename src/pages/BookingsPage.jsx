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
import { formatCellValue, getEntityId, parseSeatList, toArray } from "../utils/apiHelpers";

const initialBookingForm = {
  passenger_name: "",
  route_name: "",
  travel_date: "",
  status: "pending",
  total_seats: 40,
};

function BookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingBooking, setEditingBooking] = useState(null);
  const [formData, setFormData] = useState(initialBookingForm);
  const [submitting, setSubmitting] = useState(false);
  const [seatSheetOpen, setSeatSheetOpen] = useState(false);
  const [activeBooking, setActiveBooking] = useState(null);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [savingSeats, setSavingSeats] = useState(false);

  const fetchBookings = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      let response;
      try {
        response = await apiClient.get("/bookings");
      } catch (error) {
        if (error?.response?.status === 404) {
          response = await apiClient.get("/admin/bookings");
        } else {
          throw error;
        }
      }
      setBookings(toArray(response.data));
    } catch (requestError) {
      setError("Unable to load bookings.");
      setBookings([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const seatMeta = useMemo(() => {
    if (!activeBooking) {
      return { totalSeats: 40, bookedSeats: [] };
    }

    const totalSeats = Number(activeBooking.total_seats || activeBooking.totalSeats || 40);
    const bookedSeats = parseSeatList(activeBooking.booked_seats || activeBooking.bookedSeats || []);
    return { totalSeats, bookedSeats };
  }, [activeBooking]);

  const openCreateDialog = () => {
    setEditingBooking(null);
    setFormData(initialBookingForm);
    setDialogOpen(true);
  };

  const openEditDialog = (booking) => {
    setEditingBooking(booking);
    setFormData({
      passenger_name: booking.passenger_name || booking.passengerName || "",
      route_name: booking.route_name || booking.route || "",
      travel_date: booking.travel_date || booking.travelDate || "",
      status: booking.status || "pending",
      total_seats: booking.total_seats || booking.totalSeats || 40,
    });
    setDialogOpen(true);
  };

  const onInputChange = (event) => {
    const { name, value } = event.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
  };

  const closeDialog = () => {
    setDialogOpen(false);
    setEditingBooking(null);
    setFormData(initialBookingForm);
  };

  const saveBooking = async (event) => {
    event.preventDefault();
    try {
      setSubmitting(true);
      const payload = {
        ...formData,
        total_seats: Number(formData.total_seats || 40),
      };

      if (editingBooking) {
        const bookingId = getEntityId(editingBooking);
        await apiClient.put(`/bookings/${bookingId}`, payload);
      } else {
        await apiClient.post("/bookings", payload);
      }

      closeDialog();
      fetchBookings();
    } catch (requestError) {
      setError("Unable to save booking.");
    } finally {
      setSubmitting(false);
    }
  };

  const deleteBooking = async (booking) => {
    const bookingId = getEntityId(booking);
    if (!bookingId) {
      return;
    }

    const confirmed = window.confirm("Delete this booking?");
    if (!confirmed) {
      return;
    }

    try {
      await apiClient.delete(`/bookings/${bookingId}`);
      fetchBookings();
    } catch (requestError) {
      setError("Unable to delete booking.");
    }
  };

  const openSeatSheet = (booking) => {
    setActiveBooking(booking);
    const currentSelection = parseSeatList(booking.selected_seats || booking.selectedSeats || []);
    setSelectedSeats(currentSelection);
    setSeatSheetOpen(true);
  };

  const toggleSeat = (seatNumber) => {
    const isBooked = seatMeta.bookedSeats.includes(seatNumber);
    if (isBooked) {
      return;
    }

    setSelectedSeats((previous) => {
      if (previous.includes(seatNumber)) {
        return previous.filter((seat) => seat !== seatNumber);
      }

      return [...previous, seatNumber];
    });
  };

  const saveSeatSelection = async () => {
    if (!activeBooking) {
      return;
    }

    const bookingId = getEntityId(activeBooking);
    if (!bookingId) {
      return;
    }

    try {
      setSavingSeats(true);
      await apiClient.put(`/bookings/${bookingId}`, {
        ...activeBooking,
        selected_seats: selectedSeats,
      });
      setSeatSheetOpen(false);
      setActiveBooking(null);
      fetchBookings();
    } catch (requestError) {
      setError("Unable to update seat selection.");
    } finally {
      setSavingSeats(false);
    }
  };

  const sortedSelectedSeats = useMemo(() => [...selectedSeats].sort((a, b) => a - b), [selectedSeats]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Bookings Management</h1>
          <p className="text-sm text-muted-foreground">Manage bookings and assign seats.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={fetchBookings}>
            <RefreshCcw className="mr-2 h-4 w-4" />
            Refresh
          </Button>
          <Button onClick={openCreateDialog}>
            <Plus className="mr-2 h-4 w-4" />
            New Booking
          </Button>
        </div>
      </div>

      {error && <p className="rounded-md border border-red-300 bg-red-50 p-2 text-sm text-red-700">{error}</p>}

      <Card className="border-slate-200/80 bg-card/95 backdrop-blur dark:border-slate-800/80">
        <CardHeader>
          <CardTitle>Bookings</CardTitle>
          <CardDescription>Each booking includes edit, delete, and seat selection actions.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Passenger</TableHead>
                <TableHead>Route</TableHead>
                <TableHead>Travel Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Selected Seats</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7}>Loading bookings...</TableCell>
                </TableRow>
              ) : bookings.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7}>No bookings found.</TableCell>
                </TableRow>
              ) : (
                bookings.map((booking) => {
                  const selected = parseSeatList(booking.selected_seats || booking.selectedSeats || []);
                  return (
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
                      <TableCell>{formatCellValue(booking.departure_datetime || booking.travel_date || booking.travelDate)}</TableCell>
                      <TableCell>
                        <Badge variant={(booking.booking_status || booking.status) === "confirmed" ? "success" : "secondary"}>
                          {formatCellValue(booking.booking_status || booking.status || "pending")}
                        </Badge>
                      </TableCell>
                      <TableCell>{selected.length ? selected.join(", ") : "-"}</TableCell>
                      <TableCell>
                        <div className="flex justify-end gap-2">
                          <Button size="sm" variant="outline" onClick={() => openSeatSheet(booking)}>
                            <Armchair className="mr-1 h-4 w-4" />
                            Seats
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => openEditDialog(booking)}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="destructive" onClick={() => deleteBooking(booking)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingBooking ? "Edit Booking" : "Create Booking"}</DialogTitle>
            <DialogDescription>Simple booking form for final project usage.</DialogDescription>
          </DialogHeader>
          <form className="space-y-4" onSubmit={saveBooking}>
            <div className="space-y-1">
              <label className="text-sm font-semibold">Passenger Name</label>
              <Input
                name="passenger_name"
                placeholder="Passenger Name"
                value={formData.passenger_name}
                onChange={onInputChange}
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-semibold">Route Name</label>
              <Input name="route_name" placeholder="Route Name" value={formData.route_name} onChange={onInputChange} required />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-semibold">Travel Date</label>
              <Input
                type="datetime-local"
                name="travel_date"
                value={formData.travel_date}
                onChange={onInputChange}
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-semibold">Status</label>
              <Input name="status" placeholder="pending / confirmed" value={formData.status} onChange={onInputChange} />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-semibold">Total Seats</label>
              <Input type="number" name="total_seats" value={formData.total_seats} onChange={onInputChange} min={1} required />
            </div>
            <DialogFooter>
              <Button type="button" variant="secondary" onClick={closeDialog}>
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? "Saving..." : "Save Booking"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Sheet open={seatSheetOpen} onOpenChange={setSeatSheetOpen}>
        <SheetContent side="right" className="flex w-full flex-col sm:max-w-xl">
          <SheetHeader>
            <SheetTitle>Select Seats</SheetTitle>
            <SheetDescription>
              Booking ID: {formatCellValue(getEntityId(activeBooking || {}))} | Passenger:{" "}
              {formatCellValue(activeBooking?.passenger_name || activeBooking?.passengerName)}
            </SheetDescription>
          </SheetHeader>

          <div className="mt-4 flex-1 space-y-4 overflow-y-auto pr-1">
            <SeatMap
              totalSeats={seatMeta.totalSeats}
              bookedSeats={seatMeta.bookedSeats}
              selectedSeats={selectedSeats}
              onToggleSeat={toggleSeat}
            />

            <div className="rounded-md border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-sm font-semibold">Selected seats ({sortedSelectedSeats.length})</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {sortedSelectedSeats.length > 0 ? sortedSelectedSeats.join(", ") : "No seats selected"}
              </p>
            </div>
          </div>

          <SheetFooter className="border-t pt-4">
            <Button variant="secondary" onClick={() => setSeatSheetOpen(false)}>
              Cancel
            </Button>
            <Button onClick={saveSeatSelection} disabled={savingSeats}>
              {savingSeats ? "Saving..." : "Save Seats"}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  );
}

export default BookingsPage;
