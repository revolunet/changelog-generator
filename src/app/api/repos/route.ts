import { NextResponse } from "next/server";
import { fetchAllRepos } from "@/lib/github";

export async function GET() {
  const repos = await fetchAllRepos();
  return NextResponse.json(repos);
}
