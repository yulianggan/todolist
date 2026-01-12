import { AnimatePresence, motion } from "framer-motion";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import TaskItem from "./TaskItem";
import {
  PRIORITY_LEVELS,
  groupTasksByPriority,
  sortTasksWithinGroup,
} from "../utils/priorityUtils";
import "./TaskList.css";

export default function TaskList({
  tasks,
  tags,
  onToggle,
  onDelete,
  onEdit,
  onReorder,
  filter = "all",
  tagFilter = [],
}) {
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const filteredTasks = tasks.filter((task) => {
    if (filter === "active" && task.completed) return false;
    if (filter === "completed" && !task.completed) return false;
    if (filter === "today") {
      const today = new Date().toISOString().split("T")[0];
      if (task.dueDate !== today && !task.isDaily) return false;
    }
    if (filter.startsWith("P") && PRIORITY_LEVELS[filter]) {
      const priority = PRIORITY_LEVELS[filter];
      if (
        task.isUrgent !== priority.urgent ||
        task.isImportant !== priority.important
      ) {
        return false;
      }
    }
    if (tagFilter.length > 0) {
      if (!task.tags || !tagFilter.some((t) => task.tags.includes(t))) {
        return false;
      }
    }
    return true;
  });

  const groupedTasks = groupTasksByPriority(filteredTasks);

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (active.id !== over?.id) {
      onReorder(active.id, over?.id);
    }
  };

  const renderPriorityGroup = (priorityId, tasks) => {
    const priority = PRIORITY_LEVELS[priorityId];
    const sortedTasks = sortTasksWithinGroup(tasks);

    if (sortedTasks.length === 0) return null;

    return (
      <motion.div
        key={priorityId}
        className="priority-group"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="priority-header">
          <span className="priority-icon">{priority.icon}</span>
          <span className="priority-label">{priority.label}</span>
          <span className="priority-count">{sortedTasks.length}</span>
        </div>

        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={sortedTasks.map((t) => t.id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="priority-tasks">
              <AnimatePresence>
                {sortedTasks.map((task) => (
                  <TaskItem
                    key={task.id}
                    task={task}
                    tags={tags}
                    onToggle={onToggle}
                    onDelete={onDelete}
                    onEdit={onEdit}
                  />
                ))}
              </AnimatePresence>
            </div>
          </SortableContext>
        </DndContext>
      </motion.div>
    );
  };

  const hasAnyTasks = Object.values(groupedTasks).some(
    (group) => group.length > 0,
  );

  return (
    <div className="task-list">
      {hasAnyTasks ? (
        <>
          {renderPriorityGroup("P1", groupedTasks.P1)}
          {renderPriorityGroup("P2", groupedTasks.P2)}
          {renderPriorityGroup("P3", groupedTasks.P3)}
          {renderPriorityGroup("P4", groupedTasks.P4)}
        </>
      ) : (
        <motion.div
          className="empty-state"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <span className="empty-icon">📝</span>
          <p className="empty-text">
            {filter === "all"
              ? "还没有任务，添加一个吧！"
              : "没有符合筛选条件的任务"}
          </p>
        </motion.div>
      )}
    </div>
  );
}
