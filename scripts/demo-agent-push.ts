/**
 * 模拟外部 Agent（如 Muse 拆片二创工作流）向「小染分镜」一键推送分镜包的演示脚本
 * 用法：
 *   $env:XIAORAN_API_KEY="xr_sk_xxx"; npm run demo:push
 */

const API_URL = (process.env.XIAORAN_API_URL || "http://localhost:3000").replace(/\/$/, "");
const API_KEY = process.env.XIAORAN_API_KEY || "";

function makeSvgBase64(title: string, subtitle: string, bg1: string, bg2: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="540" height="960" viewBox="0 0 540 960">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bg1}"/>
        <stop offset="100%" stop-color="${bg2}"/>
      </linearGradient>
    </defs>
    <rect width="540" height="960" fill="url(#g)"/>
    <rect x="40" y="64" width="160" height="44" rx="22" fill="rgba(0,0,0,0.45)"/>
    <text x="120" y="93" text-anchor="middle" fill="#FACC15" font-size="20" font-family="sans-serif" font-weight="bold">MUSE REF</text>
    <circle cx="270" cy="420" r="110" fill="rgba(255,255,255,0.14)" stroke="rgba(255,255,255,0.35)" stroke-width="3"/>
    <text x="270" y="432" text-anchor="middle" fill="#FFFFFF" font-size="38" font-family="sans-serif" font-weight="bold">${title}</text>
    <text x="270" y="590" text-anchor="middle" fill="rgba(255,255,255,0.88)" font-size="24" font-family="sans-serif">${subtitle}</text>
  </svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg, "utf-8").toString("base64")}`;
}

async function main() {
  if (!API_KEY) {
    console.error("请先设置环境变量 XIAORAN_API_KEY，例如：$env:XIAORAN_API_KEY='xr_sk_...'");
    process.exit(1);
  }

  const payload = {
    title: "国潮青瓷手冲咖啡 15s 爆款二创",
    description: "由外部 Agent 基于原片节奏拆解，适配 Muse Video 2 竖屏生成的二创分镜包",
    aspectRatio: "9:16",
    targetModel: "muse",
    sourceVideoTitle: "某音 50w 赞意式咖啡机极简测评原片",
    sourceVideoUrl: "https://example.com/viral-coffee-ref",
    analysisSummary: `### 原片爆款拆解（Agent 自动生成）
- **黄金前 3 秒钩子**：微距特写 + 高饱和液体动态 + 强白噪音（萃取滋滋声），完播留存拉升 35%。
- **节奏曲线**：总长 12 秒，共 4 镜，平均每镜 2.5~3.5 秒，遵循「感官刺激 → 人物反差 → 产品细节 → 氛围定格」四段式。
- **Muse 复刻要点**：第 1 镜与第 3 镜强依赖同一套青瓷杯与晨光色温（3800K），需锁定首帧参考图保证材质一致性。`,
    recreationScript: `### 二创总脚本（Muse 适配版）
- **核心主题**：把原片“硬核工业风咖啡机”二创为“东方极简青瓷手冲美学”。
- **口播文案**：
  1. （0-2.5s）“别再喝千篇一律的速溶了——”
  2. （2.5-5.5s）“只需三分钟，把清晨的阳光倒进青瓷杯里。”
  3. （5.5-9.0s）“92 度恒温细水流，激发出柑橘与茉莉的清香。”
  4. （9.0-12.0s）“这一杯，留给慢慢醒来的自己。”`,
    shots: [
      {
        shotNumber: "1",
        sourceTimecode: "00:00 - 00:02.5",
        shotSize: "大特写",
        cameraMove: "推进",
        durationSec: 2.5,
        imageType: "FRAME",
        imageBase64: makeSvgBase64("镜头 01", "金棕咖啡液流入青瓷杯", "#1C1917", "#92400E"),
        sourceAnalysis: "原片开场以微距油脂特写瞬间抓住眼球，画面信息单一但质感极强。",
        recreationNote: "保留微距液体流动结构，将玻璃杯替换为宋代天青釉瓷杯。",
        visualContent: "琥珀色咖啡液从手冲壶细嘴缓缓注入天青色瓷杯，水汽在晨光逆光中升腾，镜头极慢推进。",
        audioContent: "音效：清脆水流声 + 轻微爵士鼓点起拍；口播：“别再喝千篇一律的速溶了——”",
        musePrompt: "Extreme macro close-up, amber pour-over coffee streaming into a Song Dynasty celadon ceramic cup, delicate steam rising in warm 3800K morning backlight, ultra slow push-in camera, shallow depth of field, 9:16 vertical, photorealistic cinema look, Muse Video 2",
        notes: "首帧务必锁定青瓷杯釉面质感，避免金属反光漂移。",
      },
      {
        shotNumber: "2",
        sourceTimecode: "00:02.5 - 00:05.5",
        shotSize: "中近景",
        cameraMove: "平移",
        durationSec: 3.0,
        imageType: "CHARACTER",
        imageBase64: makeSvgBase64("镜头 02", "窗边木桌手冲人物侧影", "#0F172A", "#334155"),
        sourceAnalysis: "第 2 镜切人物侧影建立生活场景代入感，缓解微距压迫。",
        recreationNote: "人物身着米白亚麻衬衫，窗外百叶窗光影打在原木桌面上。",
        visualContent: "年轻创作者站在原木吧台前，左手托杯、右手稳健画圈注水，百叶窗斜射光影勾勒侧脸轮廓。",
        audioContent: "BGM 轻柔钢琴切入；口播：“只需三分钟，把清晨的阳光倒进青瓷杯里。”",
        musePrompt: "Medium close-up side profile, young East Asian creator in cream linen shirt pouring coffee over wooden counter, Venetian blind morning sunbeams, smooth horizontal dolly slide, calm aesthetic, consistent celadon cup, 9:16 vertical, Muse Video 2",
        notes: "保持人物服装与光线方向与第 1 镜一致。",
      },
      {
        shotNumber: "3",
        sourceTimecode: "00:05.5 - 00:09.0",
        shotSize: "特写",
        cameraMove: "环绕",
        durationSec: 3.5,
        imageType: "STYLE",
        imageBase64: makeSvgBase64("镜头 03", "滤杯咖啡粉层闷蒸膨胀", "#27272A", "#78350F"),
        sourceAnalysis: "原片中段用高速质感镜头强化产品专业度与治愈感。",
        recreationNote: "突出咖啡粉汉堡状闷蒸气泡，增加轻微慢动作丝滑感。",
        visualContent: "俯拍微斜角度，细水流匀速绕圈，深焙咖啡粉层鼓起绵密金棕色气泡，热气袅袅。",
        audioContent: "音效：放大咖啡闷蒸嘶嘶声；口播：“92 度恒温细水流，激发出柑橘与茉莉的清香。”",
        musePrompt: "Top-angle close-up, gooseneck kettle pouring steady thin water stream onto blooming coffee grounds, rich golden crema bubbles expanding, slow orbital camera movement, 60fps smooth slow motion, warm cinematic lighting, 9:16 vertical, Muse Video 2",
        notes: "生成时可适当降低运镜幅度防止水流畸变。",
      },
      {
        shotNumber: "4",
        sourceTimecode: "00:09.0 - 00:12.0",
        shotSize: "中景",
        cameraMove: "拉远",
        durationSec: 3.0,
        imageType: "GENERATED",
        imageBase64: makeSvgBase64("镜头 04", "端杯微笑 + 留白结尾", "#1E293B", "#B45309"),
        sourceAnalysis: "结尾拉远给足画面留白，方便叠放品牌字幕与引导关注。",
        recreationNote: "定格在原木桌青瓷杯与一枝绿植，右上角留白放标题文字。",
        visualContent: "镜头缓缓拉远，人物轻抿一口青瓷杯咖啡露出松弛微笑，桌上晨光斑驳，画面上方留出干净构图空间。",
        audioContent: "BGM 渐强收尾；口播：“这一杯，留给慢慢醒来的自己。”",
        musePrompt: "Medium shot slowly pulling back, peaceful person sipping coffee from celadon ceramic cup at sunlit minimalist wooden table with green plant, soft bokeh background, clean negative space at top for typography, warm film grain, 9:16 vertical, Muse Video 2",
        notes: "结尾留出 0.8s 静态余韵用于后期淡出。",
      },
    ],
  };

  const res = await fetch(`${API_URL}/api/agent/projects/import`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${API_KEY}`,
    },
    body: JSON.stringify(payload),
  });

  const data = await res.json();
  if (!res.ok) {
    console.error("推送失败:", res.status, data);
    process.exit(1);
  }

  console.log("推送成功！项目信息：");
  console.log(JSON.stringify({ projectId: data.projectId, projectUrl: data.projectUrl, shotCount: data.shotCount }, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
