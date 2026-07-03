# 技术规范

## 技术栈

- Next.js
- TypeScript
- SQLite
- Prisma
- 本地文件上传目录：`public/uploads/`

## 认证方案

- 用户使用账号和密码登录。
- 密码必须保存为哈希值，不能明文存储。
- 登录成功后签发 JWT。
- JWT 保存在 HttpOnly Cookie 中。
- 服务端通过 Cookie 校验当前用户。
- 未登录访问核心页面时，直接跳转登录页。

## 数据模型

### User

字段：

- `id`
- `username`
- `passwordHash`
- `nickname`
- `createdAt`
- `updatedAt`

约束：

- `username` 唯一。
- 没有 `role` 字段。
- 没有 `displayId` 字段。

### Prompt

字段：

- `id`
- `theme`
- `content`
- `imagePath`
- `authorId`
- `createdAt`
- `updatedAt`

约束：

- `theme` 必填。
- `content` 必填。
- `imagePath` 可为空。
- `authorId` 关联 `User.id`。
- 用户只能编辑或删除自己的提示词。

### Favorite

字段：

- `id`
- `userId`
- `promptId`
- `createdAt`

约束：

- `userId` 关联 `User.id`。
- `promptId` 关联 `Prompt.id`。
- 同一 `userId` 和 `promptId` 只能出现一次。

## API 草案

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/me`

### Prompts

- `GET /api/prompts`
- `POST /api/prompts`
- `GET /api/prompts/:id`
- `PATCH /api/prompts/:id`
- `DELETE /api/prompts/:id`

筛选参数：

- `q`：搜索主题和正文。
- `authorId`：按用户筛选。
- `sort`：`latest` 或 `favoriteCount`。

### Favorites

- `POST /api/prompts/:id/favorite`
- `DELETE /api/prompts/:id/favorite`

### Upload

- `POST /api/upload`

## 图片处理

- 前端在上传前压缩图片。
- 输出格式为 WebP。
- 最长边不超过 1000px。
- 质量为 0.7。
- 后端保存到 `public/uploads/`。
- 数据库存储可访问路径。

## 安全要求

- 不存储明文密码。
- Cookie 设置 HttpOnly。
- 写操作必须校验当前用户。
- 编辑和删除提示词时必须校验作者身份。
- 上传文件必须限制为图片。
- 上传路径不能使用用户输入的原始文件名作为最终文件名。

