import type { Metadata } from "next";

export const metadata: Metadata = {
  metadataBase: new URL("https://tienda-ejemplo.cl"),
  title: "Tienda Ejemplo",
  description: "Tienda Ejemplo",
  alternates: { canonical: "/" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
