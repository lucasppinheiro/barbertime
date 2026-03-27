import { ImageResponse } from "next/og";

export const alt = "BarberTime";
export const contentType = "image/png";
export const size = {
  height: 630,
  width: 1200,
};

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          alignItems: "center",
          background:
            "linear-gradient(135deg, #17110d 0%, #2a211a 42%, #6b4614 100%)",
          color: "#fff7ed",
          display: "flex",
          fontFamily: "sans-serif",
          height: "100%",
          justifyContent: "space-between",
          padding: "72px 88px",
          width: "100%",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 18,
            maxWidth: 700,
          }}
        >
          <div
            style={{
              border: "1px solid rgba(251, 191, 36, 0.36)",
              borderRadius: 999,
              color: "#fbbf24",
              display: "flex",
              fontSize: 26,
              letterSpacing: 4,
              padding: "10px 20px",
              textTransform: "uppercase",
            }}
          >
            Agenda online para barbearia
          </div>
          <div
            style={{
              fontSize: 92,
              letterSpacing: 2,
              lineHeight: 1,
              textTransform: "uppercase",
            }}
          >
            BarberTime
          </div>
          <div
            style={{
              color: "rgba(255, 247, 237, 0.84)",
              display: "flex",
              fontSize: 34,
              lineHeight: 1.3,
            }}
          >
            Projeto pessoal com slots reais, reserva direta e um fluxo de
            agendamento simples, claro e pronto para portfólio.
          </div>
        </div>

        <div
          style={{
            border: "1px solid rgba(251, 191, 36, 0.28)",
            borderRadius: 32,
            display: "flex",
            flexDirection: "column",
            gap: 18,
            minWidth: 320,
            padding: 32,
          }}
        >
          {[
            "Slots a cada 15 min",
            "Expediente validado",
            "Resumo final claro",
          ].map((item) => (
            <div
              key={item}
              style={{
                alignItems: "center",
                display: "flex",
                fontSize: 28,
                gap: 16,
              }}
            >
              <div
                style={{
                  background: "#fbbf24",
                  borderRadius: 999,
                  height: 10,
                  width: 10,
                }}
              />
              {item}
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
