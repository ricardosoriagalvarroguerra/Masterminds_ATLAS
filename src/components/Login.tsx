// Login.tsx — branded sign-in screen (demo: any credentials work).

import { useState } from "react";

export function Login({ onSignIn }: { onSignIn: () => void }) {
  const [email, setEmail] = useState("");

  return (
    <div
      style={{
        display: "flex",
        position: "fixed",
        inset: 0,
        zIndex: 200,
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
        background: "linear-gradient(168deg, #11313F 0%, #0C2735 60%, #0A1F2B 100%)",
      }}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSignIn();
        }}
        style={{
          position: "relative",
          width: "100%",
          maxWidth: 392,
          background: "var(--surface)",
          border: "1px solid var(--border)",
          borderRadius: 14,
          padding: "36px 32px",
          boxShadow: "0 30px 80px -34px rgba(0,0,0,.6)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 11, marginBottom: 28 }}>
          <img
            src="/masterminds-logo.jpeg"
            alt="Masterminds"
            style={{ width: 38, height: 38, borderRadius: 9, objectFit: "cover", flex: "0 0 auto" }}
          />
          <div>
            <div style={{ fontWeight: 600, fontSize: 15, color: "var(--ink)", letterSpacing: ".2px" }}>MasterMinds</div>
            <div style={{ fontSize: 9, letterSpacing: "1.6px", color: "var(--ink-3)", textTransform: "uppercase" }}>
              Atlas · Análisis
            </div>
          </div>
        </div>
        <h1
          className="serif"
          style={{ fontSize: 26, fontWeight: 600, color: "var(--ink)", letterSpacing: "-0.02em", lineHeight: 1.1, marginBottom: 4 }}
        >
          Bienvenido
        </h1>
        <p style={{ fontSize: 12.5, color: "var(--ink-2)", marginBottom: 26 }}>
          Tablero de análisis e inteligencia económica.
        </p>
        <label style={{ display: "block", fontSize: 11, fontWeight: 600, color: "var(--ink-2)", marginBottom: 6 }}>
          Correo
        </label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="tu@empresa.com"
          className="atl-input"
          style={{ marginBottom: 14, padding: "11px 13px", fontSize: 13.5, background: "var(--bg)" }}
        />
        <label style={{ display: "block", fontSize: 11, fontWeight: 600, color: "var(--ink-2)", marginBottom: 6 }}>
          Contraseña
        </label>
        <input
          type="password"
          placeholder="••••••••"
          className="atl-input"
          style={{ marginBottom: 24, padding: "11px 13px", fontSize: 13.5, background: "var(--bg)" }}
        />
        <button
          type="submit"
          style={{
            width: "100%",
            background: "#13414F",
            color: "#fff",
            border: "none",
            borderRadius: 9,
            padding: 12,
            fontSize: 13.5,
            fontWeight: 600,
            letterSpacing: ".2px",
            cursor: "pointer",
          }}
        >
          Ingresar →
        </button>
        <div style={{ textAlign: "center", marginTop: 16 }}>
          <span style={{ fontSize: 11, color: "var(--ink-3)" }}>Demo · cualquier credencial entra</span>
        </div>
      </form>
    </div>
  );
}
