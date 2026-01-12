import { useTheme } from "../context/ThemeContext";
import { motion } from "framer-motion";
import "./ThemeToggle.css";

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <motion.button
      className="theme-toggle"
      onClick={toggleTheme}
      whileTap={{ scale: 0.9 }}
      whileHover={{ scale: 1.05 }}
      aria-label={theme === "light" ? "切换到深色模式" : "切换到浅色模式"}
    >
      <motion.span
        className="theme-toggle-icon"
        initial={false}
        animate={{ rotate: theme === "light" ? 0 : 180 }}
        transition={{ duration: 0.3 }}
      >
        {theme === "light" ? "🌙" : "☀️"}
      </motion.span>
    </motion.button>
  );
}
