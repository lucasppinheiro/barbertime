import { ImageResponse } from "next/og";

export const alt = "BarberTime: agende seu corte";
export const contentType = "image/png";
export const size = { height: 630, width: 1200 };

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{ alignItems: "center", background: "#fff", color: "#14171c", display: "flex", height: "100%", padding: "0 90px", width: "100%" }}>
        <div style={{ alignItems: "center", background: "#1d4fd8", borderRadius: 48, display: "flex", height: 220, justifyContent: "center", width: 220 }}>
          <svg width="150" height="150" viewBox="0 0 26 26" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round">
            <path d="M10 9l14 9M10 17l14-9M3.5 7a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0M3.5 19a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0" />
          </svg>
        </div>
        <div style={{ display: "flex", flexDirection: "column", marginLeft: 60 }}>
          <div style={{ color: "#1d4fd8", fontSize: 40 }}>BarberTime</div>
          <div style={{ fontSize: 88, marginTop: 8 }}>Agende seu corte</div>
          <div style={{ color: "#5a6270", fontSize: 34, marginTop: 20 }}>
            Serviço, horário e pronto. Sem cadastro.
          </div>
        </div>
      </div>
    ),
    size,
  );
}
