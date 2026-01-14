import { Task, CreateTaskInput, UpdateTaskInput, TaskStatus, EntityType } from '@/types/task';

export async function fetchTasks(filters?: { entity_type?: EntityType; entity_id?: string }) {
  const params = new URLSearchParams(filters as any).toString();
  const res = await fetch(`/tasks?${params}`);
  if (!res.ok) throw new Error('Failed to fetch tasks');
  return res.json() as Promise<Task[]>;
}

export async function createTask(input: CreateTaskInput) {
  const res = await fetch('/tasks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw new Error('Failed to create task');
  return res.json() as Promise<Task>;
}

export async function updateTask(id: string, input: UpdateTaskInput) {
  const res = await fetch(`/tasks/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw new Error('Failed to update task');
  return res.json() as Promise<Task>;
}

export async function deleteTask(id: string) {
  const res = await fetch(`/tasks/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to delete task');
}

export async function reorderTasks(updates: { id: string; status: TaskStatus; position: number }[]) {
  const res = await fetch('/tasks/reorder', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates),
  });
  if (!res.ok) throw new Error('Failed to reorder tasks');
}
