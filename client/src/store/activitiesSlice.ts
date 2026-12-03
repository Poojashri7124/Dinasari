import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { api } from '../services/api';
import { Activity } from '../types';
import { resetAllSeedData } from './tasksSlice';

interface ActivitiesState {
  items: Activity[];
  loading: boolean;
  error: string | null;
}

const initialState: ActivitiesState = {
  items: [],
  loading: false,
  error: null,
};

export const fetchActivities = createAsyncThunk(
  'activities/fetchAll',
  async (limit: number = 30, { rejectWithValue }) => {
    try {
      return await api.fetchActivities(limit);
    } catch (err) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to load activities');
    }
  }
);

const activitiesSlice = createSlice({
  name: 'activities',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchActivities.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchActivities.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchActivities.rejected, (state, action) => {
        state.loading = false;
        state.error = String(action.payload || 'Failed to load activities');
      })
      .addCase(resetAllSeedData.fulfilled, (state, action) => {
        state.items = action.payload.activities;
      });
  },
});

export default activitiesSlice.reducer;
