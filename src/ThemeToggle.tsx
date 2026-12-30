import {useState, useEffect} from 'react'
import {Monitor, Sun, Moon} from 'lucide-react'

type Theme = 'auto' | 'light' | 'dark';

// Keep the key in sync with the inline script in index.html
const STORAGE_KEY = 'fuelCalculatorTheme';

const options = [
  {value: 'auto', label: 'Auto', Icon: Monitor},
  {value: 'light', label: 'Light', Icon: Sun},
  {value: 'dark', label: 'Dark', Icon: Moon},
] as const;

function loadTheme(): Theme {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved === 'light' || saved === 'dark' ? saved : 'auto';
}

function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(loadTheme);

  useEffect(() => {
    const query = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const isDark = theme === 'dark' || (theme === 'auto' && query.matches);
      const root = document.documentElement;
      root.classList.add('theme-switching');
      root.classList.toggle('dark', isDark);
      void document.body.offsetHeight; // apply the new colors before restoring transitions
      root.classList.remove('theme-switching');
    };
    apply();

    if (theme === 'auto') localStorage.removeItem(STORAGE_KEY);
    else localStorage.setItem(STORAGE_KEY, theme);

    // Follow device theme changes while the page is open
    query.addEventListener('change', apply);
    return () => query.removeEventListener('change', apply);
  }, [theme]);

  return (
    <div role="group" aria-label="Color theme" className="flex gap-1 bg-purple-100 dark:bg-slate-800 p-0.5 rounded-xl">
      {options.map(({value, label, Icon}) => (
        <button
          key={value}
          type="button"
          onClick={() => setTheme(value)}
          aria-pressed={theme === value}
          className={`flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${theme === value
              ? 'bg-white dark:bg-purple-800 text-purple-800 dark:text-white shadow-sm'
              : 'text-purple-700 dark:text-purple-300 hover:bg-purple-200 dark:hover:bg-slate-700'
            }`}
        >
          <Icon className="w-3.5 h-3.5" /> {label}
        </button>
      ))}
    </div>
  );
}

export default ThemeToggle
