"use client";

import { useEffect } from "react";

export default function GlobalError({ error, reset }) {
  useEffect(() => {
    console.error("Unhandled application error:", error);
  }, [error]);

  return (
    <html lang="en" className="dark">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#0A0A0A",
          color: "#FAFAFA",
          fontFamily:
            "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
          padding: "24px",
          textAlign: "center",
        }}
      >
        <div
          style={{
            maxWidth: "420px",
            width: "100%",
            border: "1px solid rgba(255,255,255,0.16)",
            borderRadius: "12px",
            padding: "32px 24px",
            backgroundColor: "#111111",
          }}
        >
          <h2 style={{ fontSize: "20px", fontWeight: 700, margin: "0 0 8px" }}>
            Something went wrong
          </h2>
          <p
            style={{
              fontSize: "14px",
              lineHeight: 1.5,
              color: "#A1A1AA",
              margin: "0 0 24px",
            }}
          >
            We ran into an unexpected problem. Please try again.
          </p>
          <button
            type="button"
            onClick={() => reset()}
            style={{
              backgroundColor: "#FFFFFF",
              color: "#0A0A0A",
              border: "none",
              borderRadius: "8px",
              padding: "10px 20px",
              fontSize: "14px",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
