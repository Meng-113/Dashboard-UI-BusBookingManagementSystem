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
  operator_id: "",
  bus_name: "",
  bus_type: "formal",
  capacity: "",
  description: "",
};

function BusesPage() {
  const [buses, setBuses] = useState([]);
  const [operators, setOperators] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingBus, setEditingBus] = useState(null);
  const [formData, setFormData] = useState(initialFormData);
  const [submitting, setSubmitting] = useState(false);

  const operatorMap = useMemo(
    () =>
      operators.reduce((map, operator) => {
        map[operator.operator_id] = operator.operator_name;
        return map;
      }, {}),
    [operators]
  );

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const [busesResponse, operatorsResponse] = await Promise.all([apiClient.get("/buses"), apiClient.get("/operators")]);
      setBuses(toArray(busesResponse.data));
      setOperators(toArray(operatorsResponse.data));
    } catch (requestError) {
      const message = requestError?.response?.data?.message || requestError?.response?.data?.error || "Unable to load buses.";
      setError(message);
      setBuses([]);
      setOperators([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const openCreateDialog = () => {
    setEditingBus(null);
    setFormData(initialFormData);
    setDialogOpen(true);
  };

  const openEditDialog = (bus) => {
    setEditingBus(bus);
    setFormData({
      operator_id: bus.operator_id ? String(bus.operator_id) : "",
      bus_name: bus.bus_name ?? "",
      bus_type: bus.bus_type ?? "formal",
      capacity: bus.capacity ?? "",
      description: bus.description ?? "",
    });
    setDialogOpen(true);
  };

  const closeDialog = () => {
    setDialogOpen(false);
    setEditingBus(null);
    setFormData(initialFormData);
  };

  const onInputChange = (event) => {
    const { name, value } = event.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
  };

  const saveBus = async (event) => {
    event.preventDefault();
    const payload = {
      operator_id: Number(formData.operator_id),
      bus_name: formData.bus_name,
      bus_type: formData.bus_type,
      capacity: Number(formData.capacity),
      description: formData.description,
    };

    try {
      setSubmitting(true);
      if (editingBus) {
        const busId = editingBus.bus_id ?? getEntityId(editingBus);
        await apiClient.put(`/buses/${busId}`, payload);
      } else {
        await apiClient.post("/buses", payload);
      }
      closeDialog();
      fetchData();
    } catch (requestError) {
      const message = requestError?.response?.data?.message || requestError?.response?.data?.error || "Unable to save bus.";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  const deleteBus = async (bus) => {
    const busId = bus.bus_id ?? getEntityId(bus);
    if (!busId) {
      return;
    }

    const confirmed = window.confirm("Delete this bus?");
    if (!confirmed) {
      return;
    }

    try {
      await apiClient.delete(`/buses/${busId}`);
      fetchData();
    } catch (requestError) {
      const message = requestError?.response?.data?.message || requestError?.response?.data?.error || "Unable to delete bus.";
      setError(message);
    }
  };

  return (
    <>
      <Card className="border-slate-200/80 bg-card/95 backdrop-blur dark:border-slate-800/80">
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Buses</CardTitle>
            <CardDescription>Manage buses using operator names for easier understanding.</CardDescription>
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
                <TableHead>Operator</TableHead>
                <TableHead>Bus Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Capacity</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6}>Loading buses...</TableCell>
                </TableRow>
              ) : buses.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6}>No buses found.</TableCell>
                </TableRow>
              ) : (
                buses.map((bus) => (
                  <TableRow key={bus.bus_id || getEntityId(bus) || JSON.stringify(bus)}>
                    <TableCell>{formatCellValue(bus.bus_id || getEntityId(bus))}</TableCell>
                    <TableCell>
                      {operatorMap[bus.operator_id] ? `${operatorMap[bus.operator_id]}` : `Operator #${formatCellValue(bus.operator_id)}`}
                    </TableCell>
                    <TableCell>{formatCellValue(bus.bus_name)}</TableCell>
                    <TableCell>{formatCellValue(bus.bus_type)}</TableCell>
                    <TableCell>{formatCellValue(bus.capacity)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="outline" size="sm" onClick={() => openEditDialog(bus)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="destructive" size="sm" onClick={() => deleteBus(bus)}>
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
            <DialogTitle>{editingBus ? "Edit Bus" : "Create Bus"}</DialogTitle>
            <DialogDescription>Select operator by name and fill bus details.</DialogDescription>
          </DialogHeader>

          <form className="space-y-4" onSubmit={saveBus}>
            <div className="space-y-1">
              <label className="text-sm font-semibold">Operator</label>
              <select
                name="operator_id"
                className="flex h-10 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
                value={formData.operator_id}
                onChange={onInputChange}
                required
              >
                <option value="" disabled>
                  Select operator
                </option>
                {operators.map((operator) => (
                  <option key={operator.operator_id} value={operator.operator_id}>
                    {operator.operator_name} ({operator.operator_type})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-sm font-semibold">Bus Name</label>
              <Input name="bus_name" value={formData.bus_name} onChange={onInputChange} placeholder="Executive Coach" required />
            </div>

            <div className="space-y-1">
              <label className="text-sm font-semibold">Bus Type</label>
              <select
                name="bus_type"
                className="flex h-10 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
                value={formData.bus_type}
                onChange={onInputChange}
                required
              >
                <option value="formal">formal</option>
                <option value="informal">informal</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-sm font-semibold">Capacity</label>
              <Input type="number" name="capacity" value={formData.capacity} onChange={onInputChange} placeholder="40" required />
            </div>

            <div className="space-y-1">
              <label className="text-sm font-semibold">Description</label>
              <Input name="description" value={formData.description} onChange={onInputChange} placeholder="Optional description" />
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

export default BusesPage;
