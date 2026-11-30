import { useEffect, useRef } from "react";

export function useClickOutside(
  handleClickOutside: () => void,
  enabled = true,
  additionalRef?: { readonly current: HTMLElement | null },
) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!enabled) return;

    function closeProfileMenu(event: MouseEvent) {
      const target = event.target as Node;
      if (
        !ref.current?.contains(target) &&
        !additionalRef?.current?.contains(target)
      ) {
        handleClickOutside();
      }
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") handleClickOutside();
    }

    document.addEventListener("mousedown", closeProfileMenu);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("mousedown", closeProfileMenu);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [handleClickOutside, enabled, additionalRef]);

  return ref;
}
