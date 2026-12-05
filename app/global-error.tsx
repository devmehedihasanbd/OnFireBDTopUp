"use client";

/* Root error boundary (Next.js 16). This replaces the ENTIRE page,
 * including the root layout, when the layout itself fails — so it must
 * not import the layout, globals.css, fonts, or any app component.
 * Inline styles only; plain <a> links, not next/link. */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="bn">
      <body
        style={{
          margin: 0,
          fontFamily: "system-ui, sans-serif",
          backgroundColor: "#f8fafc",
          color: "#0f172a",
        }}
      >
        <div
          style={{
            maxWidth: "42rem",
            margin: "0 auto",
            padding: "4rem 1rem",
            textAlign: "center",
          }}
        >
          <h1
            style={{
              margin: "1rem 0 0",
              fontSize: "1.875rem",
              fontWeight: 900,
            }}
          >
            কিছু ভুল হয়েছে
          </h1>
          <p
            style={{
              marginTop: "0.5rem",
              fontSize: "0.875rem",
              lineHeight: 1.7,
              color: "#64748b",
            }}
          >
            দুঃখিত, পাতাটি লোড করতে সমস্যা হয়েছে। আবার চেষ্টা করুন — অথবা
            হোমে ফিরে প্যাক দেখুন।
          </p>
          {error?.digest ? (
            <p style={{ marginTop: "0.75rem", fontSize: "0.75rem", color: "#94a3b8" }}>
              রেফারেন্স: {error.digest}
            </p>
          ) : null}
          <div
            style={{
              marginTop: "1.5rem",
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "center",
              gap: "0.75rem",
            }}
          >
            <button
              type="button"
              onClick={() => reset()}
              style={{
                border: "none",
                borderRadius: "9999px",
                backgroundColor: "#763aec",
                padding: "0.75rem 1.5rem",
                fontSize: "0.875rem",
                fontWeight: 700,
                color: "#ffffff",
                cursor: "pointer",
              }}
            >
              আবার চেষ্টা করুন
            </button>
            <a
              href="/"
              style={{
                borderRadius: "9999px",
                border: "1px solid #cbd5e1",
                backgroundColor: "#f8fafc",
                padding: "0.75rem 1.5rem",
                fontSize: "0.875rem",
                fontWeight: 700,
                color: "#0f172a",
                textDecoration: "none",
              }}
            >
              হোমে ফিরুন
            </a>
          </div>
        </div>
      </body>
    </html>
  );
}
