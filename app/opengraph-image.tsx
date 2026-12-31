import { ImageResponse } from "next/og";

export const alt = "BarberTime: agende seu corte";
export const contentType = "image/png";
export const size = { height: 630, width: 1200 };

const stripes = ["#b3202c", "#ffffff", "#12305c", "#ffffff"];

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{ background: "#eef3f9", display: "flex", height: "100%", width: "100%" }}>
        <div style={{ background: "#fff", display: "flex", flexDirection: "column", overflow: "hidden", width: 120 }}>
          {Array.from({ length: 14 }, (_, index) => (
            <div
              key={index}
              style={{
                background: stripes[index % 4],
                flexShrink: 0,
                height: 60,
                marginLeft: -40,
                marginTop: index === 0 ? -80 : 0,
                transform: "skewY(-30deg)",
                width: 200,
              }}
            />
          ))}
        </div>
        <div style={{ color: "#0b2143", display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 90px" }}>
          <div style={{ fontSize: 44 }}>BarberTime</div>
          <div style={{ fontSize: 104, marginTop: 16 }}>Agende seu corte</div>
          <div style={{ color: "#4d5f78", fontSize: 40, marginTop: 28 }}>
            Serviço, horário e pronto. Sem cadastro.
          </div>
        </div>
      </div>
    ),
    size,
  );
}
