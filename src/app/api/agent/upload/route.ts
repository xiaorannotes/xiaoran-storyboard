import { NextResponse } from "next/server";
import { authenticateAgentRequest } from "@/lib/auth";
import { saveBase64Image, saveUploadedFile } from "@/lib/storage";

export async function POST(request: Request) {
  const user = await authenticateAgentRequest(request);
  if (!user) {
    return NextResponse.json({ error: "未授权：请提供有效的 API Key" }, { status: 401 });
  }

  try {
    const contentType = request.headers.get("content-type") || "";
    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const file = formData.get("file");
      if (!file || !(file instanceof File)) {
        return NextResponse.json({ error: "请上传 file 字段" }, { status: 400 });
      }
      const arrayBuffer = await file.arrayBuffer();
      const url = await saveUploadedFile(
        Buffer.from(arrayBuffer),
        file.type || "image/png",
        file.name
      );
      return NextResponse.json({ url }, { status: 201 });
    }

    const body = await request.json();
    if (!body?.base64 || typeof body.base64 !== "string") {
      return NextResponse.json({ error: "缺少 base64 字段" }, { status: 400 });
    }
    const url = await saveBase64Image(body.base64);
    return NextResponse.json({ url }, { status: 201 });
  } catch (err) {
    console.error("Agent upload error:", err);
    return NextResponse.json({ error: "参考图上传失败" }, { status: 500 });
  }
}
