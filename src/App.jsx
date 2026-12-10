import { useEffect, useState } from 'react';
import Sidebar from './components/Sidebar';

export default function App() {
  const [theme, setTheme] = useState(
    () => localStorage.getItem('laundryflow-theme') ?? 'light',
  );

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('laundryflow-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((currentTheme) => (currentTheme === 'dark' ? 'light' : 'dark'));
  };

  return (
    <div className="min-h-screen bg-background text-heading transition-colors md:flex">
      <Sidebar theme={theme} onToggleTheme={toggleTheme} />
    </div>
  );
}