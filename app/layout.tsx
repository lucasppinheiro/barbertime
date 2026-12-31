import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-archivo",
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
    <html lang="pt-BR" className={archivo.variable}>
      <body className="font-sans antialiased">
        <div aria-hidden className="poste h-3 lg:fixed lg:inset-y-0 lg:left-0 lg:h-auto lg:w-5" />
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-12">
          <header className="flex items-center justify-between gap-4 py-5">
            <Link
              href="/"
              prefetch={false}
              className="text-xl font-extrabold text-marinho-forte"
            >
              BarberTime
            </Link>
            <p className="text-right text-sm text-suave">
              Barbearia fictícia, para demonstração
            </p>
          </header>
          <main>{children}</main>
          <footer className="mt-16 flex flex-wrap gap-x-6 gap-y-2 border-t border-linha py-6 text-sm text-suave">
            <p>Projeto de Lucas Pinheiro</p>
            <a
              className="underline underline-offset-4 hover:text-marinho"
              href="https://github.com/lucasppinheiro/barbertime"
            >
              Código no GitHub
            </a>
            <a
              className="underline underline-offset-4 hover:text-marinho"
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
