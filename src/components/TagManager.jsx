import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { v4 as uuidv4 } from "uuid";
import "./TagManager.css";

const COLOR_OPTIONS = [
  { name: "蓝色", value: "#4A90A4" },
  { name: "绿色", value: "#81B29A" },
  { name: "紫色", value: "#9B72AA" },
  { name: "橙色", value: "#E07A5F" },
  { name: "黄色", value: "#F2CC8F" },
  { name: "红色", value: "#E76F51" },
  { name: "青色", value: "#48CAE4" },
  { name: "粉色", value: "#F4ACB7" },
];

const ICON_OPTIONS = [
  "💼",
  "🏠",
  "📚",
  "💪",
  "💰",
  "🎯",
  "🎨",
  "🎮",
  "✈️",
  "🛒",
  "💡",
  "🔧",
];

export default function TagManager({ tags, onTagsChange, onClose }) {
  const [newTagName, setNewTagName] = useState("");
  const [newTagIcon, setNewTagIcon] = useState("🏷️");
  const [newTagColor, setNewTagColor] = useState(COLOR_OPTIONS[0].value);
  const [editingId, setEditingId] = useState(null);

  const handleAddTag = () => {
    if (!newTagName.trim()) return;

    const newTag = {
      id: uuidv4(),
      name: newTagName.trim(),
      icon: newTagIcon,
      color: newTagColor,
    };

    onTagsChange([...tags, newTag]);
    setNewTagName("");
    setNewTagIcon("🏷️");
    setNewTagColor(COLOR_OPTIONS[0].value);
  };

  const handleDeleteTag = (tagId) => {
    onTagsChange(tags.filter((t) => t.id !== tagId));
  };

  const handleUpdateTag = (tagId, updates) => {
    onTagsChange(tags.map((t) => (t.id === tagId ? { ...t, ...updates } : t)));
    setEditingId(null);
  };

  return (
    <motion.div
      className="tag-manager-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="tag-manager glass-card"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="tag-manager-header">
          <h3>🏷️ 标签管理</h3>
          <button className="btn-icon" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="tag-manager-content">
          <div className="tag-add-form">
            <div className="tag-add-row">
              <div className="tag-icon-picker">
                <select
                  value={newTagIcon}
                  onChange={(e) => setNewTagIcon(e.target.value)}
                  className="icon-select"
                >
                  {ICON_OPTIONS.map((icon) => (
                    <option key={icon} value={icon}>
                      {icon}
                    </option>
                  ))}
                </select>
              </div>
              <input
                type="text"
                className="input tag-name-input"
                placeholder="标签名称"
                value={newTagName}
                onChange={(e) => setNewTagName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAddTag()}
              />
            </div>

            <div className="tag-color-picker">
              {COLOR_OPTIONS.map((color) => (
                <button
                  key={color.value}
                  className={`color-option ${newTagColor === color.value ? "active" : ""}`}
                  style={{ background: color.value }}
                  onClick={() => setNewTagColor(color.value)}
                  title={color.name}
                />
              ))}
            </div>

            <button
              className="btn btn-primary w-full"
              onClick={handleAddTag}
              disabled={!newTagName.trim()}
            >
              添加标签
            </button>
          </div>

          <div className="tag-list">
            <AnimatePresence>
              {tags.map((tag) => (
                <motion.div
                  key={tag.id}
                  className="tag-list-item"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  layout
                >
                  {editingId === tag.id ? (
                    <div className="tag-edit-form">
                      <select
                        value={tag.icon}
                        onChange={(e) =>
                          handleUpdateTag(tag.id, { icon: e.target.value })
                        }
                        className="icon-select"
                      >
                        {ICON_OPTIONS.map((icon) => (
                          <option key={icon} value={icon}>
                            {icon}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        className="input"
                        value={tag.name}
                        onChange={(e) =>
                          handleUpdateTag(tag.id, { name: e.target.value })
                        }
                        autoFocus
                      />
                      <button
                        className="btn-icon"
                        onClick={() => setEditingId(null)}
                      >
                        ✓
                      </button>
                    </div>
                  ) : (
                    <>
                      <span
                        className="tag-preview"
                        style={{ "--tag-color": tag.color }}
                      >
                        {tag.icon} {tag.name}
                      </span>
                      <div className="tag-actions">
                        <button
                          className="btn-icon"
                          onClick={() => setEditingId(tag.id)}
                        >
                          ✏️
                        </button>
                        <button
                          className="btn-icon delete"
                          onClick={() => handleDeleteTag(tag.id)}
                        >
                          🗑️
                        </button>
                      </div>
                    </>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
