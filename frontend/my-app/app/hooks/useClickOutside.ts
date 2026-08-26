import { useEffect, useRef } from "react";

export function useClickOutside(handleClickOutside: () => void) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function closeProfileMenu(event: MouseEvent) {
      if (!ref.current?.contains(event.target as Node)) {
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
  }, [handleClickOutside]);

  return ref;
}
