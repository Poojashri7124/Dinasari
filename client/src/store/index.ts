import { configureStore } from '@reduxjs/toolkit';
import tasksReducer from './tasksSlice';
import activitiesReducer from './activitiesSlice';
import workLogsReducer from './workLogsSlice';
import settingsReducer from './settingsSlice';

export const store = configureStore({
  reducer: {
    tasks: tasksReducer,
    activities: activitiesReducer,
    workLogs: workLogsReducer,
    settings: settingsReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
