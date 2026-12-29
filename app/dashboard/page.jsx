export const dynamic = "force-dynamic";
import { redirect } from "next/navigation";
import Dashboard from "../../components/dashboard";
import { serverClient, configured } from "../../lib/supabase";
import { loadCurriculum } from "../../lib/curriculum-server";
export default async function DashboardPage() {
  if (!configured())
    return (
      <main className="setup">
        <h1>Connect Supabase to begin</h1>
        <p>
          Add the values in <code>.env.example</code> to your local environment
          or Vercel project, then run the SQL migration.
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
      .eq("user_id", user.id),
    supabase
      .from("profiles")
      .select(
        "display_name,start_date,tracking_status,tracking_paused_on,paused_days",
      )
      .eq("id", user.id)
      .maybeSingle(),
    loadCurriculum(supabase),
  ]);
  if (curriculumResult.error)
    return (
      <main className="setup" role="alert">
        <h1>Curriculum unavailable</h1>
        <p>Run the curriculum migration in Supabase, then refresh this page.</p>
      </main>
    );
  return (
    <Dashboard
      user={{ id: user.id, email: user.email }}
      weeks={curriculumResult.weeks}
      progress={progressResult.data || []}
      profile={profileResult.data}
      loadError={Boolean(progressResult.error || profileResult.error)}
    />
  );
}
