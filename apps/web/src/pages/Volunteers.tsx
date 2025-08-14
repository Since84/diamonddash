import React from "react";
import { Box, Button, IconButton, Paper, Stack, TextField, Typography } from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import { DataGrid, GridColDef } from "@mui/x-data-grid";
import { z } from "zod";
import type { Volunteer } from "@shared/index";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4001";

export default function VolunteersPage() {
  const [rows, setRows] = React.useState<Volunteer[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [form, setForm] = React.useState({ name: "", email: "", phone: "" });
  const [errors, setErrors] = React.useState<{ [k: string]: string }>({});
  const [editId, setEditId] = React.useState<number | null>(null);

  const schema = z.object({
    name: z.string().min(1, "Name is required"),
    email: z.string().email("Invalid email").optional().or(z.literal("")),
    phone: z.string().optional(),
  });

  const load = async () => {
    setLoading(true);
    const res = await fetch(`${API_URL}/volunteers`);
    setRows(await res.json());
    setLoading(false);
  };
  React.useEffect(() => {
    load();
  }, []);

  const cols: GridColDef[] = [
    { field: "id", headerName: "ID", width: 70 },
    { field: "name", headerName: "Name", width: 200 },
    { field: "email", headerName: "Email", width: 220 },
    { field: "phone", headerName: "Phone", width: 160 },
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
      setErrors({ name: f.name?.[0] || "", email: f.email?.[0] || "" });
      return;
    }
    const payload = {
      name: form.name,
      email: form.email || undefined,
      phone: form.phone || undefined,
    };
    if (editId) {
      await fetch(`${API_URL}/volunteers/${editId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    } else {
      await fetch(`${API_URL}/volunteers`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    }
    setForm({ name: "", email: "", phone: "" });
    setEditId(null);
    setErrors({});
    await load();
  };

  const onEditStart = (row: Volunteer) => {
    setEditId(row.id);
    setForm({ name: row.name, email: row.email || "", phone: row.phone || "" });
  };

  const onCancel = () => {
    setEditId(null);
    setForm({ name: "", email: "", phone: "" });
    setErrors({});
  };

  const onDelete = async (id: number) => {
    await fetch(`${API_URL}/volunteers/${id}`, { method: "DELETE" });
    await load();
  };

  return (
    <Stack spacing={2}>
      <Typography variant="h5">Volunteers</Typography>
      <Paper sx={{ p: 2 }}>
        <Box
          component="form"
          onSubmit={onSubmit}
          sx={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 2 }}
        >
          <TextField
            label="Name"
            error={!!errors.name}
            helperText={errors.name}
            value={form.name}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setForm({ ...form, name: e.target.value })
            }
            required
          />
          <TextField
            label="Email"
            error={!!errors.email}
            helperText={errors.email}
            value={form.email}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setForm({ ...form, email: e.target.value })
            }
          />
          <TextField
            label="Phone"
            value={form.phone}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setForm({ ...form, phone: e.target.value })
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
                Add Volunteer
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
