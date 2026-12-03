import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { saveSettings, setLocalTheme } from '../store/settingsSlice';

export function useTheme() {
  const dispatch = useAppDispatch();
  const theme = useAppSelector((s) => s.settings.data.theme);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    dispatch(setLocalTheme(next));
    dispatch(saveSettings({ theme: next }));
  };

  return { theme, toggleTheme };
}
