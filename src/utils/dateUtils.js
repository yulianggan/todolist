import {
  format,
  isToday,
  isTomorrow,
  isPast,
  differenceInDays,
  parseISO,
} from "date-fns";
import { zhCN } from "date-fns/locale";

export function formatDueDate(dueDate, dueTime) {
  if (!dueDate) return null;

  const date = typeof dueDate === "string" ? parseISO(dueDate) : dueDate;

  let dateStr;
  if (isToday(date)) {
    dateStr = "今天";
  } else if (isTomorrow(date)) {
    dateStr = "明天";
  } else {
    const days = differenceInDays(date, new Date());
    if (days > 0 && days <= 7) {
      dateStr = `${days}天后`;
    } else {
      dateStr = format(date, "M月d日", { locale: zhCN });
    }
  }

  if (dueTime) {
    return `${dateStr} ${dueTime}`;
  }
  return dateStr;
}

export function isOverdue(dueDate, dueTime) {
  if (!dueDate) return false;

  const date = typeof dueDate === "string" ? parseISO(dueDate) : dueDate;

  if (dueTime) {
    const [hours, minutes] = dueTime.split(":").map(Number);
    const dueDateTime = new Date(date);
    dueDateTime.setHours(hours, minutes, 0, 0);
    return isPast(dueDateTime);
  }

  const endOfDay = new Date(date);
  endOfDay.setHours(23, 59, 59, 999);
  return isPast(endOfDay);
}

export function isDueToday(dueDate) {
  if (!dueDate) return false;
  const date = typeof dueDate === "string" ? parseISO(dueDate) : dueDate;
  return isToday(date);
}

export function checkAndResetDailyTasks(tasks, setTasks) {
  const today = new Date().toDateString();
  const lastResetDate = localStorage.getItem("lastResetDate");

  if (lastResetDate !== today) {
    const resetTasks = tasks.map((task) => {
      if (task.isDaily && task.completed) {
        return { ...task, completed: false };
      }
      return task;
    });

    setTasks(resetTasks);
    localStorage.setItem("lastResetDate", today);
    return true;
  }
  return false;
}

export function getTodayDateString() {
  return format(new Date(), "yyyy-MM-dd");
}

export function formatDateForDisplay(date) {
  return format(new Date(date), "yyyy年M月d日", { locale: zhCN });
}
