import type { Metadata } from "next";
import { Bebas_Neue, Manrope } from "next/font/google";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import "./globals.css";

const bodyFont = Manrope({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const displayFont = Bebas_Neue({
  variable: "--font-display",
  weight: "400",
  subsets: ["latin"],
});

const metadataBase = new URL(
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
);

export const metadata: Metadata = {
  metadataBase,
  title: {
    default: "BarberTime | Agenda de Barbearia",
    template: "%s | BarberTime",
  },
  description:
    "Projeto pessoal de agendamento para barbearia com slots reais, validação de horários e uma experiência pública simples.",
  openGraph: {
    description:
      "Agendamento de barbearia com regras reais de horário, interface clara e confirmação direta para portfólio.",
    images: ["/opengraph-image"],
    title: "BarberTime | Agenda de Barbearia",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    description:
      "Projeto pessoal de agendamento para barbearia com Next.js, Prisma e experiência pública enxuta.",
    images: ["/opengraph-image"],
    title: "BarberTime | Agenda de Barbearia",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className={`${bodyFont.variable} ${displayFont.variable} antialiased`}>
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}
