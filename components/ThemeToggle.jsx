import React, { useEffect, useState } from 'react';

const LIGHT_QUERY = '(prefers-color-scheme: light)';

export default function ThemeToggle() {
    const [theme, setTheme] = useState('dark');
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        const mediaQuery = typeof window.matchMedia === 'function' ? window.matchMedia(LIGHT_QUERY) : null;
        const savedTheme = localStorage.getItem('theme');
        // Dark is the default; only a saved choice or a system light preference overrides it.
        const initialTheme = savedTheme || (mediaQuery && mediaQuery.matches ? 'light' : 'dark');

        setTheme(initialTheme);
        applyTheme(initialTheme);
        setMounted(true);

        if (!mediaQuery) {
            return undefined;
        }

        const handleChange = (e) => {
            if (!localStorage.getItem('theme')) {
                const newTheme = e.matches ? 'light' : 'dark';
                setTheme(newTheme);
                applyTheme(newTheme);
            }
        };

        mediaQuery.addEventListener('change', handleChange);
        return () => mediaQuery.removeEventListener('change', handleChange);
    }, []);

    const applyTheme = (theme) => {
        document.documentElement.setAttribute('data-theme', theme);
    };

    const toggleTheme = () => {
        const newTheme = theme === 'dark' ? 'light' : 'dark';
        setTheme(newTheme);
        applyTheme(newTheme);
        localStorage.setItem('theme', newTheme);
    };

    if (!mounted) {
        return null;
    }

    return (
        <button
            className="themeToggle"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
        >
            {theme === 'dark' ? '🌞' : '🌙'}
        </button>
    );
}
