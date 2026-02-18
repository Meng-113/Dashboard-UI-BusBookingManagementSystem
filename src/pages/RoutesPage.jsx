import { useCallback, useEffect, useMemo, useState } from "react";
import { Pencil, Plus, RefreshCcw, Trash2 } from "lucide-react";
import apiClient from "../api/apiClient";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../components/ui/dialog";
import { Input } from "../components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { formatCellValue, getEntityId, toArray } from "../utils/apiHelpers";

const initialFormData = {
  origin_location_id: "",
  destination_location_id: "",
  distance_km: "",
};

function RoutesPage() {
  const [routes, setRoutes] = useState([]);
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingRoute, setEditingRoute] = useState(null);
  const [formData, setFormData] = useState(initialFormData);
  const [submitting, setSubmitting] = useState(false);

  const locationMap = useMemo(() => {
    return locations.reduce((map, location) => {
      map[location.location_id] = location.name;
      return map;
    }, {});
  }, [locations]);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const [routesResponse, locationsResponse] = await Promise.all([apiClient.get("/routes"), apiClient.get("/locations")]);
      setRoutes(toArray(routesResponse.data));
      setLocations(toArray(locationsResponse.data));
    } catch (requestError) {
      const message = requestError?.response?.data?.message || requestError?.response?.data?.error || "Unable to load routes.";
      setError(message);
      setRoutes([]);
      setLocations([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const openCreateDialog = () => {
    setEditingRoute(null);
    setFormData(initialFormData);
    setDialogOpen(true);
  };

  const openEditDialog = (route) => {
    setEditingRoute(route);
    setFormData({
      origin_location_id: route.origin_location_id ?? "",
      destination_location_id: route.destination_location_id ?? "",
      distance_km: route.distance_km ?? "",
    });
    setDialogOpen(true);
  };

  const onInputChange = (event) => {
    const { name, value } = event.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
  };

  const closeDialog = () => {
    setDialogOpen(false);
    setEditingRoute(null);
    setFormData(initialFormData);
  };

  const saveRoute = async (event) => {
    event.preventDefault();
    const payload = {
      origin_location_id: Number(formData.origin_location_id),
      destination_location_id: Number(formData.destination_location_id),
      distance_km: Number(formData.distance_km),
    };

    try {
      setSubmitting(true);
      if (editingRoute) {
        const routeId = editingRoute.route_id ?? getEntityId(editingRoute);
        await apiClient.put(`/routes/${routeId}`, payload);
      } else {
        await apiClient.post("/routes", payload);
      }
      closeDialog();
      fetchData();
    } catch (requestError) {
      const message = requestError?.response?.data?.message || requestError?.response?.data?.error || "Unable to save route.";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  const deleteRoute = async (route) => {
    const routeId = route.route_id ?? getEntityId(route);
    if (!routeId) {
      return;
    }

    const confirmed = window.confirm("Delete this route?");
    if (!confirmed) {
      return;
    }

    try {
      await apiClient.delete(`/routes/${routeId}`);
      fetchData();
    } catch (requestError) {
      const message = requestError?.response?.data?.message || requestError?.response?.data?.error || "Unable to delete route.";
      setError(message);
    }
  };

  return (
    <>
      <Card className="border-slate-200/80 bg-card/95 backdrop-blur dark:border-slate-800/80">
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Routes</CardTitle>
            <CardDescription>Create and maintain bus routes using location names.</CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={fetchData}>
              <RefreshCcw className="mr-2 h-4 w-4" />
              Refresh
            </Button>
            <Button size="sm" onClick={openCreateDialog}>
              <Plus className="mr-2 h-4 w-4" />
              New
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {error && <p className="rounded-md border border-red-300 bg-red-50 p-2 text-sm text-red-700">{error}</p>}

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Origin</TableHead>
                <TableHead>Destination</TableHead>
                <TableHead>Distance (KM)</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={5}>Loading routes...</TableCell>
                </TableRow>
              ) : routes.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5}>No routes found.</TableCell>
                </TableRow>
              ) : (
                routes.map((route) => (
                  <TableRow key={route.route_id || getEntityId(route) || JSON.stringify(route)}>
                    <TableCell>{formatCellValue(route.route_id || getEntityId(route))}</TableCell>
                    <TableCell>
                      {locationMap[route.origin_location_id]
                        ? `${locationMap[route.origin_location_id]}`
                        : `Location #${route.origin_location_id}`}
                    </TableCell>
                    <TableCell>
                      {locationMap[route.destination_location_id]
                        ? `${locationMap[route.destination_location_id]}`
                        : `Location #${route.destination_location_id}`}
                    </TableCell>
                    <TableCell>{formatCellValue(route.distance_km)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="outline" size="sm" onClick={() => openEditDialog(route)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="destructive" size="sm" onClick={() => deleteRoute(route)}>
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
            <DialogTitle>{editingRoute ? "Edit Route" : "Create Route"}</DialogTitle>
            <DialogDescription>Select locations by name and set distance.</DialogDescription>
          </DialogHeader>

          <form className="space-y-4" onSubmit={saveRoute}>
            <div className="space-y-1">
              <label className="text-sm font-semibold">Origin Location</label>
              <select
                name="origin_location_id"
                className="flex h-10 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
                value={formData.origin_location_id}
                onChange={onInputChange}
                required
              >
                <option value="" disabled>
                  Select origin location
                </option>
                {locations.map((location) => (
                  <option key={`origin-${location.location_id}`} value={location.location_id}>
                    {location.name} ({location.province})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-sm font-semibold">Destination Location</label>
              <select
                name="destination_location_id"
                className="flex h-10 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
                value={formData.destination_location_id}
                onChange={onInputChange}
                required
              >
                <option value="" disabled>
                  Select destination location
                </option>
                {locations.map((location) => (
                  <option key={`destination-${location.location_id}`} value={location.location_id}>
                    {location.name} ({location.province})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-sm font-semibold">Distance (KM)</label>
              <Input
                name="distance_km"
                type="number"
                placeholder="300"
                value={formData.distance_km}
                onChange={onInputChange}
                required
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="secondary" onClick={closeDialog}>
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? "Saving..." : "Save"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

export default RoutesPage;
