# ✨ Todo List - 精美待办事项应用

一个功能丰富、界面精美的待办事项管理应用，基于 React 19 构建。

## 🎯 核心功能

- **优先级四象限** - 艾森豪威尔矩阵（紧急/重要）任务分类
- **每日重复任务** - 次日自动重置为未完成状态
- **截止日期提醒** - 支持设置日期和时间
- **标签分类系统** - 5个预设标签 + 自定义标签
- **深色/浅色主题** - 一键切换，自动记忆
- **拖拽排序** - 直观的任务排序体验
- **数据持久化** - LocalStorage 自动保存

## 🛠️ 技术栈

- **框架**: React 19 + Vite
- **样式**: Vanilla CSS (玻璃拟态设计)
- **拖拽**: @dnd-kit
- **动画**: Framer Motion
- **日期**: date-fns

## 🚀 快速开始

### 开发模式

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

访问 http://localhost:5173

### Docker 部署

```bash
# 使用 Docker Compose
docker-compose up -d

# 或手动构建
docker build -t todolist-app .
docker run -d -p 8080:80 --name todolist todolist-app
```

访问 http://localhost:8080

## 📁 项目结构

```
src/
├── components/       # UI 组件
│   ├── Header        # 页面标题
│   ├── TaskInput     # 任务输入表单
│   ├── TaskItem      # 单个任务卡片
│   ├── TaskList      # 任务列表容器
│   ├── FilterBar     # 筛选栏
│   ├── Statistics    # 统计信息
│   ├── TagManager    # 标签管理
│   └── ThemeToggle   # 主题切换
├── context/          # React Context
├── hooks/            # 自定义 Hooks
└── utils/            # 工具函数
```

## 📄 License

MIT
