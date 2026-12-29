import { notFound, redirect } from "next/navigation";
import WeekView from "../../../components/week-view";
import { getWeek } from "../../../lib/curriculum";
import { serverClient, configured } from "../../../lib/supabase";
export default async function WeekPage({ params }) {
  const { number } = await params;
  if (!/^\d{1,2}$/.test(number)) notFound();
  const week = getWeek(number);
  if (!week) notFound();
  if (!configured()) redirect("/dashboard");
  const supabase = await serverClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data, error } = await supabase
    .from("lesson_progress")
    .select(
      "week_number,day_number,completed,score,notes,evidence_path,updated_at",
    )
    .eq("user_id", user.id)
    .eq("week_number", week.number);
  return (
    <WeekView
      week={week}
      userId={user.id}
      initialProgress={data || []}
      loadError={Boolean(error)}
    />
  );
}
