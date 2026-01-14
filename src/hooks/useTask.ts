// import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
// import { supabase } from '@/integrations/supabase/client';
// import { Task, CreateTaskInput, UpdateTaskInput, TaskStatus, EntityType } from '@/types/task';
// import { toast } from 'sonner';

// interface TaskFilters {
//   entity_type?: EntityType;
//   entity_id?: string;
// }

// export function useTasks(filters?: TaskFilters) {
//   return useQuery({
//     queryKey: ['tasks', filters],
//     queryFn: async () => {
//       let query = supabase
//         .from('tasks')
//         .select('*')
//         .order('position', { ascending: true });

//       if (filters?.entity_type) {
//         query = query.eq('entity_type', filters.entity_type);
//       }

//       if (filters?.entity_id) {
//         query = query.eq('entity_id', filters.entity_id);
//       }

//       const { data, error } = await query;

//       if (error) {
//         throw error;
//       }

//       return data as Task[];
//     },
//   });
// }

// export function useCreateTask() {
//   const queryClient = useQueryClient();

//   return useMutation({
//     mutationFn: async (input: CreateTaskInput) => {
//       const { data, error } = await supabase
//         .from('tasks')
//         .insert(input)
//         .select()
//         .single();

//       if (error) {
//         throw error;
//       }

//       return data as Task;
//     },
//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: ['tasks'] });
//       toast.success('Task created successfully');
//     },
//     onError: (error: Error) => {
//       toast.error(`Failed to create task: ${error.message}`);
//     },
//   });
// }

// export function useUpdateTask() {
//   const queryClient = useQueryClient();

//   return useMutation({
//     mutationFn: async ({ id, ...input }: UpdateTaskInput & { id: string }) => {
//       const { data, error } = await supabase
//         .from('tasks')
//         .update(input)
//         .eq('id', id)
//         .select()
//         .single();

//       if (error) {
//         throw error;
//       }

//       return data as Task;
//     },
//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: ['tasks'] });
//     },
//     onError: (error: Error) => {
//       toast.error(`Failed to update task: ${error.message}`);
//     },
//   });
// }

// export function useDeleteTask() {
//   const queryClient = useQueryClient();

//   return useMutation({
//     mutationFn: async (id: string) => {
//       const { error } = await supabase
//         .from('tasks')
//         .delete()
//         .eq('id', id);

//       if (error) {
//         throw error;
//       }
//     },
//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: ['tasks'] });
//       toast.success('Task deleted successfully');
//     },
//     onError: (error: Error) => {
//       toast.error(`Failed to delete task: ${error.message}`);
//     },
//   });
// }

// export function useReorderTasks() {
//   const queryClient = useQueryClient();

//   return useMutation({
//     mutationFn: async (updates: { id: string; status: TaskStatus; position: number }[]) => {
//       const promises = updates.map(({ id, status, position }) =>
//         supabase
//           .from('tasks')
//           .update({ status, position })
//           .eq('id', id)
//       );

//       const results = await Promise.all(promises);
      
//       const errors = results.filter(r => r.error);
//       if (errors.length > 0) {
//         throw new Error('Failed to reorder some tasks');
//       }
//     },
//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: ['tasks'] });
//     },
//     onError: (error: Error) => {
//       toast.error(`Failed to reorder tasks: ${error.message}`);
//     },
//   });
// }


import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as taskApi from '../api/tasks.api.ts';
import { Task, CreateTaskInput, UpdateTaskInput, TaskStatus, EntityType } from '@/types/task';
import { toast } from 'sonner';

interface TaskFilters {
  entity_type?: EntityType;
  entity_id?: string;
}

export function useTasks(filters?: TaskFilters) {
  return useQuery({
    queryKey: ['tasks', filters],
    queryFn: () => taskApi.fetchTasks(filters),
  });
}

export function useCreateTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateTaskInput) => taskApi.createTask(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      toast.success('Task created successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to create task: ${error.message}`);
    },
  });
}

// Similarly update useUpdateTask, useDeleteTask, useReorderTasks
export function useUpdateTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...input }: UpdateTaskInput & { id: string }) =>
      taskApi.updateTask(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
    onError: (error: Error) => {
      toast.error(`Failed to update task: ${error.message}`);
    },
  });
}

export function useDeleteTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => taskApi.deleteTask(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      toast.success('Task deleted successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to delete task: ${error.message}`);
    },
  });
}

export function useReorderTasks() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (updates: { id: string; status: TaskStatus; position: number }[]) =>
      taskApi.reorderTasks(updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
    onError: (error: Error) => {
      toast.error(`Failed to reorder tasks: ${error.message}`);
    },
  });
}   
