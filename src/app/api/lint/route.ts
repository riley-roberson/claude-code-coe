import { NextResponse } from "next/server";
import { lintContent } from "@/lib/linter-engine";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { content, filename } = body as {
      content: string;
      filename: string;
    };

    if (!content || !filename) {
      return NextResponse.json(
        { error: "Both 'content' and 'filename' are required." },
        { status: 400 }
      );
    }

    if (content.length > 500_000) {
      return NextResponse.json(
        { error: "File content exceeds 500KB limit." },
        { status: 400 }
      );
    }

    const report = lintContent(content, filename);
    return NextResponse.json(report);
  } catch {
    return NextResponse.json(
      { error: "Failed to process lint request." },
      { status: 500 }
    );
  }
}
