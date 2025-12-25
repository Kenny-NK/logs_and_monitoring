import React from "react";
import ReactDOM from "react-dom/client";
import { CssBaseline, ThemeProvider, createTheme } from "@mui/material";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import App from "./App";
import "./styles/app.css";

const theme = createTheme({
  palette: {
    mode: "light",
    background: { default: "#f4f6f8" }
  },
  // Keep MUI borderRadius scale sane (sx={borderRadius: 4} => 16px).
  shape: { borderRadius: 4 },
  typography: {
    fontFamily:
      "Inter, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif"
  },
  components: {
    MuiPaper: {
      styleOverrides: {
        root: { borderRadius: 16 }
      }
    },
    MuiButton: {
      styleOverrides: {
        root: { borderRadius: 16, textTransform: "none", fontWeight: 700 }
      }
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: { borderRadius: 12 }
      }
    }
  }
});

const queryClient = new QueryClient();

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <App />
      </ThemeProvider>
    </QueryClientProvider>
  </React.StrictMode>
);
