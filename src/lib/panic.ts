/** Window event that makes KernelPanic take over the screen. */
export const PANIC_EVENT = "5ee5:panic";

/** Crash the "machine": a kernel panic screen, then a reboot into the boot log. */
export function triggerPanic(reason: string) {
  window.dispatchEvent(new CustomEvent(PANIC_EVENT, { detail: reason }));
}

/** True when a key press belongs to a form field rather than the page. */
export function isTyping(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable ||
      ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
  );
}
