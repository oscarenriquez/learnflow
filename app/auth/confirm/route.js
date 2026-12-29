import { NextResponse } from "next/server";
import { serverClient } from "../../../lib/supabase";

export async function GET(request) {
  const tokenHash = request.nextUrl.searchParams.get("token_hash");
  const type = request.nextUrl.searchParams.get("type");
  const destination = new URL("/login?confirmation=failed", request.url);
  if (
    !tokenHash ||
    !/^[A-Za-z0-9_-]{16,512}$/.test(tokenHash) ||
    type !== "email"
  ) {
    return NextResponse.redirect(destination);
  }
  const supabase = await serverClient();
  if (!supabase) return NextResponse.redirect(destination);
  const { error } = await supabase.auth.verifyOtp({
    token_hash: tokenHash,
    type,
  });
  return NextResponse.redirect(
    new URL(error ? "/login?confirmation=failed" : "/dashboard", request.url),
  );
}
