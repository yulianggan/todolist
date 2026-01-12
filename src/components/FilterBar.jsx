import { motion } from "framer-motion";
import { PRIORITY_LEVELS } from "../utils/priorityUtils";
import "./FilterBar.css";

const FILTER_OPTIONS = [
  { id: "all", label: "全部", icon: "📋" },
  { id: "today", label: "今日", icon: "📅" },
  { id: "active", label: "待办", icon: "⏳" },
  { id: "completed", label: "已完成", icon: "✅" },
];

const PRIORITY_FILTERS = Object.values(PRIORITY_LEVELS).map((p) => ({
  id: p.id,
  label: p.id,
  icon: p.icon,
}));

export default function FilterBar({
  filter,
  onFilterChange,
  tags = [],
  tagFilter = [],
  onTagFilterChange,
}) {
  return (
    <div className="filter-bar glass-card">
      <div className="filter-section">
        <span className="filter-label">状态:</span>
        <div className="filter-chips">
          {FILTER_OPTIONS.map((option) => (
            <motion.button
              key={option.id}
              className={`filter-chip ${filter === option.id ? "active" : ""}`}
              onClick={() => onFilterChange(option.id)}
              whileTap={{ scale: 0.95 }}
            >
              <span className="filter-icon">{option.icon}</span>
              <span>{option.label}</span>
            </motion.button>
          ))}
        </div>
      </div>

      <div className="filter-section">
        <span className="filter-label">优先级:</span>
        <div className="filter-chips">
          {PRIORITY_FILTERS.map((option) => (
            <motion.button
              key={option.id}
              className={`filter-chip priority ${filter === option.id ? "active" : ""}`}
              onClick={() =>
                onFilterChange(filter === option.id ? "all" : option.id)
              }
              whileTap={{ scale: 0.95 }}
            >
              <span className="filter-icon">{option.icon}</span>
              <span>{option.label}</span>
            </motion.button>
          ))}
        </div>
      </div>

      {tags.length > 0 && (
        <div className="filter-section">
          <span className="filter-label">标签:</span>
          <div className="filter-chips">
            {tags.map((tag) => (
              <motion.button
                key={tag.id}
                className={`filter-chip tag ${tagFilter.includes(tag.id) ? "active" : ""}`}
                onClick={() => {
                  if (tagFilter.includes(tag.id)) {
                    onTagFilterChange(tagFilter.filter((t) => t !== tag.id));
                  } else {
                    onTagFilterChange([...tagFilter, tag.id]);
                  }
                }}
                whileTap={{ scale: 0.95 }}
                style={{ "--tag-color": tag.color }}
              >
                <span className="filter-icon">{tag.icon}</span>
                <span>{tag.name}</span>
              </motion.button>
            ))}
            {tagFilter.length > 0 && (
              <button
                className="filter-clear"
                onClick={() => onTagFilterChange([])}
              >
                清除
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
