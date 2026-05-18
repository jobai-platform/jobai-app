import { ImageResponse } from "next/og";

export const alt = "Sovrum - agent carrière IA souverain suisse";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          alignItems: "center",
          background: "#004eff",
          color: "#fbfaed",
          display: "flex",
          height: "100%",
          justifyContent: "center",
          padding: "72px",
          width: "100%",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: "36px" }}>
          <div style={{ alignItems: "center", display: "flex", gap: "24px" }}>
            <div
              style={{
                alignItems: "center",
                border: "2px solid rgba(251, 250, 237, 0.55)",
                borderRadius: "999px",
                display: "flex",
                fontSize: "36px",
                fontWeight: 800,
                height: "72px",
                justifyContent: "center",
                width: "72px",
              }}
            >
              S
            </div>
            <div style={{ fontSize: "48px", fontWeight: 800 }}>Sovrum</div>
          </div>
          <div
            style={{
              fontSize: "78px",
              fontWeight: 900,
              letterSpacing: "-0.035em",
              lineHeight: 0.98,
              maxWidth: "980px",
            }}
          >
            Ton agent IA qui cherche ton prochain job, sans partager tes données.
          </div>
          <div style={{ color: "rgba(251, 250, 237, 0.78)", fontSize: "30px" }}>
            Inférence 100% en Suisse. Conforme nLPD.
          </div>
        </div>
      </div>
    ),
    size,
  );
}
