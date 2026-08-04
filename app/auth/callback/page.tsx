"use client";

import { useEffect, useState } from "react";

// Supabase returns the OAuth result in the URL fragment; hand the access
// token to the server, which verifies the account and sets the session.
export default function AuthCallbackPage() {
  const [message, setMessage] = useState("Signing you in…");

  useEffect(() => {
    const params = new URLSearchParams(window.location.hash.slice(1));
    const accessToken = params.get("access_token");
    const errorDesc = params.get("error_description");

    if (!accessToken) {
      setMessage(errorDesc || "Sign-in was cancelled. You can close this page.");
      return;
    }

    fetch("/api/auth/google-verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ accessToken }),
    })
      .then(async (res) => {
        if (res.ok) {
          window.location.replace("/");
        } else {
          const data = await res.json().catch(() => ({}));
          setMessage(data.error ?? "Sign-in failed.");
        }
      })
      .catch(() => setMessage("Network error — please try again."));
  }, []);

  return (
    <main className="flex min-h-screen items-center justify-center px-5">
      <div className="text-center">
        <p className="text-white/75">{message}</p>
        <a
          href="/login"
          className="mt-4 inline-block text-sm font-semibold uppercase tracking-widest text-bared"
        >
          ← Back to sign in
        </a>
      </div>
    </main>
  );
}
