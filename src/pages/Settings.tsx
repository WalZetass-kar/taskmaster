import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { motion } from "framer-motion";
import {
  Moon,
  Sun,
  Monitor,
  Globe,
  LogOut,
  Trash2,
  BellRing,
} from "lucide-react";
import { toast } from "sonner";
import { useTheme } from "next-themes";
import { useNavigate } from "react-router";

const containerVariants = {
  initial: { opacity: 0 },
  animate: { transition: { staggerChildren: 0.08 } },
};

const cardVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

const themeOptions = [
  { value: "light", icon: Sun, label: "Light" },
  { value: "dark", icon: Moon, label: "Dark" },
  { value: "system", icon: Monitor, label: "System" },
];

export default function Settings() {
  const { theme, setTheme } = useTheme();
  const { signOut, user } = useAuth();
  const navigate = useNavigate();
  const updateSettings = useMutation(api.users.updateSettings);
  const [language, setLanguage] = useState("en");
  const [notifications, setNotifications] = useState(true);

  const handleThemeChange = async (newTheme: string) => {
    setTheme(newTheme);
    try {
      await updateSettings({ theme: newTheme as any });
    } catch {
      // Silently fail
    }
  };

  const handleLanguageChange = async (lang: string) => {
    setLanguage(lang);
    try {
      await updateSettings({ language: lang as any });
      toast.success("Language updated");
    } catch {
      toast.error("Failed to update language");
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      navigate("/");
    } catch {
      toast.error("Failed to sign out");
    }
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="initial"
      animate="animate"
      className="max-w-2xl mx-auto space-y-6 pb-20"
    >
      {/* Header */}
      <motion.div variants={cardVariants}>
        <h1 className="font-heading text-2xl sm:text-3xl font-bold">Settings</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Customize your experience
        </p>
      </motion.div>

      {/* Theme */}
      <motion.div
        variants={cardVariants}
        className="glass-card p-5 sm:p-6"
      >
        <h2 className="font-heading font-semibold mb-4 flex items-center gap-2">
          {theme === "dark" ? (
            <Moon className="w-4 h-4 text-primary" />
          ) : theme === "light" ? (
            <Sun className="w-4 h-4 text-primary" />
          ) : (
            <Monitor className="w-4 h-4 text-primary" />
          )}
          Appearance
        </h2>
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          {themeOptions.map((option) => {
            const isActive = theme === option.value;
            return (
              <button
                key={option.value}
                onClick={() => handleThemeChange(option.value)}
                className={`flex flex-col items-center gap-2 p-3 sm:p-4 rounded-xl border-2 transition-all duration-200 ${
                  isActive
                    ? "border-primary bg-primary/5 shadow-sm"
                    : "border-border hover:border-primary/30 hover:bg-accent/20"
                }`}
              >
                <option.icon
                  className={`w-5 h-5 sm:w-6 sm:h-6 transition-colors ${
                    isActive ? "text-primary" : "text-muted-foreground"
                  }`}
                />
                <span
                  className={`text-xs sm:text-sm font-medium ${
                    isActive ? "text-primary" : "text-muted-foreground"
                  }`}
                >
                  {option.label}
                </span>
              </button>
            );
          })}
        </div>
      </motion.div>

      {/* Language */}
      <motion.div
        variants={cardVariants}
        className="glass-card p-5 sm:p-6"
      >
        <h2 className="font-heading font-semibold mb-4 flex items-center gap-2">
          <Globe className="w-4 h-4 text-primary" />
          Language
        </h2>
        <Select value={language} onValueChange={handleLanguageChange}>
          <SelectTrigger className="h-11 rounded-xl">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="en">English</SelectItem>
            <SelectItem value="id">Bahasa Indonesia</SelectItem>
          </SelectContent>
        </Select>
      </motion.div>

      {/* Notifications */}
      <motion.div
        variants={cardVariants}
        className="glass-card p-5 sm:p-6"
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-heading font-semibold flex items-center gap-2">
            <BellRing className="w-4 h-4 text-primary" />
            Notifications
          </h2>
        </div>
        <div className="space-y-4">
          <div className="flex items-center justify-between p-3 rounded-xl bg-muted/30">
            <div>
              <p className="text-sm font-medium">Push Notifications</p>
              <p className="text-xs text-muted-foreground mt-0.5">Receive task reminders</p>
            </div>
            <Switch
              checked={notifications}
              onCheckedChange={setNotifications}
            />
          </div>
          <div className="flex items-center justify-between p-3 rounded-xl bg-muted/30">
            <div>
              <p className="text-sm font-medium">Deadline Reminders</p>
              <p className="text-xs text-muted-foreground mt-0.5">Get notified before deadlines</p>
            </div>
            <Switch defaultChecked />
          </div>
        </div>
      </motion.div>

      {/* Account */}
      <motion.div
        variants={cardVariants}
        className="glass-card p-5 sm:p-6"
      >
        <h2 className="font-heading font-semibold mb-4">Account</h2>
        <div className="space-y-3">
          <Button
            variant="outline"
            className="w-full justify-start gap-3 h-11 rounded-xl hover:bg-accent/10"
            onClick={handleSignOut}
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </Button>
          <Button
            variant="outline"
            className="w-full justify-start gap-3 h-11 rounded-xl text-destructive hover:text-destructive hover:bg-destructive/10 border-destructive/20 hover:border-destructive/30"
            onClick={() => {
              toast.error("Account deletion is not available yet");
            }}
          >
            <Trash2 className="w-4 h-4" />
            Delete Account
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
}
