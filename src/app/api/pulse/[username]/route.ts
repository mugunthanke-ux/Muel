import { NextResponse } from "next/server";
import { getPulseData, mapGithubError } from "@/lib/github/service";
import type { PulseApiResponse } from "@/types/pulse";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ username: string }> },
) {
  const { username } = await params;

  if (!username?.trim()) {
    return NextResponse.json<PulseApiResponse>(
      { error: "Please provide a GitHub username." },
      { status: 400 },
    );
  }

  try {
    const data = await getPulseData(username);
    return NextResponse.json<PulseApiResponse>({ data });
  } catch (error) {
    const mapped = mapGithubError(error);
    const { status, ...payload } = mapped;
    return NextResponse.json<PulseApiResponse>(payload, { status });
  }
}
