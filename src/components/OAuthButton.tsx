import {
  Button,
  CircularProgress,
  type ButtonProps,
} from "@mui/material";

interface OAuthButtonProps
  extends Omit<ButtonProps, "children" | "startIcon" | "disabled"> {
  provider: string;
  loading?: boolean;
}

/** Reusable "Sign in with {provider}" button. */
export default function OAuthButton({
  provider,
  loading = false,
  ...buttonProps
}: OAuthButtonProps) {
  return (
    <Button
      fullWidth
      variant="outlined"
      disabled={loading}
      startIcon={loading ? <CircularProgress size={16} /> : null}
      {...buttonProps}
    >
      {loading ? `Signing in with ${provider}…` : `Sign in with ${provider}`}
    </Button>
  );
}
