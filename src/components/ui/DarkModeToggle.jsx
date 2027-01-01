import { useState, useEffect } from 'preact/hooks';
import { Sun, Moon } from 'lucide-preact';

const STORAGE_KEY = 'bioeng-theme';
const LEGACY_KEY = 'bio' + 'ai-theme';

function readStoredOverride() {
    try {
        const stored = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_KEY);
        if (stored === 'dark' || stored === 'light') return stored;
    } catch {}
    return null;
}

function getSystemScheme() {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function syncDocumentScheme(override) {
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) {
        meta.content = override || 'light dark';
    }
    const resolved = override || getSystemScheme();
    if (resolved === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
    } else {
        document.documentElement.removeAttribute('data-theme');
    }
    return resolved;
}

export default function DarkModeToggle() {
    const [theme, setTheme] = useState('light');
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        const initialResolved = syncDocumentScheme(readStoredOverride());
        setTheme(initialResolved);

        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        const handleSystemChange = () => {
            // Do not clear a stored override when the OS switches to match it
            if (!readStoredOverride()) {
                setTheme(syncDocumentScheme(null));
            }
        };

        const handleStorage = (e) => {
            if (e.key === STORAGE_KEY || e.key === LEGACY_KEY || e.key === null) {
                setTheme(syncDocumentScheme(readStoredOverride()));
            }
        };

        mediaQuery.addEventListener('change', handleSystemChange);
        window.addEventListener('storage', handleStorage);
        return () => {
            mediaQuery.removeEventListener('change', handleSystemChange);
            window.removeEventListener('storage', handleStorage);
        };
    }, []);

    const toggleTheme = () => {
        const target = theme === 'light' ? 'dark' : 'light';
        const system = getSystemScheme();
        let nextOverride = null;

        try {
            if (target === system) {
                // Undo the override so the site follows the OS preference again
                localStorage.removeItem(STORAGE_KEY);
                localStorage.removeItem(LEGACY_KEY);
                nextOverride = null;
            } else {
                localStorage.setItem(STORAGE_KEY, target);
                localStorage.removeItem(LEGACY_KEY);
                nextOverride = target;
            }
        } catch {
            nextOverride = target === system ? null : target;
        }

        setTheme(syncDocumentScheme(nextOverride));
    };

    // Prevent hydration mismatch by rendering a placeholder until mounted
    if (!mounted) {
        return <div class="w-9 h-9" />;
    }

    return (
        <button
            type="button"
            onClick={toggleTheme}
            class="theme-toggle-btn relative w-9 h-9 flex items-center justify-center rounded-full hover:bg-surface-alt transition-colors focus:outline-none focus:ring-2 focus:ring-primary"
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            title={`${theme === 'light' ? 'Dark' : 'Light'} mode`}
        >
            {theme === 'light' ? (
                <Moon size={18} class="text-text-secondary hover:text-primary transition-colors" />
            ) : (
                <Sun size={18} class="text-accent hover:text-accent-light transition-colors" />
            )}
        </button>
    );
}
