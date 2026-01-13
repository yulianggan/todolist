import { useState, useEffect, useCallback, useRef } from "react";
import { supabase, isSupabaseConfigured } from "../lib/supabase";

export function useSupabaseTasks(initialTasks = []) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const hasFetched = useRef(false);

  const fetchTasks = useCallback(async () => {
    if (!isSupabaseConfigured()) {
      const stored = localStorage.getItem("todolist-tasks");
      setTasks(stored ? JSON.parse(stored) : initialTasks);
      setLoading(false);
      return;
    }

    try {
      const { data, error: fetchError } = await supabase
        .from("tasks")
        .select("*")
        .order("order", { ascending: true });

      if (fetchError) throw fetchError;

      const formattedTasks = data.map((task) => ({
        id: task.id,
        title: task.title,
        completed: task.completed,
        priority: task.priority,
        tags: task.tags || [],
        dueDate: task.due_date,
        dueTime: task.due_time,
        repeatType: task.repeat_type || "none",
        repeatDayOfWeek: task.repeat_day_of_week,
        repeatDayOfMonth: task.repeat_day_of_month,
        isUrgent: task.is_urgent || false,
        isImportant: task.is_important || false,
        order: task.order,
        createdAt: task.created_at,
        lastResetDate: task.last_reset_date,
      }));

      setTasks(formattedTasks);
      localStorage.setItem("todolist-tasks", JSON.stringify(formattedTasks));
    } catch (err) {
      console.error("Error fetching tasks:", err);
      setError(err.message);
      const stored = localStorage.getItem("todolist-tasks");
      setTasks(stored ? JSON.parse(stored) : []);
    } finally {
      setLoading(false);
    }
  }, [initialTasks]);

  const addTask = useCallback(async (newTask) => {
    setTasks((prev) => {
      const updated = [...prev, newTask];
      localStorage.setItem("todolist-tasks", JSON.stringify(updated));
      return updated;
    });

    if (!isSupabaseConfigured()) return;

    try {
      const { error: insertError } = await supabase.from("tasks").insert([
        {
          id: newTask.id,
          title: newTask.title,
          completed: newTask.completed,
          priority: newTask.priority,
          tags: newTask.tags,
          due_date: newTask.dueDate,
          due_time: newTask.dueTime,
          repeat_type: newTask.repeatType || "none",
          repeat_day_of_week: newTask.repeatDayOfWeek,
          repeat_day_of_month: newTask.repeatDayOfMonth,
          is_urgent: newTask.isUrgent,
          is_important: newTask.isImportant,
          order: newTask.order,
        },
      ]);

      if (insertError) throw insertError;
    } catch (err) {
      console.error("Error adding task:", err);
      setError(err.message);
    }
  }, []);

  const toggleTask = useCallback(
    async (taskId) => {
      const task = tasks.find((t) => t.id === taskId);
      if (!task) return;

      const newCompleted = !task.completed;

      setTasks((prev) => {
        const updated = prev.map((t) =>
          t.id === taskId ? { ...t, completed: newCompleted } : t,
        );
        localStorage.setItem("todolist-tasks", JSON.stringify(updated));
        return updated;
      });

      if (!isSupabaseConfigured()) return;

      try {
        const { error: updateError } = await supabase
          .from("tasks")
          .update({ completed: newCompleted })
          .eq("id", taskId);

        if (updateError) throw updateError;
      } catch (err) {
        console.error("Error toggling task:", err);
      }
    },
    [tasks],
  );

  const deleteTask = useCallback(async (taskId) => {
    setTasks((prev) => {
      const updated = prev.filter((t) => t.id !== taskId);
      localStorage.setItem("todolist-tasks", JSON.stringify(updated));
      return updated;
    });

    if (!isSupabaseConfigured()) return;

    try {
      const { error: deleteError } = await supabase
        .from("tasks")
        .delete()
        .eq("id", taskId);

      if (deleteError) throw deleteError;
    } catch (err) {
      console.error("Error deleting task:", err);
    }
  }, []);

  const editTask = useCallback(async (taskId, updates) => {
    setTasks((prev) => {
      const updated = prev.map((t) =>
        t.id === taskId ? { ...t, ...updates } : t,
      );
      localStorage.setItem("todolist-tasks", JSON.stringify(updated));
      return updated;
    });

    if (!isSupabaseConfigured()) return;

    try {
      const dbUpdates = {};
      if (updates.title !== undefined) dbUpdates.title = updates.title;
      if (updates.completed !== undefined)
        dbUpdates.completed = updates.completed;
      if (updates.priority !== undefined) dbUpdates.priority = updates.priority;
      if (updates.tags !== undefined) dbUpdates.tags = updates.tags;
      if (updates.dueDate !== undefined) dbUpdates.due_date = updates.dueDate;
      if (updates.dueTime !== undefined) dbUpdates.due_time = updates.dueTime;
      if (updates.repeatType !== undefined)
        dbUpdates.repeat_type = updates.repeatType;
      if (updates.repeatDayOfWeek !== undefined)
        dbUpdates.repeat_day_of_week = updates.repeatDayOfWeek;
      if (updates.repeatDayOfMonth !== undefined)
        dbUpdates.repeat_day_of_month = updates.repeatDayOfMonth;
      if (updates.order !== undefined) dbUpdates.order = updates.order;
      if (updates.lastResetDate !== undefined)
        dbUpdates.last_reset_date = updates.lastResetDate;

      const { error: updateError } = await supabase
        .from("tasks")
        .update(dbUpdates)
        .eq("id", taskId);

      if (updateError) throw updateError;
    } catch (err) {
      console.error("Error editing task:", err);
    }
  }, []);

  const reorderTasks = useCallback(async (activeId, overId) => {
    if (!overId) return;

    setTasks((prev) => {
      const oldIndex = prev.findIndex((t) => t.id === activeId);
      const newIndex = prev.findIndex((t) => t.id === overId);

      if (oldIndex === -1 || newIndex === -1) return prev;

      const newTasks = [...prev];
      const [removed] = newTasks.splice(oldIndex, 1);
      newTasks.splice(newIndex, 0, removed);
      const reordered = newTasks.map((task, index) => ({
        ...task,
        order: index,
      }));

      localStorage.setItem("todolist-tasks", JSON.stringify(reordered));

      if (isSupabaseConfigured()) {
        Promise.all(
          reordered.map((task) =>
            supabase
              .from("tasks")
              .update({ order: task.order })
              .eq("id", task.id),
          ),
        ).catch((err) => console.error("Error reordering:", err));
      }

      return reordered;
    });
  }, []);

  useEffect(() => {
    if (!hasFetched.current) {
      hasFetched.current = true;
      fetchTasks();
    }
  }, [fetchTasks]);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;

    const channel = supabase
      .channel("tasks-changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "tasks" },
        (payload) => {
          if (payload.eventType === "INSERT") {
            const newTask = {
              id: payload.new.id,
              title: payload.new.title,
              completed: payload.new.completed,
              priority: payload.new.priority,
              tags: payload.new.tags || [],
              dueDate: payload.new.due_date,
              dueTime: payload.new.due_time,
              repeatType: payload.new.repeat_type || "none",
              repeatDayOfWeek: payload.new.repeat_day_of_week,
              repeatDayOfMonth: payload.new.repeat_day_of_month,
              isUrgent: payload.new.is_urgent || false,
              isImportant: payload.new.is_important || false,
              order: payload.new.order,
              createdAt: payload.new.created_at,
              lastResetDate: payload.new.last_reset_date,
            };
            setTasks((prev) => {
              if (prev.some((t) => t.id === newTask.id)) return prev;
              return [...prev, newTask];
            });
          } else if (payload.eventType === "UPDATE") {
            const updatedTask = {
              id: payload.new.id,
              title: payload.new.title,
              completed: payload.new.completed,
              priority: payload.new.priority,
              tags: payload.new.tags || [],
              dueDate: payload.new.due_date,
              dueTime: payload.new.due_time,
              repeatType: payload.new.repeat_type || "none",
              repeatDayOfWeek: payload.new.repeat_day_of_week,
              repeatDayOfMonth: payload.new.repeat_day_of_month,
              isUrgent: payload.new.is_urgent || false,
              isImportant: payload.new.is_important || false,
              order: payload.new.order,
              createdAt: payload.new.created_at,
              lastResetDate: payload.new.last_reset_date,
            };
            setTasks((prev) =>
              prev.map((t) => (t.id === updatedTask.id ? updatedTask : t)),
            );
          } else if (payload.eventType === "DELETE") {
            setTasks((prev) => prev.filter((t) => t.id !== payload.old.id));
          }
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return {
    tasks,
    loading,
    error,
    addTask,
    toggleTask,
    deleteTask,
    editTask,
    reorderTasks,
    refetch: fetchTasks,
  };
}
