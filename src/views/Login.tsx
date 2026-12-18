import { Alert, Stack, Typography } from "@mui/material";
import { Navigate } from "react-router-dom";
import { OAUTH_PROVIDERS } from "../common/types";
import OAuthButton from "../components/OAuthButton";
import { useAuth } from "../hooks/useAuth";
import "./Login.css";

export default function Login() {
  const { login, status, error } = useAuth();

  if (status === "authenticated") {
    return <Navigate to="/forms" replace />;
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <Typography
          variant="h5"
          component="h1"
          className="login-card__title"
        >
          Sign in
        </Typography>
        <Typography
          variant="body2"
          color="text.secondary"
          className="login-card__subtitle"
        >
          Use your account to continue.
        </Typography>

        <Stack spacing={1.5} component="form" noValidate>
          {OAUTH_PROVIDERS.map((provider) => (
            <OAuthButton
              key={provider.id}
              provider={provider.label}
              loading={status === "loading"}
              onClick={() => void login(provider.id)}
            />
          ))}
        </Stack>

        {error ? (
          <Alert severity="error">{error}</Alert>
        ) : null}
      </div>
    </div>
  );
}
