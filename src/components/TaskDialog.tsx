import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CalendarIcon, Plus, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

interface ChecklistItem {
  title: string;
  completed: boolean;
}

interface TaskDialogProps {
  onClose: () => void;
  initialData?: {
    taskId?: unknown;
    title?: string;
    description?: string;
    priority?: string;
    category?: string;
    status?: string;
    deadline?: number;
    color?: string;
    note?: string;
  };
}

const categoryColors: Record<string, string> = {
  personal: "#4F46E5",
  work: "#7C3AED",
  study: "#06B6D4",
  organization: "#22C55E",
  finance: "#F59E0B",
  health: "#EF4444",
  other: "#64748B",
};

export default function TaskDialog({ onClose, initialData }: TaskDialogProps) {
  const createTask = useMutation(api.tasks.createTask);
  const updateTask = useMutation(api.tasks.updateTask);
  const [loading, setLoading] = useState(false);
  const [checklists, setChecklists] = useState<ChecklistItem[]>([]);
  const [newChecklist, setNewChecklist] = useState("");

  const isEditing = !!initialData?.taskId;

  const [form, setForm] = useState({
    title: initialData?.title || "",
    description: initialData?.description || "",
    priority: initialData?.priority || "medium",
    status: initialData?.status || "not_started",
    category: initialData?.category || "personal",
    deadline: initialData?.deadline || undefined as number | undefined,
    color: initialData?.color || "#4F46E5",
    note: initialData?.note || "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) {
      toast.error("Please enter a task title");
      return;
    }

    setLoading(true);
    try {
      if (isEditing && initialData?.taskId) {
        await updateTask({
          taskId: initialData.taskId as any,
          title: form.title,
          description: form.description || undefined,
          priority: form.priority as any,
          status: form.status as any,
          category: form.category as any,
          deadline: form.deadline || undefined,
          color: form.color || undefined,
          note: form.note || undefined,
        });
        toast.success("Task updated successfully!");
      } else {
        await createTask({
          title: form.title,
          description: form.description || undefined,
          priority: form.priority as any,
          status: form.status as any,
          category: form.category as any,
          deadline: form.deadline || undefined,
          color: form.color || undefined,
          note: form.note || undefined,
          checklists: checklists.length > 0 ? checklists : undefined,
        });
        toast.success("Task created successfully!");
      }
      onClose();
    } catch (error) {
      toast.error(isEditing ? "Failed to update task" : "Failed to create task");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const addChecklist = () => {
    if (newChecklist.trim()) {
      setChecklists([...checklists, { title: newChecklist.trim(), completed: false }]);
      setNewChecklist("");
    }
  };

  const removeChecklist = (index: number) => {
    setChecklists(checklists.filter((_, i) => i !== index));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Title */}
      <div>
        <Label htmlFor="title">Title</Label>
        <Input
          id="title"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          placeholder="What needs to be done?"
          className="mt-1"
          autoFocus
        />
      </div>

      {/* Description */}
      <div>
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          placeholder="Add more details..."
          className="mt-1 resize-none"
          rows={3}
        />
      </div>

      {/* Priority & Status */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Priority</Label>
          <Select
            value={form.priority}
            onValueChange={(v) => setForm({ ...form, priority: v })}
          >
            <SelectTrigger className="mt-1">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="low">Low</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="urgent">Urgent</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>Status</Label>
          <Select
            value={form.status}
            onValueChange={(v) => setForm({ ...form, status: v })}
          >
            <SelectTrigger className="mt-1">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="not_started">Not Started</SelectItem>
              <SelectItem value="in_progress">In Progress</SelectItem>
              <SelectItem value="waiting">Waiting</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Category */}
      <div>
        <Label>Category</Label>
        <Select
          value={form.category}
          onValueChange={(v) => setForm({ ...form, category: v })}
        >
          <SelectTrigger className="mt-1">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="personal">Personal</SelectItem>
            <SelectItem value="work">Work</SelectItem>
            <SelectItem value="study">Study</SelectItem>
            <SelectItem value="organization">Organization</SelectItem>
            <SelectItem value="finance">Finance</SelectItem>
            <SelectItem value="health">Health</SelectItem>
            <SelectItem value="other">Other</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Deadline */}
      <div>
        <Label>Deadline</Label>
        <div className="relative mt-1">
          <Input
            type="datetime-local"
            value={form.deadline ? new Date(form.deadline - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16) : ""}
            onChange={(e) => {
              const val = e.target.value;
              setForm({ ...form, deadline: val ? new Date(val).getTime() : undefined });
            }}
            className="pl-10"
          />
          <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        </div>
      </div>

      {/* Color */}
      <div>
        <Label>Color Tag</Label>
        <div className="flex items-center gap-2 mt-1">
          {["#4F46E5", "#7C3AED", "#06B6D4", "#22C55E", "#F59E0B", "#EF4444", "#64748B"].map((color) => (
            <button
              key={color}
              type="button"
              onClick={() => setForm({ ...form, color })}
              className={`w-8 h-8 rounded-full transition-all duration-200 ${
                form.color === color ? "ring-2 ring-offset-2 ring-primary scale-110" : ""
              }`}
              style={{ backgroundColor: color }}
            />
          ))}
        </div>
      </div>

      {/* Checklists */}
      <div>
        <Label>Checklist</Label>
        <div className="flex items-center gap-2 mt-1">
          <Input
            value={newChecklist}
            onChange={(e) => setNewChecklist(e.target.value)}
            placeholder="Add checklist item..."
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addChecklist();
              }
            }}
          />
          <Button type="button" variant="outline" size="icon" onClick={addChecklist}>
            <Plus className="w-4 h-4" />
          </Button>
        </div>
        <AnimatePresence>
          {checklists.map((item, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="flex items-center gap-2 mt-2"
            >
              <div className="w-2 h-2 rounded-full bg-primary" />
              <span className="flex-1 text-sm">{item.title}</span>
              <button
                type="button"
                onClick={() => removeChecklist(index)}
                className="text-muted-foreground hover:text-destructive transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Note */}
      <div>
        <Label>Note</Label>
        <Textarea
          value={form.note}
          onChange={(e) => setForm({ ...form, note: e.target.value })}
          placeholder="Add a private note..."
          className="mt-1 resize-none"
          rows={2}
        />
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end gap-3 pt-2">
        <Button type="button" variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={loading} className="gap-2">
          {loading ? (isEditing ? "Saving..." : "Creating...") : (isEditing ? "Save Changes" : "Create Task")}
        </Button>
      </div>
    </form>
  );
}
