"use client";

import { useEffect } from "react";

/**
 * App Router segment error boundary. Required so a client/server throw
 * recovers into a real UI instead of the "missing required error
 * components, refreshing..." fallback when `/_error` cannot load.
 */
export default function Error({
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
    <div
      className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center"
      style={{ backgroundColor: "#FAFCFE", color: "#1c2430" }}
    >
      <h1 className="text-lg font-medium tracking-[-0.02em]">
        Something went wrong
      </h1>
      <p className="max-w-[36ch] text-sm text-[#5a6575]">
        The page hit an unexpected error. You can try again without leaving.
      </p>
      <button
        type="button"
        onClick={() => reset()}
        className="rounded-md border border-[#d5dde8] bg-white px-4 py-2 text-sm font-medium text-[#1c2430] shadow-sm transition hover:bg-[#f3f6fa]"
      >
        Try again
      </button>
    </div>
  );
}
