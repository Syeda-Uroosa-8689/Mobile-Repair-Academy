import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../services/api.js';

const SettingsContext = createContext(null);
export const useSettings = () => useContext(SettingsContext);

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(null);
  const refresh = useCallback(async () => {
    try {
      const { data } = await api.get('/settings');
      setSettings(data.settings);
      return data.settings;
    } catch {
      return null;
    }
  }, []);
  useEffect(() => { refresh(); }, [refresh]);
  return <SettingsContext.Provider value={{ settings, refresh, setSettings }}>{children}</SettingsContext.Provider>;
}
