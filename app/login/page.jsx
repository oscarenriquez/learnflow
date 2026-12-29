import LoginForm from "../../components/login-form";
import { configured } from "../../lib/supabase";
export default async function LoginPage({ searchParams }) {
  const { confirmation } = await searchParams;
  return <LoginForm configured={configured()} confirmation={confirmation} />;
}
