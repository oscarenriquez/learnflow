export const dynamic = "force-dynamic";
import { redirect } from "next/navigation";
import Dashboard from "../../components/dashboard";
import { serverClient, configured } from "../../lib/supabase";
import { loadCurriculum } from "../../lib/curriculum-server";
import { cookies } from "next/headers";
export default async function DashboardPage() {
  const language =
    (await cookies()).get("learnflow_lang")?.value === "en" ? "en" : "es";
  if (!configured())
    return (
      <main className="setup">
        <h1>
          {language === "en"
            ? "Connect Supabase to begin"
            : "Conecta Supabase para empezar"}
        </h1>
        <p>
          {language === "en"
            ? "Add the values in .env.example to your environment or Vercel project, then run the SQL migration."
            : "Agrega los valores de .env.example al entorno local o al proyecto de Vercel y ejecuta la migración SQL."}
        </p>
      </main>
    );
  const supabase = await serverClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const [progressResult, profileResult, curriculumResult] = await Promise.all([
    supabase
      .from("lesson_progress")
      .select("week_number,day_number,completed,status,score,updated_at")
      .eq("user_id", user.id)
      .eq("curriculum_version", 2),
    supabase
      .from("profiles")
      .select(
        "display_name,elite_start_date,tracking_status,tracking_paused_on,paused_days",
      )
      .eq("id", user.id)
      .maybeSingle(),
    loadCurriculum(supabase),
  ]);
  if (curriculumResult.error)
    return (
      <main className="setup" role="alert">
        <h1>
          {language === "en"
            ? "Curriculum unavailable"
            : "Plan de estudios no disponible"}
        </h1>
        <p>
          {language === "en"
            ? "Run the curriculum migration in Supabase, then refresh this page."
            : "Ejecuta la migración del plan en Supabase y actualiza la página."}
        </p>
      </main>
    );
  return (
    <Dashboard
      user={{ id: user.id, email: user.email }}
      weeks={curriculumResult.weeks}
      progress={progressResult.data || []}
      profile={profileResult.data}
      loadError={Boolean(
        progressResult.error || profileResult.error || !profileResult.data,
      )}
      initialLanguage={language}
    />
  );
}
