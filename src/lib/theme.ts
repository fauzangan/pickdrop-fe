export type Theme = "light" | "dark";

export const THEME_STORAGE_KEY = "pd-theme";

// Render-blocking script injected at the top of <body> in the root layout. It
// applies the persisted (or, if none, the system) theme to <html> BEFORE first
// paint — avoiding a flash of the wrong theme on load.
export const themeInitScript = `(function(){try{var t=localStorage.getItem('${THEME_STORAGE_KEY}');var d=t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.toggle('dark',d);}catch(e){}})();`;
