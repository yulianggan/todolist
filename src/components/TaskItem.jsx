import { useState } from "react";
import { motion } from "framer-motion";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  formatDueDate,
  isOverdue,
  isDueToday,
  getRepeatLabel,
} from "../utils/dateUtils";
import "./TaskItem.css";

export default function TaskItem({
  task,
  tags = [],
  onToggle,
  onDelete,
  onEdit,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const dueDateStr = formatDueDate(task.dueDate, task.dueTime);
  const overdue = !task.completed && isOverdue(task.dueDate, task.dueTime);
  const dueToday = isDueToday(task.dueDate);
  const repeatLabel = getRepeatLabel(task);

  const handleSaveEdit = () => {
    if (editTitle.trim() && editTitle !== task.title) {
      onEdit(task.id, { title: editTitle.trim() });
    }
    setIsEditing(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      handleSaveEdit();
    } else if (e.key === "Escape") {
      setEditTitle(task.title);
      setIsEditing(false);
    }
  };

  const taskTags = tags.filter((tag) => task.tags?.includes(tag.id));

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      className={`task-item ${task.completed ? "completed" : ""} ${overdue ? "overdue" : ""}`}
      layout
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20, height: 0 }}
      transition={{ duration: 0.2 }}
    >
      <div className="task-item-drag" {...attributes} {...listeners}>
        <span className="drag-handle">⋮⋮</span>
      </div>

      <label className="task-item-checkbox">
        <input
          type="checkbox"
          className="checkbox"
          checked={task.completed}
          onChange={() => onToggle(task.id)}
        />
      </label>

      <div className="task-item-content">
        {isEditing ? (
          <input
            type="text"
            className="task-item-edit-input"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            onBlur={handleSaveEdit}
            onKeyDown={handleKeyDown}
            autoFocus
          />
        ) : (
          <span
            className="task-item-title"
            onDoubleClick={() => setIsEditing(true)}
          >
            {task.title}
          </span>
        )}

        <div className="task-item-meta">
          {dueDateStr && (
            <span
              className={`task-due ${overdue ? "overdue" : ""} ${dueToday ? "today" : ""}`}
            >
              📅 {dueDateStr}
            </span>
          )}

          {repeatLabel && (
            <span className={`task-badge repeat-${task.repeatType}`}>
              {repeatLabel.icon} {repeatLabel.text}
            </span>
          )}

          {taskTags.map((tag) => (
            <span
              key={tag.id}
              className={`tag tag-${tag.id}`}
              style={{ "--tag-color": tag.color }}
            >
              {tag.icon} {tag.name}
            </span>
          ))}
        </div>
      </div>

      <div className="task-item-actions">
        <button
          className="btn-icon"
          onClick={() => setIsEditing(true)}
          title="编辑"
        >
          ✏️
        </button>
        <button
          className="btn-icon delete"
          onClick={() => onDelete(task.id)}
          title="删除"
        >
          🗑️
        </button>
      </div>
    </motion.div>
  );
}
