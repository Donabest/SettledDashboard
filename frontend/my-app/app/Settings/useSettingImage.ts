import { useEffect, useState } from "react";
import { fetchSettingImage } from "../services/settingsApi";

export function useSettingImage(
  kind: "profile" | "logo",
  enabled: boolean,
  version: string | number,
) {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [resolvedKey, setResolvedKey] = useState<string | null>(null);
  const requestKey = `${kind}:${version}`;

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
        setResolvedKey(requestKey);
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(cause instanceof Error ? cause.message : "Image could not be retrieved.");
          setResolvedKey(requestKey);
        }
      });

    return () => {
      active = false;
      if (loadedUrl) URL.revokeObjectURL(loadedUrl);
    };
  }, [enabled, kind, version, requestKey]);

  return {
    imageUrl: enabled && resolvedKey === requestKey ? imageUrl : null,
    error: resolvedKey === requestKey ? error : null,
    isLoading: enabled && resolvedKey !== requestKey,
  };
}
