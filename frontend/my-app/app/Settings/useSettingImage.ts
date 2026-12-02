import { useEffect, useState } from "react";
import { fetchSettingImage } from "../services/settingsApi";

export function useSettingImage(
  kind: "profile" | "logo",
  enabled: boolean,
  version: string | number,
) {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled) return;
    let active = true;
    let loadedUrl: string | null = null;

    fetchSettingImage(kind)
      .then((url) => {
        if (!active) {
          URL.revokeObjectURL(url);
          return;
        }
        loadedUrl = url;
        setImageUrl(url);
        setError(null);
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(cause instanceof Error ? cause.message : "Image could not be retrieved.");
        }
      });

    return () => {
      active = false;
      if (loadedUrl) URL.revokeObjectURL(loadedUrl);
    };
  }, [enabled, kind, version]);

  return { imageUrl, error };
}
