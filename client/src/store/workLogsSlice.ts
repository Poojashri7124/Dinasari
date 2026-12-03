import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { api } from '../services/api';
import { WorkLog, WorkLogFormValues } from '../types';
import { resetAllSeedData, upsertTaskFromLog } from './tasksSlice';

interface WorkLogsState {
  items: WorkLog[];
  loading: boolean;
  submitting: boolean;
  error: string | null;
}

const initialState: WorkLogsState = {
  items: [],
  loading: false,
  submitting: false,
  error: null,
};

export const fetchWorkLogs = createAsyncThunk(
  'workLogs/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      return await api.fetchWorkLogs();
    } catch (err) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to load work logs');
    }
  }
);

export const logDailyWork = createAsyncThunk(
  'workLogs/create',
  async (payload: WorkLogFormValues, { dispatch, rejectWithValue }) => {
    try {
      const result = await api.createWorkLog(payload);
      dispatch(upsertTaskFromLog(result.updatedTask));
      return result.workLog;
    } catch (err) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to log daily work');
    }
  }
);

const workLogsSlice = createSlice({
  name: 'workLogs',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchWorkLogs.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchWorkLogs.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchWorkLogs.rejected, (state, action) => {
        state.loading = false;
        state.error = String(action.payload || 'Failed to load work logs');
      })
      .addCase(logDailyWork.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(logDailyWork.fulfilled, (state, action) => {
        state.submitting = false;
        state.items.unshift(action.payload);
      })
      .addCase(logDailyWork.rejected, (state, action) => {
        state.submitting = false;
        state.error = String(action.payload || 'Failed to log daily work');
      })
      .addCase(resetAllSeedData.fulfilled, (state, action) => {
        state.items = action.payload.workLogs;
      });
  },
});

export default workLogsSlice.reducer;
