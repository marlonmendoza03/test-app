import {
  Button,
  CssBaseline,
  ThemeProvider,
  createTheme,
} from "@mui/material";
import { BrowserRouter, Navigate, NavLink, Route, Routes } from "react-router-dom";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { AuthProvider } from "./hooks/AuthProvider";
import { useAuth } from "./hooks/useAuth";
import Login from "./views/Login";
import Forms from "./views/Forms";
import FormDetail from "./views/FormDetail";
import CreateForm from "./views/CreateForm";
import "./App.css";

const theme = createTheme({
  palette: {
    mode: "dark",
    primary: { main: "#8fcaf4" },
    background: { default: "#101215", paper: "#17191d" },
  },
});

const navigationItems = [
  { label: "Forms", to: "/forms" },
  { label: "Update Form", to: "/forms/update" },
  { label: "Create Form", to: "/forms/create" },
  { label: "Delete Form", to: "/forms/delete" },
];

function AppLayout() {
  const { status, logout } = useAuth();

  return (
    <div className="app-shell">
      {status === "authenticated" ? (
        <header className="app-header">
          <nav className="app-nav" aria-label="Main navigation">
            {navigationItems.map(({ label, to }) => (
              <NavLink
                key={label}
                to={to}
                end={to === "/forms"}
                className={({ isActive }) =>
                  `app-nav__link${isActive ? " app-nav__link--active" : ""}`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
          <Button
            className="app-auth-action"
            color="inherit"
            onClick={() => void logout()}
          >
            Log out
          </Button>
        </header>
      ) : null}

      <main className="app-main">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            path="/forms"
            element={
              <ProtectedRoute>
                <Forms />
              </ProtectedRoute>
            }
          />
          <Route
            path="/forms/update"
            element={
              <ProtectedRoute>
                <Forms actionMode="update" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/forms/delete"
            element={
              <ProtectedRoute>
                <Forms actionMode="delete" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/forms/create"
            element={
              <ProtectedRoute>
                <CreateForm />
              </ProtectedRoute>
            }
          />
          <Route
            path="/forms/:formId"
            element={
              <ProtectedRoute>
                <FormDetail />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </main>
    </div>
  );
}

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <BrowserRouter>
          <AppLayout />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
