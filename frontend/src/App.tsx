import { Container } from "@mui/material";
import MonitoringPage from "./pages/MonitoringPage";

export default function App() {
  return (
    <Container maxWidth={false} disableGutters>
      <MonitoringPage />
    </Container>
  );
}
