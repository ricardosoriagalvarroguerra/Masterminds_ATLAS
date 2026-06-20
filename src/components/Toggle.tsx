// Toggle — the switch knob used across the inspector. With `desc` it renders the
// two-line "Análisis" style; without it, the compact "Estilo" style.

export function Toggle({
  on,
  onChange,
  label,
  desc,
}: {
  on: boolean;
  onChange: () => void;
  label: string;
  desc?: string;
}) {
  return (
    <button
      onClick={onChange}
      role="switch"
      aria-checked={on}
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        width: "100%",
        border: "none",
        background: "transparent",
        padding: desc ? "10px 0" : "8px 0",
        cursor: "pointer",
        textAlign: "left",
        borderBottom: desc ? "1px solid var(--border-2)" : "none",
      }}
    >
      <span style={{ flex: 1 }}>
        <span style={{ display: "block", fontSize: "12.5px", color: "var(--ink)", fontWeight: desc ? 500 : 400 }}>
          {label}
        </span>
        {desc && (
          <span style={{ display: "block", fontSize: "10.5px", color: "var(--ink-3)", marginTop: 1 }}>{desc}</span>
        )}
      </span>
      <span
        style={{
          width: 32,
          height: 19,
          borderRadius: 11,
          flex: "0 0 auto",
          position: "relative",
          transition: "background .18s",
          background: on ? "var(--accent)" : "var(--border)",
        }}
      >
        <span
          style={{
            position: "absolute",
            top: 2,
            left: 2,
            width: 15,
            height: 15,
            borderRadius: "50%",
            background: "#fff",
            transition: "transform .18s",
            transform: `translateX(${on ? 13 : 0}px)`,
            boxShadow: "0 1px 2px rgba(0,0,0,.25)",
          }}
        />
      </span>
    </button>
  );
}
