export const PRIORITY_LEVELS = {
  P1: {
    id: "P1",
    label: "紧急且重要",
    icon: "🔴",
    color: "var(--priority-p1)",
    urgent: true,
    important: true,
  },
  P2: {
    id: "P2",
    label: "重要不紧急",
    icon: "🟠",
    color: "var(--priority-p2)",
    urgent: false,
    important: true,
  },
  P3: {
    id: "P3",
    label: "紧急不重要",
    icon: "🟡",
    color: "var(--priority-p3)",
    urgent: true,
    important: false,
  },
  P4: {
    id: "P4",
    label: "不紧急不重要",
    icon: "🟢",
    color: "var(--priority-p4)",
    urgent: false,
    important: false,
  },
};

export function getPriorityLevel(isUrgent, isImportant) {
  if (isUrgent && isImportant) return PRIORITY_LEVELS.P1;
  if (!isUrgent && isImportant) return PRIORITY_LEVELS.P2;
  if (isUrgent && !isImportant) return PRIORITY_LEVELS.P3;
  return PRIORITY_LEVELS.P4;
}

export function getPriorityById(id) {
  return PRIORITY_LEVELS[id] || PRIORITY_LEVELS.P4;
}

export function groupTasksByPriority(tasks) {
  const groups = {
    P1: [],
    P2: [],
    P3: [],
    P4: [],
  };

  tasks.forEach((task) => {
    const priority = getPriorityLevel(task.isUrgent, task.isImportant);
    groups[priority.id].push(task);
  });

  return groups;
}

export function sortTasksWithinGroup(tasks) {
  return [...tasks].sort((a, b) => {
    if (a.completed !== b.completed) {
      return a.completed ? 1 : -1;
    }
    return a.order - b.order;
  });
}
