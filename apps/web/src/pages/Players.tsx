import React from "react";
import { Box, Button, IconButton, Paper, Stack, TextField, Typography } from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import { DataGrid, GridColDef } from "@mui/x-data-grid";
import { z } from "zod";
import type { Player } from "@shared/index";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4001";

export default function PlayersPage() {
  const [rows, setRows] = React.useState<Player[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [form, setForm] = React.useState({
    firstName: "",
    lastName: "",
    number: "",
    positions: "",
  });
  const [errors, setErrors] = React.useState<{ [k: string]: string }>({});
  const [editId, setEditId] = React.useState<number | null>(null);

  const schema = z.object({
    firstName: z.string().min(1, "First is required"),
    lastName: z.string().min(1, "Last is required"),
    number: z.string().optional(),
    positions: z.string().optional(),
  });

  const load = async () => {
    setLoading(true);
    const res = await fetch(`${API_URL}/players`);
    const data = await res.json();
    setRows(data);
    setLoading(false);
  };

  React.useEffect(() => {
    load();
  }, []);

  const cols: GridColDef[] = [
    { field: "id", headerName: "ID", width: 70 },
    { field: "number", headerName: "#", width: 70 },
    { field: "lastName", headerName: "Last", width: 140 },
    { field: "firstName", headerName: "First", width: 140 },
    {
      field: "positions",
      headerName: "Positions",
      width: 160,
      valueGetter: (p: any) => (p.row.positions || []).join(", "),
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
      setErrors({
        firstName: f.firstName?.[0] || "",
        lastName: f.lastName?.[0] || "",
      });
      return;
    }
    const payload = {
      firstName: form.firstName,
      lastName: form.lastName,
      number: form.number ? Number(form.number) : undefined,
      positions: form.positions ? form.positions.split(",").map((s) => s.trim()) : [],
    };
    if (editId) {
      await fetch(`${API_URL}/players/${editId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    } else {
      await fetch(`${API_URL}/players`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    }
    setForm({ firstName: "", lastName: "", number: "", positions: "" });
    setEditId(null);
    setErrors({});
    await load();
  };

  const onEditStart = (row: Player) => {
    setEditId(row.id);
    setForm({
      firstName: row.firstName,
      lastName: row.lastName,
      number: row.number ? String(row.number) : "",
      positions: (row.positions || []).join(", "),
    });
  };

  const onCancel = () => {
    setEditId(null);
    setForm({ firstName: "", lastName: "", number: "", positions: "" });
    setErrors({});
  };

  const onDelete = async (id: number) => {
    await fetch(`${API_URL}/players/${id}`, { method: "DELETE" });
    await load();
  };

  return (
    <Stack spacing={2}>
      <Typography variant="h5">Players</Typography>
      <Paper sx={{ p: 2 }}>
        <Box
          component="form"
          onSubmit={onSubmit}
          sx={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 2 }}
        >
          <TextField
            label="First"
            error={!!errors.firstName}
            helperText={errors.firstName}
            value={form.firstName}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setForm({ ...form, firstName: e.target.value })
            }
            required
          />
          <TextField
            label="Last"
            error={!!errors.lastName}
            helperText={errors.lastName}
            value={form.lastName}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setForm({ ...form, lastName: e.target.value })
            }
            required
          />
          <TextField
            label="#"
            value={form.number}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setForm({ ...form, number: e.target.value })
            }
          />
          <TextField
            label="Positions (comma)"
            value={form.positions}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setForm({ ...form, positions: e.target.value })
            }
          />
          <Box />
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
                Add Player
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
