export const dynamic = "force-dynamic";
import "./globals.css";
import { cookies } from "next/headers";
export const metadata = {
  title: "LearnFlow | NeuraFlow Studio",
  description:
    "An evidence-driven 18-month software engineering learning track.",
};
export default async function RootLayout({ children }) {
  const language =
    (await cookies()).get("learnflow_lang")?.value === "en" ? "en" : "es";
  return (
    <html lang={language}>
      <body>{children}</body>
    </html>
  );
}
