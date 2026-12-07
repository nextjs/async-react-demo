"use client";

import { startTransition, useActionState, useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { createTask } from "@/features/task/task-actions";
import {
  ASSIGNEES,
  LABELS,
  type Assignee,
  type Label,
  type Priority,
  type Status,
} from "@/lib/data";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type CreateTaskState = {
  key: number;
  title?: string;
  description?: string;
  error?: string;
};

export function CreateTaskModal() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/15 bg-white/[0.08] px-3 py-1.5 text-[13px] text-white transition-colors hover:bg-white/[0.14] hover:border-white/25">
        <Plus className="size-3.5" />
        New Task
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create Task</DialogTitle>
        </DialogHeader>

        <CreateTaskForm onSuccess={() => setIsOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}

function CreateTaskForm({ onSuccess }: { onSuccess: () => void }) {
  const [state, formAction, isPending] = useActionState<
    CreateTaskState,
    FormData
  >(
    async (prev, formData) => {
      const title = String(formData.get("title") ?? "");
      const description = String(formData.get("description") ?? "");
      if (!title.trim()) {
        return {
          key: prev.key,
          error: "Title is required",
          title,
          description,
        };
      }

      await createTask({
        title,
        description,
        status: (formData.get("status") as Status) || "todo",
        priority: (formData.get("priority") as Priority) || "medium",
        assignee: (formData.get("assignee") as string) || ASSIGNEES[0],
        labels: formData.getAll("label") as Label[],
      });

      startTransition(onSuccess);
      toast.success("Task created");
      return { key: prev.key + 1 };
    },
    { key: 0 },
  );

  return (
    <form action={formAction}>
      <CreateTaskFormFields
        key={state.key}
        title={state.title}
        description={state.description}
        error={state.error}
      />

      <DialogFooter className="mt-4">
        <Button type="submit" disabled={isPending} className="sm:w-auto w-full">
          {isPending ? "Creating..." : "Create Task"}
        </Button>
      </DialogFooter>
    </form>
  );
}

function CreateTaskFormFields({
  title,
  description,
  error,
}: Pick<CreateTaskState, "title" | "description" | "error">) {
  const [status, setStatus] = useState<Status>("todo");
  const [priority, setPriority] = useState<Priority>("medium");
  const [assignee, setAssignee] = useState<Assignee>(ASSIGNEES[0]);
  const [selectedLabels, setSelectedLabels] = useState<Label[]>([]);

  const statuses: { value: Status; label: string; active: string }[] = [
    {
      value: "todo",
      label: "Todo",
      active: "bg-blue-500/15 text-blue-300 ring-1 ring-inset ring-blue-400/25",
    },
    {
      value: "in-progress",
      label: "In Progress",
      active:
        "bg-amber-500/15 text-amber-300 ring-1 ring-inset ring-amber-400/25",
    },
    {
      value: "done",
      label: "Done",
      active:
        "bg-emerald-500/15 text-emerald-300 ring-1 ring-inset ring-emerald-400/25",
    },
  ];

  const priorities: { value: Priority; label: string }[] = [
    { value: "low", label: "Low" },
    { value: "medium", label: "Med" },
    { value: "high", label: "High" },
  ];

  return (
    <div className="space-y-4 py-1">
      <input type="hidden" name="status" value={status} />
      <input type="hidden" name="priority" value={priority} />
      <input type="hidden" name="assignee" value={assignee} />
      {selectedLabels.map((l) => (
        <input key={l} type="hidden" name="label" value={l} />
      ))}

      <div>
        <label
          htmlFor="create-task-title"
          className="mb-1.5 block text-[12px] text-white/65"
        >
          Title
        </label>
        <Input
          id="create-task-title"
          name="title"
          placeholder="Task title..."
          defaultValue={title}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "create-task-title-error" : undefined}
          required
        />
        {error && (
          <p
            id="create-task-title-error"
            role="alert"
            className="mt-1 text-xs text-red-400"
          >
            {error}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="create-task-description"
          className="mb-1.5 block text-[12px] text-white/65"
        >
          Description
        </label>
        <Input
          id="create-task-description"
          name="description"
          placeholder="Describe the task..."
          defaultValue={description}
        />
      </div>

      <div>
        <label className="mb-1.5 block text-[12px] text-white/65">Status</label>
        <div className="flex gap-1">
          {statuses.map((s) => (
            <button
              key={s.value}
              type="button"
              onClick={() => setStatus(s.value)}
              className={cn(
                "rounded-md px-2.5 py-1 font-mono text-[11px] transition-colors",
                status === s.value
                  ? s.active
                  : "text-white/55 hover:bg-white/[0.08] hover:text-white",
              )}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-[12px] text-white/65">
          Priority
        </label>
        <div className="flex gap-1">
          {priorities.map((p) => (
            <button
              key={p.value}
              type="button"
              onClick={() => setPriority(p.value)}
              className={cn(
                "rounded-md px-2.5 py-1 font-mono text-[11px] transition-colors",
                priority === p.value
                  ? "bg-white text-black hover:bg-white/90"
                  : "text-white/55 hover:bg-white/[0.08] hover:text-white",
              )}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-[12px] text-white/65">
          Assignee
        </label>
        <div className="flex flex-wrap gap-1">
          {ASSIGNEES.map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => setAssignee(name)}
              className={cn(
                "flex items-center gap-1.5 rounded-md px-2.5 py-1 font-mono text-[11px] transition-colors",
                assignee === name
                  ? "bg-white text-black hover:bg-white/90"
                  : "text-white/55 hover:bg-white/[0.08] hover:text-white",
              )}
            >
              <span
                className={cn(
                  "flex size-4 items-center justify-center rounded-full text-[9px]",
                  assignee === name
                    ? "bg-black/15 text-black"
                    : "bg-white/[0.12] text-white/70",
                )}
              >
                {name[0]}
              </span>
              {name}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-[12px] text-white/65">Labels</label>
        <div className="flex flex-wrap gap-1">
          {LABELS.map((label) => (
            <button
              key={label}
              type="button"
              onClick={() =>
                setSelectedLabels((prev) =>
                  prev.includes(label)
                    ? prev.filter((l) => l !== label)
                    : [...prev, label],
                )
              }
              className={cn(
                "rounded-full px-2.5 py-0.5 font-mono text-[10px] capitalize transition-colors",
                selectedLabels.includes(label)
                  ? "bg-white text-black hover:bg-white/90"
                  : "bg-white/[0.08] text-white/65 hover:bg-white/[0.14] hover:text-white",
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
