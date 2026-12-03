import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { api } from '../services/api';
import { Settings } from '../types';
import { resetAllSeedData } from './tasksSlice';

const THEME_KEY = 'pulsework-theme';

function getInitialTheme(): 'light' | 'dark' {
  if (typeof window !== 'undefined') {
    const saved = window.localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
    if (window.matchMedia?.('(prefers-color-scheme: dark)').matches) return 'dark';
  }
  return 'light';
}

interface SettingsState {
  data: Settings;
  loading: boolean;
  saving: boolean;
  error: string | null;
}

const initialState: SettingsState = {
  data: {
    id: 'default-settings',
    currentUser: 'Alex Morgan',
    roleTitle: 'Product Engineering Lead',
    theme: getInitialTheme(),
    dailyTargetHours: 6,
    defaultView: 'table',
    teamMembers: ['Alex Morgan', 'Priya Nair', 'Liam Chen', 'Sofia Alvarez', 'Marcus Reed'],
  },
  loading: false,
  saving: false,
  error: null,
};

export const fetchSettings = createAsyncThunk(
  'settings/fetch',
  async (_, { rejectWithValue }) => {
    try {
      return await api.fetchSettings();
    } catch (err) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to load settings');
    }
  }
);

export const saveSettings = createAsyncThunk(
  'settings/save',
  async (payload: Partial<Omit<Settings, 'id'>>, { rejectWithValue }) => {
    try {
      return await api.updateSettings(payload);
    } catch (err) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to save settings');
    }
  }
);

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    setLocalTheme(state, action: { payload: 'light' | 'dark' }) {
      state.data.theme = action.payload;
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(THEME_KEY, action.payload);
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSettings.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchSettings.fulfilled, (state, action) => {
        state.loading = false;
        const localTheme =
          typeof window !== 'undefined' ? window.localStorage.getItem(THEME_KEY) : null;
        state.data = {
          ...action.payload,
          theme:
            localTheme === 'light' || localTheme === 'dark'
              ? localTheme
              : action.payload.theme,
        };
      })
      .addCase(fetchSettings.rejected, (state, action) => {
        state.loading = false;
        state.error = String(action.payload || 'Failed to load settings');
      })
      .addCase(saveSettings.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(saveSettings.fulfilled, (state, action) => {
        state.saving = false;
        state.data = action.payload;
        if (typeof window !== 'undefined') {
          window.localStorage.setItem(THEME_KEY, action.payload.theme);
        }
      })
      .addCase(saveSettings.rejected, (state, action) => {
        state.saving = false;
        state.error = String(action.payload || 'Failed to save settings');
      })
      .addCase(resetAllSeedData.fulfilled, (state, action) => {
        state.data = action.payload.settings;
      });
  },
});

export const { setLocalTheme } = settingsSlice.actions;
export default settingsSlice.reducer;
