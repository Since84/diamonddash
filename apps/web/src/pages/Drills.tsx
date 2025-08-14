import React from "react";
import { Box, Button, IconButton, Paper, Stack, TextField, Typography } from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import { DataGrid, GridColDef } from "@mui/x-data-grid";
import { z } from "zod";
import type { Drill } from "@shared/index";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4001";

export default function DrillsPage() {
  const [rows, setRows] = React.useState<Drill[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [form, setForm] = React.useState({ title: "", description: "", duration: "" });
  const [errors, setErrors] = React.useState<{ [k: string]: string }>({});
  const [editId, setEditId] = React.useState<number | null>(null);

  const schema = z.object({
    title: z.string().min(1, "Title is required"),
    description: z.string().optional(),
    duration: z.string().optional(),
  });

  const load = async () => {
    setLoading(true);
    const res = await fetch(`${API_URL}/drills`);
    setRows(await res.json());
    setLoading(false);
  };
  React.useEffect(() => {
    load();
  }, []);

  const cols: GridColDef[] = [
    { field: "id", headerName: "ID", width: 70 },
    { field: "title", headerName: "Title", width: 220 },
    { field: "description", headerName: "Description", width: 320 },
    { field: "duration", headerName: "Duration (min)", width: 150 },
    {
      field: "actions",
      headerName: "",
      width: 120,
      sortable: false,
      filterable: false,
      renderCell: (p: any) => (
        <Stack direction="row" spacing={1}>
          <IconButton size="small" onClick={() => onEditStart(p.row)}>
            <EditIcon fontSize="small" />
          </IconButton>
          <IconButton size="small" color="error" onClick={() => onDelete(p.row.id)}>
            <DeleteIcon fontSize="small" />
          </IconButton>
        </Stack>
      ),
    },
  ];

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      const f = parsed.error.formErrors.fieldErrors;
      setErrors({ title: f.title?.[0] || "" });
      return;
    }
    const payload: any = { title: form.title, description: form.description || undefined };
    if (form.duration) payload.duration = Number(form.duration);
    if (editId) {
      await fetch(`${API_URL}/drills/${editId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    } else {
      await fetch(`${API_URL}/drills`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    }
    setForm({ title: "", description: "", duration: "" });
    setEditId(null);
    setErrors({});
    await load();
  };

  const onEditStart = (row: Drill) => {
    setEditId(row.id);
    setForm({
      title: row.title,
      description: row.description || "",
      duration: row.duration ? String(row.duration) : "",
    });
  };

  const onCancel = () => {
    setEditId(null);
    setForm({ title: "", description: "", duration: "" });
    setErrors({});
  };

  const onDelete = async (id: number) => {
    await fetch(`${API_URL}/drills/${id}`, { method: "DELETE" });
    await load();
  };

  return (
    <Stack spacing={2}>
      <Typography variant="h5">Drills</Typography>
      <Paper sx={{ p: 2 }}>
        <Box
          component="form"
          onSubmit={onSubmit}
          sx={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 2 }}
        >
          <TextField
            label="Title"
            error={!!errors.title}
            helperText={errors.title}
            value={form.title}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setForm({ ...form, title: e.target.value })
            }
            required
          />
          <TextField
            label="Description"
            value={form.description}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setForm({ ...form, description: e.target.value })
            }
          />
          <TextField
            label="Duration (min)"
            value={form.duration}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setForm({ ...form, duration: e.target.value })
            }
          />
          <Box sx={{ display: "flex", gap: 1 }}>
            {editId ? (
              <>
                <Button type="submit" variant="contained">
                  Save
                </Button>
                <Button onClick={onCancel}>Cancel</Button>
              </>
            ) : (
              <Button type="submit" variant="contained">
                Add Drill
              </Button>
            )}
          </Box>
        </Box>
      </Paper>
      <div style={{ height: 420, width: "100%" }}>
        <DataGrid rows={rows} columns={cols} loading={loading} disableRowSelectionOnClick />
      </div>
    </Stack>
  );
}
