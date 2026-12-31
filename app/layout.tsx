import type { Metadata } from "next";
import { Figtree } from "next/font/google";
import "./globals.css";

const figtree = Figtree({
  subsets: ["latin"],
  variable: "--font-figtree",
});

const siteHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const description =
  "Escolha o serviço, veja os horários livres e reserve na hora, sem cadastro.";

export const metadata: Metadata = {
  metadataBase: new URL(
    siteHost ? `https://${siteHost}` : "http://localhost:3000",
  ),
  title: { default: "BarberTime: agende seu corte", template: "%s | BarberTime" },
  description,
  openGraph: {
    title: "BarberTime: agende seu corte",
    description,
    locale: "pt_BR",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" className={figtree.variable}>
      <body className="font-sans antialiased">
        <div className="mx-auto flex min-h-dvh max-w-[56rem] flex-col px-4 sm:px-6">
          <header className="flex items-center justify-between gap-4 py-5">
            {/* Carrega a página de novo de propósito: recomeça a reserva. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/" className="text-xl font-extrabold">
              BarberTime
            </a>
            <p className="text-right text-sm text-suave">
              Barbearia fictícia, para demonstração
            </p>
          </header>
          <main className="pb-16">{children}</main>
          <footer className="mt-auto flex flex-wrap gap-x-6 gap-y-2 border-t border-linha py-6 text-sm text-suave">
            <p>Projeto de Lucas Pinheiro</p>
            <a
              className="underline underline-offset-4 hover:text-azul"
              href="https://github.com/lucasppinheiro/barbertime"
            >
              Código no GitHub
            </a>
            <a
              className="underline underline-offset-4 hover:text-azul"
              href="https://lucasppinheiro.github.io/portfolio/"
            >
              Portfólio
            </a>
          </footer>
        </div>
      </body>
    </html>
  );
}
