import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ROI-kalkylator - Telink AI-receptionist",
  description: "Beräkna värdet av Telinks AI-receptionist + växellösning. Få en tydlig bild av ROI, payback-tid och potentiella besparingar.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="sv">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
