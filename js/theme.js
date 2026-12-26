/**
 * This file handles the dark/light mode toggle shared by every page.
 */

//------------------------------ DATA BELOW ------------------------------//

const themeToggleButton = document.getElementById("themeToggleButton");
const themeToggleIcon = document.getElementById("themeToggleIcon");
const systemDarkMode = window.matchMedia("(prefers-color-scheme: dark)");

//------------------------------ FUNCTIONS BELOW ------------------------------//

/**
 * Shows the icon for the current theme and makes the toggle button work.
 */
export function bindThemeToggle() {
    updateThemeIcon();
    themeToggleButton.addEventListener("click", toggleTheme);
    systemDarkMode.addEventListener("change", updateThemeIcon);
    // The back button can restore an old copy of the page, from before the theme was swapped on the other one
    window.addEventListener("pageshow", loadTheme);
}

/**
 * Applies the saved theme, or the system theme if nothing was saved.
 */
function loadTheme() {
    document.documentElement.style.colorScheme = localStorage.getItem("theme") ?? "";
    updateThemeIcon();
}

/**
 * Gets the current theme. The system theme is used until the first swap.
 * 
 * @returns {string} "dark" or "light".
 */
function getTheme() {
    return document.documentElement.style.colorScheme || (systemDarkMode.matches ? "dark" : "light");
}

/**
 * Shows a sun in dark mode and a moon in light mode.
 */
function updateThemeIcon() {
    themeToggleIcon.className = `fa-solid ${getTheme() === "dark" ? "fa-sun" : "fa-moon"}`;
}

/**
 * Swaps between dark and light mode and saves the choice.
 */
function toggleTheme() {
    const theme = getTheme() === "dark" ? "light" : "dark";
    document.documentElement.style.colorScheme = theme;
    localStorage.setItem("theme", theme);
    updateThemeIcon();
}
