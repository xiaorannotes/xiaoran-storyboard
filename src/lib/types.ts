export interface UserDTO {
  id: string;
  email: string;
  name: string;
  avatarColor: string;
  systemRole?: "SUPER_ADMIN" | "USER";
}

export interface ProjectMemberDTO {
  id: string;
  role: "OWNER" | "EDITOR" | "VIEWER";
  user: UserDTO;
  createdAt: string;
}

export interface ShotDTO {
  id: string;
  projectId: string;
  orderIndex: number;
  shotNumber: string;
  imageUrl: string;
  imageType: string;
  shotSize: string;
  cameraMove: string;
  durationSec: number;
  visualContent: string;
  audioContent: string;
  notes: string;
  sourceTimecode: string;
  sourceAnalysis: string;
  recreationNote: string;
  musePrompt: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProjectSummaryDTO {
  id: string;
  title: string;
  description: string;
  aspectRatio: string;
  targetModel: string;
  sourceType: "MANUAL" | "AGENT";
  sourceVideoUrl: string;
  sourceVideoTitle: string;
  coverImageUrl: string;
  ownerId: string;
  role: "OWNER" | "EDITOR" | "VIEWER";
  shotCount: number;
  totalDurationSec: number;
  members: ProjectMemberDTO[];
  createdAt: string;
  updatedAt: string;
}

export interface ProjectDetailDTO extends ProjectSummaryDTO {
  analysisSummary: string;
  recreationScript: string;
  shots: ShotDTO[];
}

export interface ApiKeyDTO {
  id: string;
  name: string;
  keyPrefix: string;
  lastUsedAt: string | null;
  revokedAt: string | null;
  createdAt: string;
}

export const SHOT_SIZE_OPTIONS = [
  "大特写",
  "特写",
  "近景",
  "中近景",
  "中景",
  "全景",
  "远景",
  "航拍",
];

export const CAMERA_MOVE_OPTIONS = [
  "固定",
  "推进",
  "拉远",
  "左摇",
  "右摇",
  "平移",
  "跟随",
  "环绕",
  "升降",
  "手持晃动",
  "希区柯克变焦",
];

export const ASPECT_RATIO_OPTIONS = [
  { value: "9:16", label: "9:16 竖屏短视频" },
  { value: "16:9", label: "16:9 横屏标准" },
  { value: "2.35:1", label: "2.35:1 电影宽银幕" },
  { value: "1:1", label: "1:1 方形" },
];

export const IMAGE_TYPE_LABELS: Record<string, string> = {
  FRAME: "原片抽帧",
  CHARACTER: "角色参考",
  STYLE: "风格参考",
  GENERATED: "AI生成图",
};

export const MUSE_SYSTEM_PROMPT_TEMPLATE = `你是一位资深短视频导演兼 AI 视频（Muse 模型）分镜分析师。
当用户发给你一条参考视频后，请按以下步骤完成拆解与二创，并调用「小染分镜」接口写入分镜本：

1. **原片视听拆解（analysisSummary）**：
   - 总结黄金前 3 秒钩子（Hook）、情绪节奏曲线、核心视觉风格、主体/角色一致性要求、BGM 情绪。
2. **二创总脚本（recreationScript）**：
   - 保留原片爆款结构与节奏，结合用户的二创主题输出完整口播/剧情脚本与风格设定。
3. **逐镜参考分镜（shots）**：
   - 每个镜头包含：
     - shotNumber: 镜号（如 "1", "2"）
     - sourceTimecode: 原片时间轴（如 "00:00-00:02.5"）
     - shotSize: 景别（特写/近景/中景/全景/远景）
     - cameraMove: 运镜（固定/推进/拉远/平移/跟随/环绕）
     - durationSec: 时长（秒，数字）
     - imageUrl / imageBase64: 该镜头关键帧截图（URL 或 Base64 DataURL）
     - imageType: "FRAME" | "CHARACTER" | "STYLE" | "GENERATED"
     - sourceAnalysis: 原片该镜头的视听语言与作用分析
     - recreationNote: 二创改编要点
     - visualContent: 二创后的具体画面描述
     - audioContent: 台词 / 旁白 / 音效 / BGM 提示
     - musePrompt: 面向 Muse Video / Muse Image 的英文或双语高质量生成提示词（包含主体、动作、运镜、光线、风格一致性约束）
     - notes: 拍摄或生成注意事项

请将以上结果通过 POST /api/agent/projects/import 或 MCP 工具 push_storyboard_package 推送至「小染分镜」。`;
