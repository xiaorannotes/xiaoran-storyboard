import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { hashPassword, pickAvatarColor, setSessionCookie } from "@/lib/auth";

const registerSchema = z.object({
  email: z.string().email("请输入有效的邮箱地址"),
  name: z.string().trim().min(1, "请输入昵称").max(40, "昵称最长40字"),
  password: z.string().min(6, "密码至少需要6位").max(100),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "参数校验失败" },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase().trim();
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: "该邮箱已被注册" }, { status: 409 });
    }

    const passwordHash = await hashPassword(parsed.data.password);
    const totalUsers = await prisma.user.count();
    const superAdminEmail = (process.env.SUPER_ADMIN_EMAIL || "").toLowerCase().trim();
    const systemRole =
      totalUsers === 0 || (superAdminEmail && email === superAdminEmail)
        ? "SUPER_ADMIN"
        : "USER";

    const user = await prisma.user.create({
      data: {
        email,
        name: parsed.data.name,
        passwordHash,
        avatarColor: pickAvatarColor(email),
        systemRole,
      },
      select: {
        id: true,
        email: true,
        name: true,
        avatarColor: true,
        systemRole: true,
      },
    });

    const token = await setSessionCookie(user.id);
    return NextResponse.json({ user, token }, { status: 201 });
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json({ error: "注册失败，请稍后重试" }, { status: 500 });
  }
}
