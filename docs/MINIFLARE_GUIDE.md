# 使用 Miniflare 运行项目指南

## 什么是 Miniflare？

Miniflare 是 Cloudflare Workers 的本地开发环境模拟器，它可以在本地完全模拟 Cloudflare Workers 的运行环境，包括：

- D1 数据库
- KV 存储
- R2 对象存储
- Workers 运行时 API
- 环境变量和绑定

## 为什么使用 Miniflare？

✅ **完全兼容**: 100% 兼容 Cloudflare Workers 环境  
✅ **本地开发**: 无需网络连接，开发速度更快  
✅ **真实环境**: 与生产环境完全一致的行为  
✅ **调试友好**: 支持断点调试和日志输出  
✅ **数据持久化**: 本地数据库文件持久化存储  

## 当前项目配置

### 项目结构
```
├── wrangler.jsonc          # Cloudflare Workers 配置
├── workers/app.ts          # Workers 入口文件
├── db/
│   ├── schema.sql         # 数据库结构
│   ├── data.sql          # 示例数据
│   └── users.sql         # 用户表数据
└── app/                  # React Router 应用
```

### D1 数据库配置
```json
{
  "d1_databases": [
    {
      "binding": "DB",
      "database_name": "northwind",
      "database_id": "390d21e1-9e62-4777-9122-4a3968183f6d"
    }
  ]
}
```

## 使用方法

### 1. 初始化本地数据库

```bash
# 创建数据库表结构
npm run local:init

# 加载示例数据
npm run local:load

# 创建用户表和数据
npm run local:users
```

这些命令会：
- 在 `.wrangler/state/v3/d1` 目录下创建本地 SQLite 数据库
- 执行 SQL 文件初始化数据库结构和数据

### 2. 启动开发服务器

```bash
# 启动 React Router 开发服务器（推荐）
npm run dev

# 或者使用 Wrangler 开发服务器
npx wrangler dev
```

### 3. 访问应用

- **应用地址**: http://localhost:5173 (React Router dev server)
- **Wrangler 地址**: http://localhost:8787 (如果使用 wrangler dev)

## Miniflare 特性

### 本地 D1 数据库

Miniflare 会在本地创建真实的 SQLite 数据库文件：

```bash
# 数据库文件位置
.wrangler/state/v3/d1/miniflare-D1DatabaseObject/390d21e1-9e62-4777-9122-4a3968183f6d.sqlite
```

你可以使用任何 SQLite 工具查看和编辑数据：

```bash
# 使用 sqlite3 命令行工具
sqlite3 .wrangler/state/v3/d1/miniflare-D1DatabaseObject/390d21e1-9e62-4777-9122-4a3968183f6d.sqlite

# 查看表
.tables

# 查询数据
SELECT * FROM Product LIMIT 5;
```

### 环境变量和绑定

Miniflare 会自动读取 `wrangler.jsonc` 中的配置：

```typescript
// 在代码中访问 D1 数据库
export async function loader({ context }: Route.LoaderArgs) {
  const db = context.cloudflare.env.DB; // D1 数据库实例
  
  const products = await db.prepare(
    "SELECT * FROM Product LIMIT 10"
  ).all();
  
  return { products };
}
```

### 调试支持

```bash
# 启用调试模式
npx wrangler dev --local --debug

# 查看详细日志
npx wrangler dev --local --log-level debug
```

## 开发工作流

### 1. 数据库操作

```bash
# 重置数据库
npm run local:init
npm run local:load
npm run local:users

# 执行自定义 SQL
npx wrangler d1 execute northwind --local --command "SELECT COUNT(*) FROM Product"

# 从文件执行 SQL
npx wrangler d1 execute northwind --local --file ./custom-query.sql
```

### 2. 实时开发

```bash
# 启动开发服务器（支持热重载）
npm run dev
```

修改代码后会自动重新加载，数据库连接保持不变。

### 3. 生产部署前测试

```bash
# 构建项目
npm run build

# 本地预览构建结果
npm run preview

# 部署到 Cloudflare
npm run deploy
```

## 高级配置

### 自定义 Miniflare 配置

创建 `miniflare.config.js`：

```javascript
export default {
  // 自定义端口
  port: 8787,
  
  // 启用调试
  debug: true,
  
  // 自定义数据库位置
  d1Databases: {
    DB: "path/to/custom/database.sqlite"
  },
  
  // 环境变量
  vars: {
    NODE_ENV: "development"
  }
};
```

### 数据库备份和恢复

```bash
# 备份本地数据库
cp .wrangler/state/v3/d1/miniflare-D1DatabaseObject/390d21e1-9e62-4777-9122-4a3968183f6d.sqlite backup.sqlite

# 恢复数据库
cp backup.sqlite .wrangler/state/v3/d1/miniflare-D1DatabaseObject/390d21e1-9e62-4777-9122-4a3968183f6d.sqlite
```

## 常见问题

### Q: 数据库文件在哪里？
A: `.wrangler/state/v3/d1/miniflare-D1DatabaseObject/` 目录下

### Q: 如何重置数据库？
A: 删除数据库文件或重新运行 `npm run local:init`

### Q: 为什么数据没有保存？
A: 确保使用了正确的数据库绑定名称 "DB"

### Q: 如何查看 SQL 执行日志？
A: 使用 `npx wrangler dev --local --log-level debug`

## 与自托管的区别

| 特性 | Miniflare | 自托管 |
|------|-----------|--------|
| 环境 | 模拟 Cloudflare Workers | 真实 Node.js |
| 数据库 | 本地 D1 (SQLite) | SQLite/PostgreSQL |
| API | Cloudflare Workers API | Node.js API |
| 部署 | 无需部署 | 需要服务器部署 |
| 调试 | Workers 调试工具 | Node.js 调试工具 |

## 推荐工作流

1. **开发阶段**: 使用 Miniflare (`npm run dev`)
2. **测试阶段**: 使用远程 D1 (`wrangler dev --remote`)
3. **生产部署**: 部署到 Cloudflare (`npm run deploy`)
4. **自托管**: 使用数据库中间件方案

Miniflare 提供了最接近生产环境的本地开发体验，是 Cloudflare Workers 项目的最佳开发工具！