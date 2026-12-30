import { notFound, redirect } from "next/navigation";
import WeekView from "../../../components/week-view";
import { getWeek } from "../../../lib/curriculum.mjs";
import { loadCurriculum } from "../../../lib/curriculum-server";
import { serverClient, configured } from "../../../lib/supabase";
import { cookies } from "next/headers";
export default async function WeekPage({ params }) {
  const language =
    (await cookies()).get("learnflow_lang")?.value === "en" ? "en" : "es";
  const { number } = await params;
  if (!/^\d{1,2}$/.test(number)) notFound();
  if (Number(number) < 1 || Number(number) > 78) notFound();
  if (!configured()) redirect("/dashboard");
  const supabase = await serverClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const [progressResult, profileResult, curriculumResult] = await Promise.all([
    supabase
      .from("lesson_progress")
      .select(
        "week_number,day_number,completed,status,score,notes,evidence_path,completed_steps,updated_at",
      )
      .eq("user_id", user.id)
      .eq("curriculum_version", 2)
      .eq("week_number", Number(number)),
    supabase
      .from("profiles")
      .select("tracking_status")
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
  const week = getWeek(curriculumResult.weeks, number);
  if (!week) notFound();
  return (
    <WeekView
      week={week}
      userId={user.id}
      initialProgress={progressResult.data || []}
      trackingStatus={profileResult.data?.tracking_status || "active"}
      loadError={Boolean(
        progressResult.error || profileResult.error || !profileResult.data,
      )}
      initialLanguage={language}
    />
  );
}
