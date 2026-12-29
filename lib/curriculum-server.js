import "server-only";
import { assembleCurriculum } from "./curriculum.mjs";

export async function loadCurriculum(supabase) {
  const [weekResult, lessonResult, resourceResult, linkResult] =
    await Promise.all([
      supabase.from("curriculum_weeks").select("*").order("number"),
      supabase
        .from("curriculum_lessons")
        .select("*")
        .order("week_number")
        .order("day_number"),
      supabase.from("curriculum_resources").select("*").order("code"),
      supabase
        .from("curriculum_week_resources")
        .select("*")
        .order("week_number")
        .order("position"),
    ]);
  if (
    [weekResult, lessonResult, resourceResult, linkResult].some(
      (result) => result.error,
    )
  ) {
    return { weeks: [], error: true };
  }
  try {
    return {
      weeks: assembleCurriculum(
        weekResult.data,
        lessonResult.data,
        resourceResult.data,
        linkResult.data,
      ),
      error: false,
    };
  } catch {
    return { weeks: [], error: true };
  }
}
