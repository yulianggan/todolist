import { useState, useEffect, useCallback } from "react";
import { AnimatePresence } from "framer-motion";
import { ThemeProvider } from "./context/ThemeContext";
import { useLocalStorage } from "./hooks/useLocalStorage";
import { checkAndResetDailyTasks } from "./utils/dateUtils";
import Header from "./components/Header";
import TaskInput, { DEFAULT_TAGS } from "./components/TaskInput";
import TaskList from "./components/TaskList";
import FilterBar from "./components/FilterBar";
import Statistics from "./components/Statistics";
import TagManager from "./components/TagManager";
import "./App.css";

function TodoApp() {
  const [tasks, setTasks] = useLocalStorage("todolist-tasks", []);
  const [tags, setTags] = useLocalStorage("todolist-tags", DEFAULT_TAGS);
  const [filter, setFilter] = useState("all");
  const [tagFilter, setTagFilter] = useState([]);
  const [showTagManager, setShowTagManager] = useState(false);

  useEffect(() => {
    checkAndResetDailyTasks(tasks, setTasks);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAddTask = useCallback(
    (newTask) => {
      setTasks((prev) => [...prev, newTask]);
    },
    [setTasks],
  );

  const handleToggleTask = useCallback(
    (taskId) => {
      setTasks((prev) =>
        prev.map((task) =>
          task.id === taskId ? { ...task, completed: !task.completed } : task,
        ),
      );
    },
    [setTasks],
  );

  const handleDeleteTask = useCallback(
    (taskId) => {
      setTasks((prev) => prev.filter((task) => task.id !== taskId));
    },
    [setTasks],
  );

  const handleEditTask = useCallback(
    (taskId, updates) => {
      setTasks((prev) =>
        prev.map((task) =>
          task.id === taskId ? { ...task, ...updates } : task,
        ),
      );
    },
    [setTasks],
  );

  const handleReorderTask = useCallback(
    (activeId, overId) => {
      if (!overId) return;

      setTasks((prev) => {
        const oldIndex = prev.findIndex((t) => t.id === activeId);
        const newIndex = prev.findIndex((t) => t.id === overId);

        if (oldIndex === -1 || newIndex === -1) return prev;

        const newTasks = [...prev];
        const [removed] = newTasks.splice(oldIndex, 1);
        newTasks.splice(newIndex, 0, removed);

        return newTasks.map((task, index) => ({ ...task, order: index }));
      });
    },
    [setTasks],
  );

  return (
    <div className="app-container">
      <div className="app-content">
        <Header />

        <TaskInput
          onAddTask={handleAddTask}
          tags={tags}
          onManageTags={() => setShowTagManager(true)}
        />

        <FilterBar
          filter={filter}
          onFilterChange={setFilter}
          tags={tags}
          tagFilter={tagFilter}
          onTagFilterChange={setTagFilter}
        />

        <TaskList
          tasks={tasks}
          tags={tags}
          filter={filter}
          tagFilter={tagFilter}
          onToggle={handleToggleTask}
          onDelete={handleDeleteTask}
          onEdit={handleEditTask}
          onReorder={handleReorderTask}
        />

        <Statistics tasks={tasks} tags={tags} />
      </div>

      <AnimatePresence>
        {showTagManager && (
          <TagManager
            tags={tags}
            onTagsChange={setTags}
            onClose={() => setShowTagManager(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <TodoApp />
    </ThemeProvider>
  );
}
