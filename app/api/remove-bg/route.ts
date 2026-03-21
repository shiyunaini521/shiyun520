import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const imageFile = formData.get("image_file") as Blob | null;

    if (!imageFile) {
      return NextResponse.json({ error: "No image provided" }, { status: 400 });
    }

    const apiForm = new FormData();
    apiForm.append("image_file", imageFile);
    apiForm.append("size", "preview"); // smaller = faster, saves quota

    const response = await fetch("https://api.remove.bg/v1.0/removebg", {
      method: "POST",
      headers: {
        "X-Api-Key": process.env.REMOVEBG_API_KEY || "",
      },
      body: apiForm,
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("Remove.bg error:", response.status, errText);
      return NextResponse.json(
        { error: "Remove.bg API error" },
        { status: response.status }
      );
    }

    const buffer = await response.arrayBuffer();
    return new NextResponse(Buffer.from(buffer), {
      status: 200,
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("Remove BG proxy error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
