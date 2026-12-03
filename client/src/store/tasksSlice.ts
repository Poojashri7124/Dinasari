import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { api } from '../services/api';
import { Task, TaskFormValues, TaskStatus } from '../types';

interface TasksState {
  items: Task[];
  loading: boolean;
  mutating: boolean;
  error: string | null;
}

const initialState: TasksState = {
  items: [],
  loading: false,
  mutating: false,
  error: null,
};

export const fetchTasks = createAsyncThunk('tasks/fetchAll', async (_, { rejectWithValue }) => {
  try {
    return await api.fetchTasks();
  } catch (err) {
    return rejectWithValue(err instanceof Error ? err.message : 'Failed to load tasks');
  }
});

export const createTask = createAsyncThunk(
  'tasks/create',
  async (payload: TaskFormValues & { actor?: string }, { rejectWithValue }) => {
    try {
      return await api.createTask(payload);
    } catch (err) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to create task');
    }
  }
);

export const updateTask = createAsyncThunk(
  'tasks/update',
  async (
    { id, updates }: { id: string; updates: Partial<TaskFormValues> & { actor?: string } },
    { rejectWithValue }
  ) => {
    try {
      return await api.updateTask(id, updates);
    } catch (err) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to update task');
    }
  }
);

export const updateTaskStatus = createAsyncThunk(
  'tasks/updateStatus',
  async (
    {
      id,
      status,
      progress,
      actor,
    }: { id: string; status: TaskStatus; progress?: number; actor?: string },
    { rejectWithValue }
  ) => {
    try {
      return await api.updateTaskStatus(id, { status, progress, actor });
    } catch (err) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to update status');
    }
  }
);

export const deleteTask = createAsyncThunk(
  'tasks/delete',
  async ({ id, actor }: { id: string; actor?: string }, { rejectWithValue }) => {
    try {
      return await api.deleteTask(id, actor);
    } catch (err) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to delete task');
    }
  }
);

export const resetAllSeedData = createAsyncThunk(
  'seed/reset',
  async (_, { rejectWithValue }) => {
    try {
      return await api.resetSampleData();
    } catch (err) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to reset sample data');
    }
  }
);

const tasksSlice = createSlice({
  name: 'tasks',
  initialState,
  reducers: {
    clearTaskError(state) {
      state.error = null;
    },
    upsertTaskFromLog(state, action: { payload: Task }) {
      const idx = state.items.findIndex((t) => t.id === action.payload.id);
      if (idx !== -1) {
        state.items[idx] = action.payload;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTasks.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTasks.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchTasks.rejected, (state, action) => {
        state.loading = false;
        state.error = String(action.payload || 'Failed to load tasks');
      })
      .addCase(createTask.pending, (state) => {
        state.mutating = true;
        state.error = null;
      })
      .addCase(createTask.fulfilled, (state, action) => {
        state.mutating = false;
        state.items.unshift(action.payload);
      })
      .addCase(createTask.rejected, (state, action) => {
        state.mutating = false;
        state.error = String(action.payload || 'Failed to create task');
      })
      .addCase(updateTask.pending, (state) => {
        state.mutating = true;
        state.error = null;
      })
      .addCase(updateTask.fulfilled, (state, action) => {
        state.mutating = false;
        const idx = state.items.findIndex((t) => t.id === action.payload.id);
        if (idx !== -1) state.items[idx] = action.payload;
      })
      .addCase(updateTask.rejected, (state, action) => {
        state.mutating = false;
        state.error = String(action.payload || 'Failed to update task');
      })
      .addCase(updateTaskStatus.fulfilled, (state, action) => {
        const idx = state.items.findIndex((t) => t.id === action.payload.id);
        if (idx !== -1) state.items[idx] = action.payload;
      })
      .addCase(updateTaskStatus.rejected, (state, action) => {
        state.error = String(action.payload || 'Failed to update task status');
      })
      .addCase(deleteTask.pending, (state) => {
        state.mutating = true;
      })
      .addCase(deleteTask.fulfilled, (state, action) => {
        state.mutating = false;
        state.items = state.items.filter((t) => t.id !== action.payload);
      })
      .addCase(deleteTask.rejected, (state, action) => {
        state.mutating = false;
        state.error = String(action.payload || 'Failed to delete task');
      })
      .addCase(resetAllSeedData.fulfilled, (state, action) => {
        state.items = action.payload.tasks;
        state.error = null;
      });
  },
});

export const { clearTaskError, upsertTaskFromLog } = tasksSlice.actions;
export default tasksSlice.reducer;
