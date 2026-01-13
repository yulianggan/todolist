import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { v4 as uuidv4 } from "uuid";
import { getTodayDateString, getRepeatDayInfo } from "../utils/dateUtils";
import "./TaskInput.css";

const DEFAULT_TAGS = [
  { id: "work", name: "工作", icon: "💼", color: "var(--tag-work)" },
  { id: "life", name: "生活", icon: "🏠", color: "var(--tag-life)" },
  { id: "study", name: "学习", icon: "📚", color: "var(--tag-study)" },
  { id: "health", name: "健康", icon: "💪", color: "var(--tag-health)" },
  { id: "finance", name: "财务", icon: "💰", color: "var(--tag-finance)" },
];

const REPEAT_OPTIONS = [
  { value: "none", label: "不重复", icon: "➖" },
  { value: "daily", label: "每日", icon: "🔄" },
  { value: "weekly", label: "每周", icon: "📅" },
  { value: "monthly", label: "每月", icon: "🗓️" },
];

export default function TaskInput({
  onAddTask,
  tags = DEFAULT_TAGS,
  onManageTags,
}) {
  const [title, setTitle] = useState("");
  const [isExpanded, setIsExpanded] = useState(false);
  const [repeatType, setRepeatType] = useState("none");
  const [isUrgent, setIsUrgent] = useState(false);
  const [isImportant, setIsImportant] = useState(false);
  const [dueDate, setDueDate] = useState("");
  const [dueTime, setDueTime] = useState("");
  const [selectedTags, setSelectedTags] = useState([]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    const { repeatDayOfWeek, repeatDayOfMonth } = getRepeatDayInfo(
      dueDate,
      repeatType,
    );

    const newTask = {
      id: uuidv4(),
      title: title.trim(),
      repeatType,
      repeatDayOfWeek,
      repeatDayOfMonth,
      isUrgent,
      isImportant,
      completed: false,
      dueDate: dueDate || null,
      dueTime: dueTime || null,
      tags: selectedTags,
      createdAt: getTodayDateString(),
      order: Date.now(),
    };

    onAddTask(newTask);
    resetForm();
  };

  const resetForm = () => {
    setTitle("");
    setRepeatType("none");
    setIsUrgent(false);
    setIsImportant(false);
    setDueDate("");
    setDueTime("");
    setSelectedTags([]);
    setIsExpanded(false);
  };

  const toggleTag = (tagId) => {
    setSelectedTags((prev) =>
      prev.includes(tagId)
        ? prev.filter((id) => id !== tagId)
        : [...prev, tagId],
    );
  };

  return (
    <motion.form
      className="task-input glass-card"
      onSubmit={handleSubmit}
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="task-input-main">
        <span className="task-input-icon">✨</span>
        <input
          type="text"
          className="task-input-field"
          placeholder="添加新任务..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onFocus={() => setIsExpanded(true)}
        />
        <motion.button
          type="submit"
          className="btn btn-primary task-input-submit"
          whileTap={{ scale: 0.95 }}
          disabled={!title.trim()}
        >
          添加
        </motion.button>
      </div>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            className="task-input-options"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div className="task-input-row">
              <div className="task-input-group">
                <label className="task-input-label">
                  <span className="label-icon">📅</span>
                  截止日期
                </label>
                <input
                  type="date"
                  className="input task-input-date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                />
              </div>
              <div className="task-input-group">
                <label className="task-input-label">
                  <span className="label-icon">⏰</span>
                  时间
                </label>
                <input
                  type="time"
                  className="input task-input-time"
                  value={dueTime}
                  onChange={(e) => setDueTime(e.target.value)}
                />
              </div>
            </div>

            <div className="task-input-toggles">
              <div className="repeat-select-group">
                <span className="repeat-label">🔄 重复:</span>
                <select
                  className="repeat-select"
                  value={repeatType}
                  onChange={(e) => setRepeatType(e.target.value)}
                >
                  {REPEAT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.icon} {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <label className="toggle-chip" data-active={isUrgent}>
                <input
                  type="checkbox"
                  checked={isUrgent}
                  onChange={(e) => setIsUrgent(e.target.checked)}
                />
                <span className="toggle-icon">⚡</span>
                <span>紧急</span>
              </label>
              <label className="toggle-chip" data-active={isImportant}>
                <input
                  type="checkbox"
                  checked={isImportant}
                  onChange={(e) => setIsImportant(e.target.checked)}
                />
                <span className="toggle-icon">⭐</span>
                <span>重要</span>
              </label>
            </div>

            <div className="task-input-tags">
              <span className="tags-label">🏷️ 标签:</span>
              <div className="tags-list">
                {tags.map((tag) => (
                  <button
                    key={tag.id}
                    type="button"
                    className={`tag-chip ${selectedTags.includes(tag.id) ? "active" : ""}`}
                    onClick={() => toggleTag(tag.id)}
                    style={{ "--tag-color": tag.color }}
                  >
                    <span>{tag.icon}</span>
                    <span>{tag.name}</span>
                  </button>
                ))}
                {onManageTags && (
                  <button
                    type="button"
                    className="tag-chip tag-add"
                    onClick={onManageTags}
                  >
                    <span>+</span>
                    <span>管理</span>
                  </button>
                )}
              </div>
            </div>

            <button
              type="button"
              className="task-input-collapse"
              onClick={() => setIsExpanded(false)}
            >
              收起选项
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.form>
  );
}

export { DEFAULT_TAGS };
