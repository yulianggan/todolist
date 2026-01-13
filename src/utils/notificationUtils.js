import { parseISO, differenceInMinutes } from "date-fns";

const NOTIFY_BEFORE_MINUTES = 5;
const notifiedTasks = new Set();

export function requestNotificationPermission() {
  if (!("Notification" in window)) {
    console.log("This browser does not support notifications");
    return Promise.resolve("unsupported");
  }

  if (Notification.permission === "granted") {
    return Promise.resolve("granted");
  }

  if (Notification.permission !== "denied") {
    return Notification.requestPermission();
  }

  return Promise.resolve(Notification.permission);
}

export function isNotificationSupported() {
  return "Notification" in window;
}

export function isNotificationGranted() {
  return isNotificationSupported() && Notification.permission === "granted";
}

function showNotification(title, options = {}) {
  if (!isNotificationGranted()) return null;

  const notification = new Notification(title, {
    icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>✅</text></svg>",
    badge:
      "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>📋</text></svg>",
    tag: options.tag || "todolist",
    renotify: true,
    ...options,
  });

  notification.onclick = () => {
    window.focus();
    notification.close();
  };

  return notification;
}

function getTaskDueDateTime(task) {
  if (!task.dueDate || !task.dueTime) return null;

  const date = parseISO(task.dueDate);
  const [hours, minutes] = task.dueTime.split(":").map(Number);
  date.setHours(hours, minutes, 0, 0);
  return date;
}

export function checkTaskNotifications(tasks) {
  if (!isNotificationGranted()) return;

  const now = new Date();

  tasks.forEach((task) => {
    if (task.completed) return;

    const dueDateTime = getTaskDueDateTime(task);
    if (!dueDateTime) return;

    const notifyKey = `${task.id}-${task.dueDate}-${task.dueTime}`;
    if (notifiedTasks.has(notifyKey)) return;

    const minutesUntilDue = differenceInMinutes(dueDateTime, now);

    if (minutesUntilDue <= NOTIFY_BEFORE_MINUTES && minutesUntilDue >= -1) {
      let message;
      if (minutesUntilDue <= 0) {
        message = "任务时间到了！";
      } else if (minutesUntilDue === 1) {
        message = "任务将在 1 分钟后到期";
      } else {
        message = `任务将在 ${minutesUntilDue} 分钟后到期`;
      }

      showNotification(`📋 ${task.title}`, {
        body: message,
        tag: `task-${task.id}`,
        requireInteraction: true,
      });

      notifiedTasks.add(notifyKey);
    }
  });
}

export function clearNotifiedTask(taskId) {
  const keysToDelete = [];
  notifiedTasks.forEach((key) => {
    if (key.startsWith(`${taskId}-`)) {
      keysToDelete.push(key);
    }
  });
  keysToDelete.forEach((key) => notifiedTasks.delete(key));
}

export function resetNotifiedTasks() {
  notifiedTasks.clear();
}
