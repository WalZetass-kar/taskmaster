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
  Bell,
  BellRing,
} from "lucide-react";
import { toast } from "sonner";
import { useTheme } from "next-themes";
import { useNavigate } from "react-router";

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
    <div className="max-w-2xl mx-auto space-y-6 pb-20">
      {/* Header */}
      <div>
        <h1 className="font-heading text-2xl font-bold">Settings</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Customize your experience
        </p>
      </div>

      {/* Theme */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-6"
      >
        <h2 className="font-heading font-semibold mb-4">Appearance</h2>
        <div className="grid grid-cols-3 gap-3">
          {[
            { value: "light", icon: Sun, label: "Light" },
            { value: "dark", icon: Moon, label: "Dark" },
            { value: "system", icon: Monitor, label: "System" },
          ].map((option) => (
            <button
              key={option.value}
              onClick={() => handleThemeChange(option.value)}
              className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all duration-200 ${
                theme === option.value
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary/30"
              }`}
            >
              <option.icon className={`w-6 h-6 ${
                theme === option.value ? "text-primary" : "text-muted-foreground"
              }`} />
              <span className={`text-sm font-medium ${
                theme === option.value ? "text-primary" : "text-muted-foreground"
              }`}>
                {option.label}
              </span>
            </button>
          ))}
        </div>
      </motion.div>

      {/* Language */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="glass-card p-6"
      >
        <h2 className="font-heading font-semibold mb-4">Language</h2>
        <div className="flex items-center gap-3">
          <Globe className="w-5 h-5 text-muted-foreground" />
          <Select value={language} onValueChange={handleLanguageChange}>
            <SelectTrigger className="flex-1">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="en">English</SelectItem>
              <SelectItem value="id">Bahasa Indonesia</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </motion.div>

      {/* Notifications */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="glass-card p-6"
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-heading font-semibold">Notifications</h2>
          <BellRing className="w-5 h-5 text-muted-foreground" />
        </div>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Push Notifications</p>
              <p className="text-xs text-muted-foreground">Receive task reminders</p>
            </div>
            <Switch
              checked={notifications}
              onCheckedChange={setNotifications}
            />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Deadline Reminders</p>
              <p className="text-xs text-muted-foreground">Get notified before deadlines</p>
            </div>
            <Switch defaultChecked />
          </div>
        </div>
      </motion.div>

      {/* Account */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="glass-card p-6"
      >
        <h2 className="font-heading font-semibold mb-4">Account</h2>
        <div className="space-y-3">
          <Button
            variant="outline"
            className="w-full justify-start gap-2"
            onClick={handleSignOut}
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </Button>
          <Button
            variant="outline"
            className="w-full justify-start gap-2 text-destructive hover:text-destructive"
            onClick={() => {
              toast.error("Account deletion is not available yet");
            }}
          >
            <Trash2 className="w-4 h-4" />
            Delete Account
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
