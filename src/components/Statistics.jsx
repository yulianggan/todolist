import { motion } from "framer-motion";
import "./Statistics.css";

export default function Statistics({ tasks, tags }) {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const dailyTasks = tasks.filter((t) => t.isDaily).length;
  const todayTasks = tasks.filter((t) => {
    const today = new Date().toISOString().split("T")[0];
    return t.dueDate === today || t.isDaily;
  }).length;

  const progress = total > 0 ? Math.round((completed / total) * 100) : 0;

  const tagStats = tags
    .map((tag) => ({
      ...tag,
      count: tasks.filter((t) => t.tags?.includes(tag.id)).length,
    }))
    .filter((t) => t.count > 0);

  return (
    <motion.div
      className="statistics glass-card"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
    >
      <div className="stats-progress">
        <div className="stats-progress-info">
          <span className="stats-label">📊 今日进度</span>
          <span className="stats-value">{progress}%</span>
        </div>
        <div className="stats-progress-bar">
          <motion.div
            className="stats-progress-fill"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          />
        </div>
      </div>

      <div className="stats-items">
        <div className="stats-item">
          <span className="stats-item-icon">✅</span>
          <span className="stats-item-label">完成</span>
          <span className="stats-item-value">
            {completed}/{total}
          </span>
        </div>
        <div className="stats-item">
          <span className="stats-item-icon">🔄</span>
          <span className="stats-item-label">每日任务</span>
          <span className="stats-item-value">{dailyTasks}</span>
        </div>
        <div className="stats-item">
          <span className="stats-item-icon">📅</span>
          <span className="stats-item-label">今日待办</span>
          <span className="stats-item-value">{todayTasks}</span>
        </div>
      </div>

      {tagStats.length > 0 && (
        <div className="stats-tags">
          {tagStats.map((tag) => (
            <span
              key={tag.id}
              className="stats-tag"
              style={{ "--tag-color": tag.color }}
            >
              {tag.icon} {tag.name}: {tag.count}
            </span>
          ))}
        </div>
      )}
    </motion.div>
  );
}
