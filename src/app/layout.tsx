import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "小染分镜 · AI Agent 视频拆解与多人协作分镜库",
  description:
    "对标闪电分镜的高效分镜管理工具，支持外部 Agent（Muse 等模型）自动推送视频拆解、二创脚本与参考分镜，支持团队多人在线协作。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen bg-[#F8F9FA] text-zinc-900 antialiased">
        {children}
      </body>
    </html>
  );
}
