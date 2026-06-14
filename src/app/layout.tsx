import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Harmoniza Lab",
  description: "Laboratório de testes de harmonização facial com IA",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
