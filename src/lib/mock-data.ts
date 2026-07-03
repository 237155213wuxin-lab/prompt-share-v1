export type MockUser = {
  id: string;
  username: string;
  nickname: string;
};

export type MockPrompt = {
  id: string;
  theme: string;
  content: string;
  imagePath: string | null;
  authorId: string;
  createdAt: string;
  updatedAt: string;
};

export type MockFavorite = {
  userId: string;
  promptId: string;
};

export const currentUserId = "u-001";

export const mockUsers: MockUser[] = [
  { id: "u-001", username: "lin", nickname: "林澈" },
  { id: "u-002", username: "mira", nickname: "Mira" },
  { id: "u-003", username: "kai", nickname: "Kai" },
  { id: "u-004", username: "nova", nickname: "Nova" },
];

export const mockPrompts: MockPrompt[] = [
  {
    id: "p-001",
    theme: "品牌视觉灵感提炼器",
    content:
      "你是一位品牌策略与视觉创意顾问。请基于我提供的产品、目标用户和情绪关键词，输出 5 组可执行的视觉方向。每组包含核心概念、色彩气质、构图建议、材质关键词、适合的图片提示词，以及不适合采用的视觉误区。",
    imagePath: "/covers/design-gradient-fox.svg",
    authorId: "u-001",
    createdAt: "2026-07-03T08:30:00.000Z",
    updatedAt: "2026-07-03T08:30:00.000Z",
  },
  {
    id: "p-002",
    theme: "复杂需求拆解助手",
    content:
      "请扮演资深产品经理，把下面这段需求拆成目标、角色、核心流程、数据对象、权限边界、异常情况和验收标准。输出时先列出你发现的歧义，再给出默认假设，最后提供可以直接进入开发排期的任务清单。",
    imagePath: "/covers/design-night-blossom.svg",
    authorId: "u-002",
    createdAt: "2026-07-02T13:20:00.000Z",
    updatedAt: "2026-07-02T13:20:00.000Z",
  },
  {
    id: "p-003",
    theme: "会议纪要行动项压缩器",
    content:
      "你是团队运营助理。请把会议记录整理成简洁纪要，按背景、决策、行动项、负责人、截止时间和风险提醒组织。行动项必须用动词开头，无法确定负责人或时间时要明确标注待确认。",
    imagePath: "/covers/design-moon-dragon.svg",
    authorId: "u-003",
    createdAt: "2026-07-01T16:10:00.000Z",
    updatedAt: "2026-07-01T16:10:00.000Z",
  },
  {
    id: "p-004",
    theme: "代码审查风险雷达",
    content:
      "请以严格代码审查者的视角阅读下面的 diff。优先指出可能导致线上故障、权限绕过、数据丢失、性能退化或测试缺口的问题。每条问题包含严重程度、触发条件、影响范围和建议修复方式。",
    imagePath: null,
    authorId: "u-004",
    createdAt: "2026-06-30T09:45:00.000Z",
    updatedAt: "2026-06-30T09:45:00.000Z",
  },
  {
    id: "p-005",
    theme: "小红书标题实验室",
    content:
      "基于下面的内容主题，生成 20 个不同角度的小红书标题。要求覆盖痛点型、反差型、清单型、故事型和专业型。每个标题不超过 24 个字，不使用夸张承诺，最后给出你最推荐的 3 个并说明原因。",
    imagePath: "/covers/design-red-horse.svg",
    authorId: "u-001",
    createdAt: "2026-06-28T11:00:00.000Z",
    updatedAt: "2026-06-28T11:00:00.000Z",
  },
  {
    id: "p-006",
    theme: "AI 绘图场景镜头设计",
    content:
      "你是一位电影概念设计师。请把我给出的场景描述转化为 AI 绘图提示词，包含镜头焦段、主体姿态、空间层次、光线来源、材质细节、色彩关系和负面提示词。输出中英文双版本。",
    imagePath: "/covers/design-blue-architecture.svg",
    authorId: "u-002",
    createdAt: "2026-06-26T20:40:00.000Z",
    updatedAt: "2026-06-26T20:40:00.000Z",
  },
  {
    id: "p-007",
    theme: "周报亮点提炼助手",
    content:
      "请把我提供的一周工作记录整理成适合团队同步的周报。输出包括本周完成、关键进展、阻塞风险、下周计划和需要协作的事项。语气保持简洁专业，不夸大成果。",
    imagePath: "/covers/neon-archive.svg",
    authorId: "u-003",
    createdAt: "2026-06-25T10:15:00.000Z",
    updatedAt: "2026-06-25T10:15:00.000Z",
  },
  {
    id: "p-008",
    theme: "用户访谈问题生成器",
    content:
      "你是一位用户研究员。请基于产品目标和目标人群，设计一组半结构化访谈问题，覆盖使用场景、动机、阻力、替代方案、购买决策和满意度评价。避免诱导式提问。",
    imagePath: "/covers/command-lab.svg",
    authorId: "u-002",
    createdAt: "2026-06-24T14:35:00.000Z",
    updatedAt: "2026-06-24T14:35:00.000Z",
  },
  {
    id: "p-009",
    theme: "落地页文案审稿器",
    content:
      "请以资深增长文案的视角审稿下面的落地页文案。重点检查价值主张是否清晰、证据是否足够、CTA 是否具体、是否存在空泛承诺，并给出可直接替换的改写版本。",
    imagePath: null,
    authorId: "u-004",
    createdAt: "2026-06-23T09:25:00.000Z",
    updatedAt: "2026-06-23T09:25:00.000Z",
  },
  {
    id: "p-010",
    theme: "竞品差异化分析框架",
    content:
      "请基于我提供的竞品名称、产品截图和公开资料，整理差异化分析。输出维度包括目标用户、核心场景、功能边界、定价策略、视觉气质、增长路径和我们可以避开的误区。",
    imagePath: "/covers/design-gradient-fox.svg",
    authorId: "u-001",
    createdAt: "2026-06-22T18:05:00.000Z",
    updatedAt: "2026-06-22T18:05:00.000Z",
  },
  {
    id: "p-011",
    theme: "接口文档补全助手",
    content:
      "请根据下面的代码和接口描述，补全 API 文档。包含用途、请求方法、路径参数、请求体、响应示例、错误码、权限要求和调用注意事项。输出要适合直接贴进项目文档。",
    imagePath: "/covers/design-night-blossom.svg",
    authorId: "u-003",
    createdAt: "2026-06-21T12:50:00.000Z",
    updatedAt: "2026-06-21T12:50:00.000Z",
  },
  {
    id: "p-012",
    theme: "客服回复语气统一器",
    content:
      "请把下面的客服回复改写为统一语气：清楚、克制、友好、有边界。保留事实信息，不承诺无法保证的结果。输出 3 个版本：简短版、标准版和安抚版。",
    imagePath: "/covers/design-moon-dragon.svg",
    authorId: "u-004",
    createdAt: "2026-06-20T08:40:00.000Z",
    updatedAt: "2026-06-20T08:40:00.000Z",
  },
  {
    id: "p-013",
    theme: "功能验收清单生成器",
    content:
      "请基于需求描述生成验收清单。按正常路径、边界条件、异常情况、权限限制、数据一致性、移动端表现和可观测性分类。每条验收项都要可测试、可判断。",
    imagePath: "/covers/design-lavender-field.svg",
    authorId: "u-001",
    createdAt: "2026-06-19T16:30:00.000Z",
    updatedAt: "2026-06-19T16:30:00.000Z",
  },
  {
    id: "p-014",
    theme: "设计反馈整理器",
    content:
      "请把多人的设计反馈整理为可执行修改建议。先归类重复意见，再区分主观偏好和可验证问题，最后输出优先级、修改建议、影响页面和验收方式。",
    imagePath: "/covers/design-red-horse.svg",
    authorId: "u-002",
    createdAt: "2026-06-18T22:10:00.000Z",
    updatedAt: "2026-06-18T22:10:00.000Z",
  },
];

export const mockFavorites: MockFavorite[] = [
  { userId: "u-001", promptId: "p-001" },
  { userId: "u-001", promptId: "p-003" },
  { userId: "u-001", promptId: "p-004" },
  { userId: "u-001", promptId: "p-006" },
  { userId: "u-002", promptId: "p-001" },
  { userId: "u-002", promptId: "p-004" },
  { userId: "u-003", promptId: "p-001" },
  { userId: "u-003", promptId: "p-006" },
  { userId: "u-004", promptId: "p-003" },
];

export function getUserById(id: string) {
  return mockUsers.find((user) => user.id === id);
}

export function formatDate(value: string) {
  return new Intl.DateTimeFormat("zh-CN", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}


