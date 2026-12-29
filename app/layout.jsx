export const dynamic = "force-dynamic";
import "./globals.css";
export const metadata = {
  title: "LearnFlow | NeuraFlow Studio",
  description:
    "An evidence-driven 18-month software engineering learning track.",
};
export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
