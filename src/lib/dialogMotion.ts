/* Cross-browser native <dialog> entry/exit helper.
 * Native Chromium honors `overlay` + `transition-behavior: allow-discrete`.
 * Safari/WKWebView and Firefox need the `[data-closing]` fallback before `.close()`.
 */

let supportsDisplayTransition: boolean | undefined;

export function canTransitionDisplay(): boolean {
  if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
  if (
    typeof window === "undefined" ||
    !window.CSS?.supports?.("transition-behavior", "allow-discrete") ||
    !document.body
  ) {
    return false;
  }
  const probe = document.createElement("div");
  probe.style.cssText =
    "transition: display 1s allow-discrete !important; display: block;";
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = "none";
  supportsDisplayTransition = getComputedStyle(probe).display === "block";
  probe.remove();
  return supportsDisplayTransition;
}

export function supportsTopLayerExit(): boolean {
  return (
    typeof window !== "undefined" &&
    Boolean(window.CSS?.supports?.("overlay", "auto")) &&
    canTransitionDisplay()
  );
}

export function cancelDialogClose(dialog: HTMLDialogElement | null): void {
  dialog?.removeAttribute("data-closing");
}

export function closeDialogAnimated(
  dialog: HTMLDialogElement | null,
  onAfterClose?: () => void,
): void {
  if (!dialog) {
    onAfterClose?.();
    return;
  }
  if (!dialog.open) {
    dialog.removeAttribute("data-closing");
    onAfterClose?.();
    return;
  }

  if (supportsTopLayerExit()) {
    dialog.removeAttribute("data-closing");
    dialog.close();
    onAfterClose?.();
    return;
  }

  if (dialog.hasAttribute("data-closing")) return;
  dialog.setAttribute("data-closing", "");

  const animations =
    typeof dialog.getAnimations === "function"
      ? dialog.getAnimations({ subtree: true })
      : [];

  const finish = () => {
    if (!dialog.hasAttribute("data-closing")) return;
    dialog.removeAttribute("data-closing");
    if (dialog.open) dialog.close();
    onAfterClose?.();
  };

  if (animations.length === 0) {
    window.setTimeout(finish, 0);
    return;
  }

  void Promise.race([
    Promise.allSettled(animations.map((a) => a.finished)),
    new Promise<void>((resolve) => window.setTimeout(resolve, 260)),
  ]).then(finish);
}

export function isPointerOutsideDialog(
  e: { clientX: number; clientY: number },
  dialog: HTMLDialogElement,
): boolean {
  const r = dialog.getBoundingClientRect();
  return (
    e.clientX < r.left ||
    e.clientX > r.right ||
    e.clientY < r.top ||
    e.clientY > r.bottom
  );
}
