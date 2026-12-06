/** sessionStorage key set once the boot sequence has played. */
export const BOOT_KEY = "5ee5-booted";

/**
 * Inlined in <head>, so it runs before first paint: marks <html> with
 * `booting` only on the first home-page load of a session, and never for
 * people who asked for less motion. Without the class the boot overlay stays
 * display:none, so repeat visits (and no-JS) never see a flash of it.
 */
export const BOOT_GATE = `try{if(location.pathname==="/"&&!sessionStorage.getItem("${BOOT_KEY}")&&!matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.classList.add("booting")}catch(e){}`;
