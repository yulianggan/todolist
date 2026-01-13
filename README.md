# ✨ Todo List - 精美待办事项应用

一个功能丰富、界面精美的待办事项管理应用，支持多设备实时同步。

## 🎯 核心功能

- **优先级四象限** - 艾森豪威尔矩阵（紧急/重要）任务分类
- **重复任务** - 支持每日/每周/每月自动重置
- **截止日期提醒** - 支持设置日期和时间，提前5分钟浏览器通知
- **标签分类系统** - 5个预设标签 + 自定义标签
- **深色/浅色主题** - 一键切换，自动记忆
- **拖拽排序** - 直观的任务排序体验
- **多设备同步** - Supabase 实时数据库（可选）

## 🛠️ 技术栈

- **框架**: React 19 + Vite
- **样式**: Vanilla CSS (玻璃拟态设计)
- **拖拽**: @dnd-kit
- **动画**: Framer Motion
- **日期**: date-fns
- **数据库**: Supabase（可选，不配置则使用 LocalStorage）

## 🚀 快速开始

### 开发模式

```bash
npm install
npm run dev
```

访问 http://localhost:5173

### 启用多设备同步（可选）

1. 创建 [Supabase](https://supabase.com) 项目

2. 在 SQL Editor 执行以下 SQL：

```sql
CREATE TABLE tasks (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  completed BOOLEAN DEFAULT FALSE,
  priority TEXT DEFAULT 'none',
  tags TEXT[] DEFAULT '{}',
  due_date TEXT,
  due_time TEXT,
  repeat_type TEXT DEFAULT 'none',
  repeat_day_of_week INTEGER,
  repeat_day_of_month INTEGER,
  is_urgent BOOLEAN DEFAULT FALSE,
  is_important BOOLEAN DEFAULT FALSE,
  "order" BIGINT DEFAULT 0,
  last_reset_date TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE tags (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  color TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE tags ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow anonymous access to tasks" ON tasks
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow anonymous access to tags" ON tags
  FOR ALL USING (true) WITH CHECK (true);

ALTER PUBLICATION supabase_realtime ADD TABLE tasks;
ALTER PUBLICATION supabase_realtime ADD TABLE tags;
```

3. 创建 `.env` 文件：
```bash
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

4. 重启开发服务器

### 数据库迁移（从旧版本升级）

如果你之前使用的是旧版本（`is_daily` 字段），请执行以下迁移 SQL：

```sql
ALTER TABLE tasks DROP COLUMN IF EXISTS is_daily;
ALTER TABLE tasks ADD COLUMN IF NOT EXISTS repeat_type TEXT DEFAULT 'none';
ALTER TABLE tasks ADD COLUMN IF NOT EXISTS repeat_day_of_week INTEGER;
ALTER TABLE tasks ADD COLUMN IF NOT EXISTS repeat_day_of_month INTEGER;
```

### Docker 部署

```bash
docker build -t todolist-app \
  --build-arg VITE_SUPABASE_URL=https://your-project.supabase.co \
  --build-arg VITE_SUPABASE_ANON_KEY=your-anon-key \
  .

docker run -d -p 8080:80 --name todolist todolist-app
```

或使用 Docker Compose：
```bash
docker-compose up -d
```

## 📁 项目结构

```
src/
├── components/       # UI 组件
├── context/          # React Context
├── hooks/            # 自定义 Hooks
├── lib/              # Supabase 客户端
└── utils/            # 工具函数
```

## 📄 License

MIT
