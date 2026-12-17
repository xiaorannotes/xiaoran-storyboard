import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { saveBase64Image, saveUploadedFile } from "@/lib/storage";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  try {
    const contentType = request.headers.get("content-type") || "";
    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const file = formData.get("file");
      if (!file || !(file instanceof File)) {
        return NextResponse.json({ error: "请选择图片文件" }, { status: 400 });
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
      return NextResponse.json({ error: "缺少图片数据" }, { status: 400 });
    }
    const url = await saveBase64Image(body.base64);
    return NextResponse.json({ url }, { status: 201 });
  } catch (err) {
    console.error("Upload error:", err);
    return NextResponse.json({ error: "图片上传失败" }, { status: 500 });
  }
}
