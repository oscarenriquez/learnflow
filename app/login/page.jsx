import LoginForm from "../../components/login-form";
import { configured } from "../../lib/supabase";
import { cookies } from "next/headers";
export default async function LoginPage({ searchParams }) {
  const { confirmation } = await searchParams;
  const language =
    (await cookies()).get("learnflow_lang")?.value === "en" ? "en" : "es";
  return (
    <LoginForm
      configured={configured()}
      confirmation={confirmation}
      signupsAllowed={process.env.ALLOW_SIGNUPS === "true"}
      initialLanguage={language}
    />
  );
}
