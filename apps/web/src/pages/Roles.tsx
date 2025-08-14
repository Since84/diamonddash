import React from "react";
import {
  Box,
  Button,
  IconButton,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import { DataGrid, GridColDef } from "@mui/x-data-grid";
import { z } from "zod";
import type { RoleSignup, Volunteer } from "@shared/index";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4001";
const ROLES = ["Coach", "Assistant Coach", "Scorekeeper", "DJ", "Dugout Mom"];

export default function RolesPage() {
  const [rows, setRows] = React.useState<RoleSignup[]>([]);
  const [volunteers, setVolunteers] = React.useState<Volunteer[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [form, setForm] = React.useState({ role: "", volunteerId: "" });
  const [errors, setErrors] = React.useState<{ [k: string]: string }>({});
  const [editId, setEditId] = React.useState<number | null>(null);

  const schema = z.object({
    role: z.string().min(1, "Role is required"),
    volunteerId: z.string().optional(),
  });

  const load = async () => {
    setLoading(true);
    const [rolesRes, volsRes] = await Promise.all([
      fetch(`${API_URL}/roles`),
      fetch(`${API_URL}/volunteers`),
    ]);
    setRows(await rolesRes.json());
    setVolunteers(await volsRes.json());
    setLoading(false);
  };
  React.useEffect(() => {
    load();
  }, []);

  const cols: GridColDef[] = [
    { field: "id", headerName: "ID", width: 70 },
    { field: "role", headerName: "Role", width: 220 },
    {
      field: "volunteer",
      headerName: "Volunteer",
      width: 240,
      valueGetter: (p: any) => p.row.volunteer?.name || "",
    },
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
      setErrors({ role: f.role?.[0] || "" });
      return;
    }
    const payload = {
      role: form.role,
      volunteerId: form.volunteerId ? Number(form.volunteerId) : null,
    };
    if (editId) {
      await fetch(`${API_URL}/roles/${editId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    } else {
      await fetch(`${API_URL}/roles`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    }
    setForm({ role: "", volunteerId: "" });
    setEditId(null);
    setErrors({});
    await load();
  };

  const onEditStart = (row: RoleSignup) => {
    setEditId(row.id);
    setForm({ role: row.role, volunteerId: row.volunteerId ? String(row.volunteerId) : "" });
  };

  const onCancel = () => {
    setEditId(null);
    setForm({ role: "", volunteerId: "" });
    setErrors({});
  };

  const onDelete = async (id: number) => {
    await fetch(`${API_URL}/roles/${id}`, { method: "DELETE" });
    await load();
  };

  return (
    <Stack spacing={2}>
      <Typography variant="h5">Role Signups</Typography>
      <Paper sx={{ p: 2 }}>
        <Box
          component="form"
          onSubmit={onSubmit}
          sx={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 2 }}
        >
          <TextField
            select
            label="Role"
            error={!!errors.role}
            helperText={errors.role}
            value={form.role}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setForm({ ...form, role: e.target.value })
            }
            required
          >
            {ROLES.map((r) => (
              <MenuItem key={r} value={r}>
                {r}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            label="Volunteer"
            value={form.volunteerId}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setForm({ ...form, volunteerId: e.target.value })
            }
          >
            <MenuItem value="">Unassigned</MenuItem>
            {volunteers.map((v) => (
              <MenuItem key={v.id} value={String(v.id)}>
                {v.name}
              </MenuItem>
            ))}
          </TextField>
          <Box />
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
                Add Signup
              </Button>
            )}
          </Box>
        </Box>
      </Paper>
      <div style={{ height: 420, width: "100%" }}>
        <DataGrid
          rows={rows}
          columns={cols}
          loading={loading}
          disableRowSelectionOnClick
          getRowId={(r) => r.id}
        />
      </div>
    </Stack>
  );
}
