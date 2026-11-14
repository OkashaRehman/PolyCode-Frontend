import React from "react";

/**
 * Stops a render error in one part of the UI from unmounting the whole app.
 *
 * - `silent`: render nothing when the subtree fails (for optional widgets such
 *   as the chat dock or assistant).
 * - default: render a small recovery screen that shows the error.
 */
export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error(
      `[ErrorBoundary${this.props.name ? `:${this.props.name}` : ""}]`,
      error,
      info?.componentStack,
    );
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    if (this.props.silent) return null;

    const message =
      (error && typeof error.message === "string" && error.message) ||
      String(error);

    return (
      <div
        role="alert"
        style={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 12,
          padding: 24,
          textAlign: "center",
          background: "#07090f",
          color: "#e6e9f2",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <h1 style={{ fontSize: 22, margin: 0 }}>Something went wrong</h1>
        <p style={{ maxWidth: 520, opacity: 0.75, margin: 0 }}>
          PolyCode hit an unexpected error. Reloading usually fixes it.
        </p>
        <code
          style={{
            maxWidth: 560,
            fontSize: 12,
            opacity: 0.6,
            wordBreak: "break-word",
          }}
        >
          {message}
        </code>
        <button
          type="button"
          onClick={() => window.location.reload()}
          style={{
            marginTop: 8,
            padding: "10px 20px",
            borderRadius: 8,
            border: "1px solid #3b4260",
            background: "#161b2e",
            color: "inherit",
            cursor: "pointer",
          }}
        >
          Reload
        </button>
      </div>
    );
  }
}
