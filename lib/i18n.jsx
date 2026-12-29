"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export const copy = {
  en: {
    overview: "Overview",
    curriculum: "Curriculum",
    schedule: "Schedule",
    workspace: "WORKSPACE",
    signOut: "Sign out",
    signOutError: "Could not sign out. Please retry.",
    practice: "Made for deliberate practice",
    privacy:
      "Track evidence, not just hours. Your progress is private to your account.",
    trackName: "18-MONTH ENGINEERING TRACK",
    dashboardLabel: "YOUR LEARNING DASHBOARD",
    dashboardTitle: "Keep building momentum",
    welcome: "Welcome back",
    nextStepReady: "Your next meaningful step is ready.",
    active: "TRACK IN PROGRESS",
    paused: "TRACK PAUSED",
    stopped: "TRACK STOPPED",
    statusPaused: "paused",
    statusStopped: "stopped",
    statusActive: "in progress",
    statusCompleted: "completed",
    progressError:
      "Progress could not load. Check the Supabase setup and refresh.",
    continueLearning: "CONTINUE LEARNING",
    placeSaved: "YOUR PLACE IS SAVED",
    week: "Week",
    trackComplete: "Track complete",
    allComplete:
      "Every session is complete. Review your evidence and prepare your final defense.",
    session: "3h session",
    complete: "Complete",
    continueLesson: "Continue lesson",
    reviewFinalWeek: "Review final week",
    overallProgress: "OVERALL PROGRESS",
    ofSessions: "of 546 sessions completed",
    stats: "Learning statistics",
    sessionsCompleted: "Sessions completed",
    weeksOfPractice: "Weeks of practice",
    revisit: "Sessions to revisit",
    remaining: "Sessions remaining",
    yourSchedule: "YOUR SCHEDULE",
    stayOnCourse: "Stay on course",
    scheduleHelp:
      "Set your own start date. Pausing or stopping freezes reminders until you resume.",
    startDate: "Track start date",
    saveDate: "Save start date",
    saving: "Saving…",
    saveDateError: "Could not save your start date. Please retry.",
    trackingControls: "Track controls",
    pauseTracking: "Pause tracking",
    stopTracking: "Stop tracking",
    resumeTracking: "Resume tracking",
    trackingError: "Could not update tracking. Please retry.",
    frozen:
      "Your notes, progress, and next lesson are saved. Reminders are frozen.",
    plannedSessions:
      "planned sessions need your attention. Resume with the next unfinished lesson.",
    plannedSession:
      "planned session needs your attention. Resume with the next unfinished lesson.",
    upToDate: "You are up to date with your selected start date.",
    suggested: "SUGGESTED NEXT STEP",
    purposeful: "Practice with purpose",
    reviewWork:
      "Review your completed work and document what you would improve.",
    fromWeek: "From week",
    openWeek: "Open week",
    roadmap: "THE COMPLETE ROADMAP",
    explore: "Explore the curriculum",
    roadmapHelp:
      "78 weeks. One connected path across software, security, and data science.",
    searchWeeks: "Search weeks",
    searchTopics: "Search topics or projects",
    phase: "Phase",
    allPhases: "All phases",
    inProgress: "In progress",
    days: "days",
    noWeeks: "No weeks match that search.",
    footer: "Learn with evidence. Grow with intention.",
    loginHero: "Build the engineer you intend to become.",
    loginHeroHelp:
      "78 weeks of deliberate practice. One clear next step every day.",
    months: "months",
    weeks: "weeks",
    sessions: "sessions",
    learningSpace: "YOUR LEARNING SPACE",
    welcomeBack: "Welcome back",
    startTrack: "Start your track",
    signInHelp: "Sign in to continue where you left off.",
    signUpHelp: "Create an account to track your own progress.",
    name: "Name",
    email: "Email",
    password: "Password",
    signIn: "Sign in",
    createAccount: "Create account",
    pleaseWait: "Please wait…",
    newHere: "New here?",
    alreadyAccount: "Already have an account?",
    loginFailed:
      "Could not sign in. Check your credentials and email confirmation.",
    signupFailed:
      "Could not create the account. Check your details and try again.",
    confirmEmail: "Check your email to confirm your account, then sign in.",
    confirmationFailed:
      "Confirmation link is invalid or expired. Please sign in again.",
    setupMissing: "Supabase is not configured yet. See the README setup steps.",
    brandFooter: "A NeuraFlow Studio learning experience",
    backDashboard: "Back to dashboard",
    weekProgress: "Week progress",
    weekSessions: "7 SESSIONS",
    sideHelp:
      "3 hours per session, including 20 minutes of breaks. Adjust effort when needed.",
    learningTrack: "LEARNING TRACK",
    loadError: "Could not load progress. Please refresh.",
    trackingIs: "Tracking is",
    trackingSafe: "Your notes and progress are safe.",
    resumeToContinue: "Resume tracking to continue.",
    minutesWithBreaks: "180 min including breaks",
    todayWork: "TODAY’S WORK",
    dailyPlan: "daily plan",
    stepProgress: "steps finished",
    stepMinutes: "min",
    workTip: "Check each step as you complete it, then save your progress.",
    evidence: "EVIDENCE",
    showLearning: "Show what you learned",
    lessonStatus: "Lesson status",
    notStarted: "Not started",
    expectedArtifact: "Expected artifact",
    reflection: "Reflection and evidence notes",
    reflectionPlaceholder:
      "What worked, what failed, and what will you try next?",
    selfAssessment: "Self-assessment (0–4)",
    notRated: "Not rated",
    scoreNames: [
      "Absent",
      "Incomplete",
      "With support",
      "Independent",
      "Transferred",
    ],
    attachEvidence: "Attach evidence",
    viewEvidence: "View saved evidence",
    saveNotes: "Save notes and steps",
    updateCompleted: "Update completed session",
    markComplete: "Mark session complete",
    resumeLesson: "Resume lesson",
    pauseLesson: "Pause lesson",
    stopLesson: "Stop lesson",
    previousDay: "Previous day",
    nextDay: "Next day",
    curatedReading: "CURATED READING",
    resourcesWeek: "Resources for this week",
    resourcesHelp: "Open a reference while you work through the lesson.",
    transferChallenge: "WEEKLY WORKSHOP",
    beyondExample: "Build the weekly deliverable",
    previousWeek: "Previous week",
    nextWeek: "Next week",
    discard:
      "Discard unsaved notes, checked steps, assessment, or selected evidence?",
    evidenceType: "Evidence must be PDF, PNG, JPG, or TXT and at most 10 MB.",
    uploadFailed: "Evidence upload failed. Please retry.",
    saveFailed: "Could not save progress. Please retry.",
    savedComplete: "Session completed and saved.",
    savedProgress: "Lesson progress and notes saved.",
    popupBlocked: "Allow pop-ups to view saved evidence.",
    evidenceOpenFailed: "Could not open evidence.",
    finishSteps: "Finish every daily step before marking this lesson complete.",
    sourceLanguage:
      "Some source titles and technical terms retain the manual’s original Spanish wording.",
    curriculumUnavailable: "Curriculum unavailable",
    curriculumMigration:
      "Run the curriculum migration in Supabase, then refresh this page.",
    connectSupabase: "Connect Supabase to begin",
    connectHelp:
      "Add the values in .env.example to your environment or Vercel project, then run the SQL migration.",
  },
  es: {
    overview: "Resumen",
    curriculum: "Plan de estudios",
    schedule: "Calendario",
    workspace: "ESPACIO DE TRABAJO",
    signOut: "Cerrar sesión",
    signOutError: "No se pudo cerrar la sesión. Inténtalo de nuevo.",
    practice: "Diseñado para la práctica deliberada",
    privacy: "Registra evidencia, no solo horas. Tu progreso es privado.",
    trackName: "PLAN DE INGENIERÍA DE 18 MESES",
    dashboardLabel: "TU PANEL DE APRENDIZAJE",
    dashboardTitle: "Sigue avanzando",
    welcome: "Bienvenido de nuevo",
    nextStepReady: "Tu siguiente paso está listo.",
    active: "PLAN EN CURSO",
    paused: "PLAN EN PAUSA",
    stopped: "PLAN DETENIDO",
    statusPaused: "en pausa",
    statusStopped: "detenido",
    statusActive: "en curso",
    statusCompleted: "completado",
    progressError:
      "No se pudo cargar el progreso. Revisa Supabase y actualiza la página.",
    continueLearning: "CONTINUAR APRENDIENDO",
    placeSaved: "TU AVANCE ESTÁ GUARDADO",
    week: "Semana",
    trackComplete: "Plan terminado",
    allComplete:
      "Completaste todas las sesiones. Revisa tu evidencia y prepara la defensa final.",
    session: "Sesión de 3 h",
    complete: "Completo",
    continueLesson: "Continuar lección",
    reviewFinalWeek: "Revisar última semana",
    overallProgress: "PROGRESO GENERAL",
    ofSessions: "de 546 sesiones completadas",
    stats: "Estadísticas de aprendizaje",
    sessionsCompleted: "Sesiones completadas",
    weeksOfPractice: "Semanas de práctica",
    revisit: "Sesiones por recuperar",
    remaining: "Sesiones restantes",
    yourSchedule: "TU CALENDARIO",
    stayOnCourse: "Mantén el rumbo",
    scheduleHelp:
      "Elige tu fecha de inicio. Pausar o detener congela los recordatorios hasta que reanudes.",
    startDate: "Fecha de inicio",
    saveDate: "Guardar fecha",
    saving: "Guardando…",
    saveDateError: "No se pudo guardar la fecha. Inténtalo de nuevo.",
    trackingControls: "Controles del plan",
    pauseTracking: "Pausar plan",
    stopTracking: "Detener plan",
    resumeTracking: "Reanudar plan",
    trackingError: "No se pudo actualizar el plan. Inténtalo de nuevo.",
    frozen:
      "Tus notas, progreso y siguiente lección están guardados. Los recordatorios están congelados.",
    plannedSessions:
      "sesiones planeadas necesitan atención. Retoma la siguiente lección pendiente.",
    plannedSession:
      "sesión planeada necesita atención. Retoma la siguiente lección pendiente.",
    upToDate: "Estás al día según tu fecha de inicio.",
    suggested: "SIGUIENTE PASO SUGERIDO",
    purposeful: "Practica con propósito",
    reviewWork: "Revisa tu trabajo terminado y documenta qué mejorarías.",
    fromWeek: "De la semana",
    openWeek: "Abrir semana",
    roadmap: "RUTA COMPLETA",
    explore: "Explora el plan de estudios",
    roadmapHelp:
      "78 semanas. Una ruta conectada de software, seguridad y ciencia de datos.",
    searchWeeks: "Buscar semanas",
    searchTopics: "Buscar temas o proyectos",
    phase: "Fase",
    allPhases: "Todas las fases",
    inProgress: "En curso",
    days: "días",
    noWeeks: "No hay semanas que coincidan con la búsqueda.",
    footer: "Aprende con evidencia. Crece con intención.",
    loginHero: "Conviértete en el ingeniero que quieres ser.",
    loginHeroHelp:
      "78 semanas de práctica deliberada. Un siguiente paso claro cada día.",
    months: "meses",
    weeks: "semanas",
    sessions: "sesiones",
    learningSpace: "TU ESPACIO DE APRENDIZAJE",
    welcomeBack: "Bienvenido de nuevo",
    startTrack: "Comienza tu plan",
    signInHelp: "Inicia sesión para continuar donde lo dejaste.",
    signUpHelp: "Crea una cuenta para registrar tu propio progreso.",
    name: "Nombre",
    email: "Correo electrónico",
    password: "Contraseña",
    signIn: "Iniciar sesión",
    createAccount: "Crear cuenta",
    pleaseWait: "Espera…",
    newHere: "¿Eres nuevo?",
    alreadyAccount: "¿Ya tienes una cuenta?",
    loginFailed:
      "No se pudo iniciar sesión. Revisa tus datos y la confirmación del correo.",
    signupFailed:
      "No se pudo crear la cuenta. Revisa tus datos e inténtalo de nuevo.",
    confirmEmail:
      "Revisa tu correo para confirmar la cuenta y luego inicia sesión.",
    confirmationFailed:
      "El enlace de confirmación no es válido o expiró. Inicia sesión de nuevo.",
    setupMissing: "Supabase aún no está configurado. Consulta el README.",
    brandFooter: "Una experiencia de aprendizaje de NeuraFlow Studio",
    backDashboard: "Volver al panel",
    weekProgress: "Progreso semanal",
    weekSessions: "7 SESIONES",
    sideHelp:
      "3 horas por sesión, incluidos 20 minutos de pausas. Ajusta el esfuerzo cuando lo necesites.",
    learningTrack: "PLAN DE APRENDIZAJE",
    loadError: "No se pudo cargar el progreso. Actualiza la página.",
    trackingIs: "El plan está",
    trackingSafe: "Tus notas y progreso están guardados.",
    resumeToContinue: "Reanuda el plan para continuar.",
    minutesWithBreaks: "180 min incluidas las pausas",
    todayWork: "TRABAJO DE HOY",
    dailyPlan: "plan diario",
    stepProgress: "pasos terminados",
    stepMinutes: "min",
    workTip: "Marca cada paso al terminarlo y guarda tu progreso.",
    evidence: "EVIDENCIA",
    showLearning: "Demuestra lo aprendido",
    lessonStatus: "Estado de la lección",
    notStarted: "Sin empezar",
    expectedArtifact: "Entregable esperado",
    reflection: "Notas de reflexión y evidencia",
    reflectionPlaceholder: "¿Qué funcionó, qué falló y qué intentarás después?",
    selfAssessment: "Autoevaluación (0–4)",
    notRated: "Sin calificar",
    scoreNames: [
      "Ausente",
      "Incompleto",
      "Con apoyo",
      "Independiente",
      "Transferencia",
    ],
    attachEvidence: "Adjuntar evidencia",
    viewEvidence: "Ver evidencia guardada",
    saveNotes: "Guardar notas y pasos",
    updateCompleted: "Actualizar sesión completada",
    markComplete: "Marcar sesión completada",
    resumeLesson: "Reanudar lección",
    pauseLesson: "Pausar lección",
    stopLesson: "Detener lección",
    previousDay: "Día anterior",
    nextDay: "Día siguiente",
    curatedReading: "LECTURAS SELECCIONADAS",
    resourcesWeek: "Recursos de esta semana",
    resourcesHelp: "Abre una referencia mientras haces la lección.",
    transferChallenge: "WORKSHOP SEMANAL",
    beyondExample: "Construye el entregable semanal",
    previousWeek: "Semana anterior",
    nextWeek: "Semana siguiente",
    discard:
      "¿Descartar notas, pasos marcados, evaluación o evidencia sin guardar?",
    evidenceType:
      "La evidencia debe ser PDF, PNG, JPG o TXT y medir como máximo 10 MB.",
    uploadFailed: "No se pudo subir la evidencia. Inténtalo de nuevo.",
    saveFailed: "No se pudo guardar el progreso. Inténtalo de nuevo.",
    savedComplete: "Sesión completada y guardada.",
    savedProgress: "Progreso y notas guardados.",
    popupBlocked: "Permite ventanas emergentes para ver la evidencia.",
    evidenceOpenFailed: "No se pudo abrir la evidencia.",
    finishSteps:
      "Termina todos los pasos del día antes de completar la lección.",
    sourceLanguage:
      "Algunos títulos y términos técnicos conservan el texto original del manual.",
    curriculumUnavailable: "Plan de estudios no disponible",
    curriculumMigration:
      "Ejecuta la migración del plan en Supabase y actualiza la página.",
    connectSupabase: "Conecta Supabase para empezar",
    connectHelp:
      "Agrega los valores de .env.example al entorno local o al proyecto de Vercel y ejecuta la migración SQL.",
  },
};

export const dayNames = {
  Lunes: ["Monday", "Lunes"],
  Martes: ["Tuesday", "Martes"],
  Miércoles: ["Wednesday", "Miércoles"],
  Jueves: ["Thursday", "Jueves"],
  Viernes: ["Friday", "Viernes"],
  Sábado: ["Saturday", "Sábado"],
  Domingo: ["Sunday", "Domingo"],
};

export const stepKinds = {
  en: {
    recall: "Recall",
    study: "Guided study",
    break: "Break",
    workshop: "Workshop",
    log: "Log and commit",
    assessment: "Assessment",
    defense: "Project defense",
    audit: "Portfolio audit",
  },
  es: {
    recall: "Evocación",
    study: "Estudio guiado",
    break: "Pausa",
    workshop: "Workshop",
    log: "Bitácora y commit",
    assessment: "Evaluación",
    defense: "Defensa del proyecto",
    audit: "Auditoría del portafolio",
  },
};

export function dayName(day, language) {
  return dayNames[day]?.[language === "en" ? 0 : 1] || day;
}

export function contentText(item, key, language) {
  return language === "en" ? item?.[`${key}_en`] || item?.[key] : item?.[key];
}

export function useLanguage(initialLanguage = "es") {
  const [language, setLanguage] = useState(
    initialLanguage === "en" ? "en" : "es",
  );
  const router = useRouter();
  function changeLanguage(next) {
    if (next !== "en" && next !== "es") return;
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `learnflow_lang=${next}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
    document.documentElement.lang = next;
    setLanguage(next);
    router.refresh();
  }
  return { language, changeLanguage, t: copy[language] };
}

export function LanguageToggle({ language, onChange }) {
  return (
    <div
      className="language-toggle"
      role="group"
      aria-label="Language / Idioma"
    >
      <button
        type="button"
        onClick={() => onChange("es")}
        aria-pressed={language === "es"}
        lang="es"
      >
        ES
      </button>
      <button
        type="button"
        onClick={() => onChange("en")}
        aria-pressed={language === "en"}
        lang="en"
      >
        EN
      </button>
    </div>
  );
}
