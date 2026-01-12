import { format } from "date-fns";
import { zhCN } from "date-fns/locale";
import ThemeToggle from "./ThemeToggle";
import "./Header.css";

export default function Header() {
  const today = new Date();
  const dateStr = format(today, "yyyy年M月d日 EEEE", { locale: zhCN });

  return (
    <header className="header">
      <div className="header-content">
        <div className="header-title">
          <span className="header-icon">✨</span>
          <h1>我的一天</h1>
        </div>
        <div className="header-right">
          <span className="header-date">{dateStr}</span>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
