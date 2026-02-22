import { useCallback, useEffect, useMemo, useState } from "react";
import { Pencil, Plus, RefreshCcw, Trash2 } from "lucide-react";
import apiClient from "../api/apiClient";
import { formatCellValue, getEntityId, toArray } from "../utils/apiHelpers";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "./ui/dialog";
import { Input } from "./ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";

function EntityManager({ title, endpoint, fields, description }) {
  const initialFormData = useMemo(() => {
    return fields.reduce((accumulator, field) => {
      accumulator[field.name] = field.defaultValue ?? "";
      return accumulator;
    }, {});
  }, [fields]);

  const previewColumns = useMemo(() => fields.slice(0, 4), [fields]);

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState(initialFormData);
  const [submitting, setSubmitting] = useState(false);

  const fetchItems = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const response = await apiClient.get(endpoint);
      setItems(toArray(response.data));
    } catch (requestError) {
      setError(`Unable to load ${title.toLowerCase()}.`);
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [endpoint, title]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const openCreateDialog = () => {
    setEditingItem(null);
    setFormData(initialFormData);
    setDialogOpen(true);
  };

  const openEditDialog = (item) => {
    const nextFormData = fields.reduce((accumulator, field) => {
      accumulator[field.name] = item[field.name] ?? field.defaultValue ?? "";
      return accumulator;
    }, {});

    setEditingItem(item);
    setFormData(nextFormData);
    setDialogOpen(true);
  };

  const onInputChange = (event) => {
    const { name, value } = event.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
  };

  const closeDialog = () => {
    setDialogOpen(false);
    setEditingItem(null);
    setFormData(initialFormData);
  };

  const normalizeFieldOptions = (field) => {
    if (!Array.isArray(field.options)) {
      return [];
    }

    return field.options
      .map((option) => {
        if (typeof option === "string" || typeof option === "number") {
          return { value: String(option), label: String(option) };
        }

        if (option && option.value !== undefined) {
          return {
            value: String(option.value),
            label: option.label ? String(option.label) : String(option.value),
          };
        }

        return null;
      })
      .filter(Boolean);
  };

  const saveEntity = async (event) => {
    event.preventDefault();
    const payload = fields.reduce((accumulator, field) => {
      if (editingItem && field.createOnly) {
        return accumulator;
      }

      const value = formData[field.name];
      if (editingItem && (value === "" || value === null || value === undefined) && !field.required) {
        return accumulator;
      }

      if (field.type === "number" && value !== "") {
        accumulator[field.name] = Number(value);
      } else {
        accumulator[field.name] = value;
      }
      return accumulator;
    }, {});

    try {
      setSubmitting(true);
      if (editingItem) {
        const itemId = getEntityId(editingItem);
        await apiClient.put(`${endpoint}/${itemId}`, payload);
      } else {
        await apiClient.post(endpoint, payload);
      }
      closeDialog();
      fetchItems();
    } catch (requestError) {
      const message =
        requestError?.response?.data?.message ||
        requestError?.response?.data?.error ||
        `Unable to save ${title.toLowerCase()}.`;
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  const deleteEntity = async (entity) => {
    const entityId = getEntityId(entity);
    if (!entityId) {
      return;
    }

    const confirmed = window.confirm(`Delete this ${title.slice(0, -1).toLowerCase()}?`);
    if (!confirmed) {
      return;
    }

    try {
      await apiClient.delete(`${endpoint}/${entityId}`);
      fetchItems();
    } catch (requestError) {
      const message =
        requestError?.response?.data?.message ||
        requestError?.response?.data?.error ||
        `Unable to delete ${title.slice(0, -1).toLowerCase()}.`;
      setError(message);
    }
  };

  return (
    <>
      <Card className="border-slate-200/80 bg-card/95 backdrop-blur dark:border-slate-800/80">
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>{title}</CardTitle>
            <CardDescription>{description || `Manage ${title.toLowerCase()} from one place.`}</CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={fetchItems}>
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
                {previewColumns.map((column) => (
                  <TableHead key={`head-${column.name}`}>{column.label}</TableHead>
                ))}
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={previewColumns.length + 2}>Loading...</TableCell>
                </TableRow>
              ) : items.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={previewColumns.length + 2}>No data found.</TableCell>
                </TableRow>
              ) : (
                items.map((item) => (
                  <TableRow key={getEntityId(item) || JSON.stringify(item)}>
                    <TableCell>{formatCellValue(getEntityId(item))}</TableCell>
                    {previewColumns.map((column) => (
                      <TableCell key={`cell-${column.name}-${getEntityId(item)}`}>{formatCellValue(item[column.name])}</TableCell>
                    ))}
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="outline" size="sm" onClick={() => openEditDialog(item)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="destructive" size="sm" onClick={() => deleteEntity(item)}>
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
            <DialogTitle>{editingItem ? `Edit ${title.slice(0, -1)}` : `Create ${title.slice(0, -1)}`}</DialogTitle>
            <DialogDescription>Fill the form and click save.</DialogDescription>
          </DialogHeader>

          <form className="space-y-4" onSubmit={saveEntity}>
            {fields.map((field) => {
              if (editingItem && field.createOnly) {
                return null;
              }

              return (
                <div key={`field-${field.name}`} className="space-y-1">
                  <label className="text-sm font-semibold">{field.label}</label>
                  {Array.isArray(field.options) ? (
                    <select
                      name={field.name}
                      className="flex h-10 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
                      value={formData[field.name] ?? ""}
                      onChange={onInputChange}
                      required={field.required || false}
                    >
                      {!field.required && <option value="">Select {field.label}</option>}
                      {normalizeFieldOptions(field).map((option) => (
                        <option key={`${field.name}-${option.value}`} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <Input
                      name={field.name}
                      type={field.type || "text"}
                      placeholder={field.placeholder || field.label}
                      value={formData[field.name] ?? ""}
                      onChange={onInputChange}
                      required={field.required || false}
                    />
                  )}
                </div>
              );
            })}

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

export default EntityManager;
