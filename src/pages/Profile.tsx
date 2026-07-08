import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { motion } from "framer-motion";
import { Camera, Save, CalendarDays, Shield } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const containerVariants = {
  initial: { opacity: 0 },
  animate: { transition: { staggerChildren: 0.08 } },
};

const cardVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export default function Profile() {
  const { user } = useAuth();
  const updateProfile = useMutation(api.users.updateProfile);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState(user?.name || "");
  const [bio, setBio] = useState("");

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateProfile({ name: name || undefined, bio: bio || undefined });
      toast.success("Profile updated!");
    } catch {
      toast.error("Failed to update profile");
    } finally {
      setSaving(false);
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
        <h1 className="font-heading text-2xl sm:text-3xl font-bold">Profile</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Manage your personal information
        </p>
      </motion.div>

      {/* Profile Card */}
      <motion.div
        variants={cardVariants}
        className="glass-card p-6 sm:p-8"
      >
        <div className="flex flex-col items-center mb-6 sm:mb-8">
          <div className="relative group">
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl task-gradient flex items-center justify-center shadow-xl shadow-primary/20"
            >
              <span className="text-white font-bold text-2xl sm:text-3xl">
                {user?.name?.[0]?.toUpperCase() || "U"}
              </span>
            </motion.div>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-lg hover:bg-primary/90 transition-colors"
            >
              <Camera className="w-4 h-4" />
            </motion.button>
          </div>
          <h2 className="font-heading text-lg sm:text-xl font-semibold mt-4">
            {user?.name || "User"}
          </h2>
          <p className="text-sm text-muted-foreground">{user?.email}</p>
        </div>

        <div className="space-y-5">
          <div>
            <Label htmlFor="name" className="text-sm font-medium">Full Name</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 h-11 rounded-xl bg-muted/50 focus:bg-background transition-all"
              placeholder="Your full name"
            />
          </div>
          <div>
            <Label htmlFor="email" className="text-sm font-medium">Email</Label>
            <Input
              id="email"
              value={user?.email || ""}
              disabled
              className="mt-1.5 h-11 rounded-xl bg-muted/50 opacity-60"
            />
            <p className="text-xs text-muted-foreground mt-1.5">Email cannot be changed</p>
          </div>
          <div>
            <Label htmlFor="bio" className="text-sm font-medium">Bio</Label>
            <Textarea
              id="bio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell us about yourself..."
              className="mt-1.5 resize-none rounded-xl bg-muted/50 focus:bg-background transition-all"
              rows={3}
            />
          </div>
          <Button
            onClick={handleSave}
            disabled={saving}
            className="w-full gap-2 h-11 rounded-xl shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all duration-300"
          >
            <Save className="w-4 h-4" />
            {saving ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </motion.div>

      {/* Account Info */}
      <motion.div
        variants={cardVariants}
        className="glass-card p-5 sm:p-6"
      >
        <h2 className="font-heading font-semibold mb-4 flex items-center gap-2">
          <Shield className="w-4 h-4 text-primary" />
          Account Info
        </h2>
        <div className="space-y-3">
          <div className="flex items-center justify-between py-2 px-3 rounded-xl bg-muted/30">
            <span className="text-sm text-muted-foreground flex items-center gap-2">
              <CalendarDays className="w-4 h-4" />
              Member since
            </span>
            <span className="text-sm font-medium">
              {user?._creationTime
                ? new Date(user._creationTime).toLocaleDateString("en-US", {
                    month: "long",
                    year: "numeric",
                  })
                : "N/A"}
            </span>
          </div>
          <div className="flex items-center justify-between py-2 px-3 rounded-xl bg-muted/30">
            <span className="text-sm text-muted-foreground flex items-center gap-2">
              <Shield className="w-4 h-4" />
              Account type
            </span>
            <span className={cn(
              "text-sm font-medium px-2.5 py-0.5 rounded-full",
              user?.isAnonymous
                ? "bg-yellow-50 dark:bg-yellow-500/10 text-yellow-600 dark:text-yellow-400"
                : "bg-green-50 dark:bg-green-500/10 text-green-600 dark:text-green-400"
            )}>
              {user?.isAnonymous ? "Guest" : "Registered"}
            </span>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
