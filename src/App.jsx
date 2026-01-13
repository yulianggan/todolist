import { useState, useEffect, useRef } from "react";
import { AnimatePresence } from "framer-motion";
import { ThemeProvider } from "./context/ThemeContext";
import { useSupabaseTasks } from "./hooks/useSupabaseTasks";
import { useSupabaseTags } from "./hooks/useSupabaseTags";
import { checkAndResetRepeatTasks } from "./utils/dateUtils";
import {
  requestNotificationPermission,
  checkTaskNotifications,
  isNotificationSupported,
} from "./utils/notificationUtils";
import Header from "./components/Header";
import TaskInput from "./components/TaskInput";
import TaskList from "./components/TaskList";
import FilterBar from "./components/FilterBar";
import Statistics from "./components/Statistics";
import TagManager from "./components/TagManager";
import "./App.css";

const CHECK_INTERVAL_MS = 60000;

function TodoApp() {
  const {
    tasks,
    loading: tasksLoading,
    addTask,
    toggleTask,
    deleteTask,
    editTask,
    reorderTasks,
  } = useSupabaseTasks([]);

  const { tags, loading: tagsLoading, updateTags } = useSupabaseTags();

  const [filter, setFilter] = useState("all");
  const [tagFilter, setTagFilter] = useState([]);
  const [showTagManager, setShowTagManager] = useState(false);
  const hasInitialized = useRef(false);

  useEffect(() => {
    if (isNotificationSupported()) {
      requestNotificationPermission();
    }
  }, []);

  useEffect(() => {
    if (!tasksLoading && tasks.length > 0 && !hasInitialized.current) {
      hasInitialized.current = true;
      checkAndResetRepeatTasks(tasks, editTask);
    }
  }, [tasksLoading, tasks, editTask]);

  useEffect(() => {
    if (tasksLoading) return;

    checkTaskNotifications(tasks);
    checkAndResetRepeatTasks(tasks, editTask);

    const intervalId = setInterval(() => {
      checkTaskNotifications(tasks);
      checkAndResetRepeatTasks(tasks, editTask);
    }, CHECK_INTERVAL_MS);

    return () => clearInterval(intervalId);
  }, [tasks, tasksLoading, editTask]);

  if (tasksLoading || tagsLoading) {
    return (
      <div className="app-container">
        <div className="app-content">
          <Header />
          <div className="loading-state">加载中...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      <div className="app-content">
        <Header />

        <TaskInput
          onAddTask={addTask}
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
          onToggle={toggleTask}
          onDelete={deleteTask}
          onEdit={editTask}
          onReorder={reorderTasks}
        />

        <Statistics tasks={tasks} tags={tags} />
      </div>

      <AnimatePresence>
        {showTagManager && (
          <TagManager
            tags={tags}
            onTagsChange={updateTags}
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
