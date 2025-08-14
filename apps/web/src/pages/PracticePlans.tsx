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
import { DataGrid, GridColDef } from "@mui/x-data-grid";
import type { PracticePlan, Drill } from "@shared/index";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4001";

export default function PracticePlansPage() {
  const [rows, setRows] = React.useState<PracticePlan[]>([]);
  const [drills, setDrills] = React.useState<Drill[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [form, setForm] = React.useState({ title: "", date: "", drillId: "", order: "0" });

  const load = async () => {
    setLoading(true);
    const [plansRes, drillsRes] = await Promise.all([
      fetch(`${API_URL}/practice-plans`),
      fetch(`${API_URL}/drills`),
    ]);
    setRows(await plansRes.json());
    setDrills(await drillsRes.json());
    setLoading(false);
  };
  React.useEffect(() => {
    load();
  }, []);

  const cols: GridColDef[] = [
    { field: "id", headerName: "ID", width: 70 },
    { field: "title", headerName: "Title", width: 220 },
    {
      field: "date",
      headerName: "Date",
      width: 160,
      valueGetter: (p: any) => new Date(p.row.date).toLocaleString(),
    },
    {
      field: "drills",
      headerName: "Drills",
      width: 360,
      valueGetter: (p: any) =>
        (p.row.drills || []).map((d: any) => `${d.order + 1}. ${d.drill.title}`).join(" | "),
    },
    {
      field: "actions",
      headerName: "",
      width: 80,
      sortable: false,
      filterable: false,
      renderCell: (p: any) => (
        <IconButton size="small" color="error" onClick={() => onDelete(p.row.id)}>
          <DeleteIcon fontSize="small" />
        </IconButton>
      ),
    },
  ];

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      title: form.title,
      date: form.date,
      drills: form.drillId ? [{ drillId: Number(form.drillId), order: Number(form.order) }] : [],
    };
    await fetch(`${API_URL}/practice-plans`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    setForm({ title: "", date: "", drillId: "", order: "0" });
    await load();
  };

  const onDelete = async (id: number) => {
    await fetch(`${API_URL}/practice-plans/${id}`, { method: "DELETE" });
    await load();
  };

  return (
    <Stack spacing={2}>
      <Typography variant="h5">Practice Plans</Typography>
      <Paper sx={{ p: 2 }}>
        <Box
          component="form"
          onSubmit={onSubmit}
          sx={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 2 }}
        >
          <TextField
            label="Title"
            value={form.title}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setForm({ ...form, title: e.target.value })
            }
            required
          />
          <TextField
            type="datetime-local"
            label="Date"
            value={form.date}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setForm({ ...form, date: e.target.value })
            }
            required
          />
          <TextField
            select
            label="Drill"
            value={form.drillId}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setForm({ ...form, drillId: e.target.value })
            }
          >
            <MenuItem value="">(none)</MenuItem>
            {drills.map((d) => (
              <MenuItem key={d.id} value={String(d.id)}>
                {d.title}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            label="Order"
            value={form.order}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setForm({ ...form, order: e.target.value })
            }
          />
          <Button type="submit" variant="contained">
            Add Plan
          </Button>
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
