import { StrictMode, Component } from "react";
import { createRoot } from "react-dom/client";
import "./App.css";
import App from "./App.jsx";

// Shows the real error on screen instead of a blank page
class ErrorBoundary extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) { return { error }; }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <pre style={{ padding: "2rem", color: "#ff7a8a", background: "#0b0b12", minHeight: "100vh", whiteSpace: "pre-wrap" }}>
        Something broke:{"\n\n"}{String(this.state.error?.stack || this.state.error)}
      </pre>
    );
  }
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>
);
