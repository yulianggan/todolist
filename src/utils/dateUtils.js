import {
  format,
  isToday,
  isTomorrow,
  isPast,
  differenceInDays,
  parseISO,
  getDay,
  getDate,
  getDaysInMonth,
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

export function getTodayDateString() {
  return format(new Date(), "yyyy-MM-dd");
}

export function formatDateForDisplay(date) {
  return format(new Date(date), "yyyy年M月d日", { locale: zhCN });
}

export function getRepeatDayInfo(dueDate, repeatType) {
  if (repeatType === "none") {
    return { repeatDayOfWeek: null, repeatDayOfMonth: null };
  }

  const referenceDate = dueDate ? parseISO(dueDate) : new Date();

  return {
    repeatDayOfWeek: repeatType === "weekly" ? getDay(referenceDate) : null,
    repeatDayOfMonth: repeatType === "monthly" ? getDate(referenceDate) : null,
  };
}

const DAY_NAMES = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];

export function getRepeatLabel(task) {
  if (!task.repeatType || task.repeatType === "none") return null;

  switch (task.repeatType) {
    case "daily":
      return { icon: "🔄", text: "每日" };
    case "weekly":
      const dayName = DAY_NAMES[task.repeatDayOfWeek] || "";
      return { icon: "📅", text: `每${dayName}` };
    case "monthly":
      return { icon: "🗓️", text: `每月${task.repeatDayOfMonth}号` };
    default:
      return null;
  }
}

function shouldResetTask(task, now) {
  if (!task.repeatType || task.repeatType === "none" || !task.completed) {
    return false;
  }

  const today = format(now, "yyyy-MM-dd");
  const currentDayOfWeek = getDay(now);
  const currentDayOfMonth = getDate(now);

  if (task.lastResetDate === today) {
    return false;
  }

  switch (task.repeatType) {
    case "daily":
      return true;

    case "weekly":
      if (task.repeatDayOfWeek === currentDayOfWeek) {
        return true;
      }
      return false;

    case "monthly":
      let targetDay = task.repeatDayOfMonth;
      const daysInCurrentMonth = getDaysInMonth(now);
      if (targetDay > daysInCurrentMonth) {
        targetDay = daysInCurrentMonth;
      }
      if (currentDayOfMonth === targetDay) {
        return true;
      }
      return false;

    default:
      return false;
  }
}

export function checkAndResetRepeatTasks(tasks, editTask) {
  const now = new Date();
  const today = format(now, "yyyy-MM-dd");
  let resetCount = 0;

  tasks.forEach((task) => {
    if (shouldResetTask(task, now)) {
      editTask(task.id, {
        completed: false,
        lastResetDate: today,
      });
      resetCount++;
    }
  });

  return resetCount;
}

export function checkAndResetDailyTasks(tasks, setTasks) {
  const today = new Date().toDateString();
  const lastResetDate = localStorage.getItem("lastResetDate");

  if (lastResetDate !== today) {
    const resetTasks = tasks.map((task) => {
      if (task.repeatType === "daily" && task.completed) {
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
