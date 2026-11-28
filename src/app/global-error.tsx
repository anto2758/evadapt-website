"use client";

import { useEffect } from "react";

/**
 * Root layout error boundary — must render its own <html>/<body>.
 * Catches failures in `app/layout.tsx` that `error.tsx` cannot.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100dvh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: "1rem",
          padding: "1.5rem",
          textAlign: "center",
          backgroundColor: "#FAFCFE",
          color: "#1c2430",
          fontFamily:
            'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        }}
      >
        <h1 style={{ margin: 0, fontSize: "1.125rem", fontWeight: 500 }}>
          Something went wrong
        </h1>
        <p
          style={{
            margin: 0,
            maxWidth: "36ch",
            fontSize: "0.875rem",
            color: "#5a6575",
          }}
        >
          The app failed to load. Try again, or refresh the page.
        </p>
        <button
          type="button"
          onClick={() => reset()}
          style={{
            borderRadius: "0.375rem",
            border: "1px solid #d5dde8",
            background: "#fff",
            padding: "0.5rem 1rem",
            fontSize: "0.875rem",
            fontWeight: 500,
            color: "#1c2430",
            cursor: "pointer",
          }}
        >
          Try again
        </button>
      </body>
    </html>
  );
}
