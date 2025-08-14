import { CssBaseline, ThemeProvider, createTheme } from "@mui/material";
import {
  AppBar,
  Box,
  Container,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import DashboardCustomizeIcon from "@mui/icons-material/DashboardCustomize";
import SportsBaseballIcon from "@mui/icons-material/SportsBaseball";
import GroupsIcon from "@mui/icons-material/Groups";
import EventNoteIcon from "@mui/icons-material/EventNote";
import BarChartIcon from "@mui/icons-material/BarChart";
import React from "react";
import { BrowserRouter, Link, Route, Routes } from "react-router-dom";
import PlayersPage from "./pages/Players";
import VolunteersPage from "./pages/Volunteers";
import RolesPage from "./pages/Roles";
import DrillsPage from "./pages/Drills";
import PracticePlansPage from "./pages/PracticePlans";

const theme = createTheme();

export default function App() {
  const [open, setOpen] = React.useState(false);

  const navItems = [
    { label: "Dashboard", icon: <DashboardCustomizeIcon />, to: "/" },
    { label: "Team", icon: <GroupsIcon />, to: "/team" },
    { label: "Volunteers", icon: <GroupsIcon />, to: "/volunteers" },
    { label: "Roles", icon: <GroupsIcon />, to: "/roles" },
    { label: "Drills", icon: <SportsBaseballIcon />, to: "/drills" },
    { label: "Practice Plans", icon: <SportsBaseballIcon />, to: "/practice-plans" },
    { label: "Schedule", icon: <EventNoteIcon />, to: "/schedule" },
    { label: "Stats", icon: <BarChartIcon />, to: "/stats" },
  ];

  return (
    <BrowserRouter>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <AppBar position="static">
          <Toolbar>
            <IconButton color="inherit" edge="start" onClick={() => setOpen(true)}>
              <MenuIcon />
            </IconButton>
            <Typography variant="h6" sx={{ flexGrow: 1 }}>
              DiamondDash
            </Typography>
          </Toolbar>
        </AppBar>

        <Drawer open={open} onClose={() => setOpen(false)}>
          <Box sx={{ width: 260 }} role="presentation" onClick={() => setOpen(false)}>
            <List>
              {navItems.map((item) => (
                <ListItem key={item.label} disablePadding>
                  <ListItemButton component={Link} to={item.to}>
                    <ListItemIcon>{item.icon}</ListItemIcon>
                    <ListItemText primary={item.label} />
                  </ListItemButton>
                </ListItem>
              ))}
            </List>
          </Box>
        </Drawer>

        <Container sx={{ py: 3 }}>
          <Routes>
            <Route path="/" element={<Typography variant="h4">Dashboard</Typography>} />
            <Route path="/team" element={<PlayersPage />} />
            <Route path="/volunteers" element={<VolunteersPage />} />
            <Route path="/roles" element={<RolesPage />} />
            <Route path="/drills" element={<DrillsPage />} />
            <Route path="/practice-plans" element={<PracticePlansPage />} />
            <Route path="/schedule" element={<Typography variant="h4">Schedule</Typography>} />
            <Route path="/stats" element={<Typography variant="h4">Stats</Typography>} />
          </Routes>
        </Container>
      </ThemeProvider>
    </BrowserRouter>
  );
}
