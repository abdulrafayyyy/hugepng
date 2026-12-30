import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/hooks/useTheme";
import { motion } from "framer-motion";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className="relative h-10 w-10 rounded-md bg-card border border-neutral-700 hover:border-primary/40 transition-all duration-200 flex items-center justify-center group overflow-hidden"
      aria-label="Toggle theme"
    >
      {/* Background animation */}
      <motion.div
        className="absolute inset-0 bg-primary/5"
        initial={false}
        animate={{ opacity: theme === "dark" ? 0 : 1 }}
        transition={{ duration: 0.2 }} />

      {/* Icons */}
      <div className="relative w-5 h-5">
        {/* Sun icon for light mode */}
        <motion.div
          className="absolute inset-0 flex items-center justify-center"
          initial={false}
          animate={{
            scale: theme === "light" ? 1 : 0,
            opacity: theme === "light" ? 1 : 0,
            rotate: theme === "light" ? 0 : 180,
          }}
          transition={{ duration: 0.2, ease: "easeInOut" }}>
          <Sun className="w-5 h-5 text-primary" />
        </motion.div>

        {/* Moon icon for dark mode */}
        <motion.div
          className="absolute inset-0 flex items-center justify-center"
          initial={false}
          animate={{
            scale: theme === "dark" ? 1 : 0,
            opacity: theme === "dark" ? 1 : 0,
            rotate: theme === "dark" ? 0 : -180,
          }}
          transition={{ duration: 0.2, ease: "easeInOut" }}>
          <Moon className="w-5 h-5 text-primary" />
        </motion.div>
      </div>
    </button>
  );
}
