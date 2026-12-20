// Theme handling — canonical two-attribute pattern that the
// dzarlax/design-system bundle expects.
//
//   <html dark-mode>  — force dark (overrides system pref)
//   <html light-mode> — force light (overrides system pref)
//   <html> (no attr)  — follow `prefers-color-scheme`
//
// We always pick one of the two attributes (never "no attr") so that
// DS's `@media (prefers-color-scheme: dark) :root:not([light-mode])`
// fallback never silently overrides the user's manual choice on devices
// whose system pref disagrees with that choice. The lander's style.css
// only listens to `[dark-mode]` (no @media), so eager resolution is
// required for the lander to track theme correctly anyway.

(function () {
    const ROOT = document.documentElement;
    const STORAGE_KEY = 'theme';
    const mqDark = window.matchMedia('(prefers-color-scheme: dark)');

    function applyTheme(theme) {
        if (theme === 'dark') {
            ROOT.setAttribute('dark-mode', '');
            ROOT.removeAttribute('light-mode');
        } else {
            ROOT.setAttribute('light-mode', '');
            ROOT.removeAttribute('dark-mode');
        }
        document.querySelector('.theme-toggle')?.setAttribute('aria-pressed', String(theme === 'dark'));
    }

    function setTheme(theme, persist) {
        applyTheme(theme);
        if (persist) {
            try { localStorage.setItem(STORAGE_KEY, theme); } catch (_) {}
        }
    }

    function resolveInitial() {
        let stored = null;
        try { stored = localStorage.getItem(STORAGE_KEY); } catch (_) {}
        if (stored === 'dark' || stored === 'light') return stored;
        return mqDark.matches ? 'dark' : 'light';
    }

    function initTheme() {
        // The pre-paint script in <head> has already set one of the two
        // attributes. Re-apply to make sure the toggle button class is
        // in sync, then wire up the click handler.
        const initial = resolveInitial();
        applyTheme(initial);

        const themeToggle = document.querySelector('.theme-toggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', function () {
                const isDark = ROOT.hasAttribute('dark-mode');
                setTheme(isDark ? 'light' : 'dark', true);
            });
        }

        // If the user hasn't set a manual preference, follow live system changes.
        mqDark.addEventListener('change', function (e) {
            let stored = null;
            try { stored = localStorage.getItem(STORAGE_KEY); } catch (_) {}
            if (stored === 'dark' || stored === 'light') return;
            applyTheme(e.matches ? 'dark' : 'light');
        });
    }

    document.addEventListener('DOMContentLoaded', initTheme);
    window.addEventListener('pageshow', event => {
        if (event.persisted) applyTheme(resolveInitial());
    });
})();
