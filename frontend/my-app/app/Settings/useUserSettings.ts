import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useActionFeedback } from "../context/actionFeedback";
import { getUserSettings, updateUserSettings } from "../services/settingsApi";
import type { UserSettingsInput } from "../services/settingsApi";

export const userSettingsQueryKey = ["userSettings"] as const;

export function useUserSettings() {
  const result = useQuery({
    queryKey: userSettingsQueryKey,
    queryFn: getUserSettings,
  });
  return {
    settings: result.data,
    isLoading: result.isPending,
    error: result.error,
  };
}

export function useSaveUserSettings() {
  const queryClient = useQueryClient();
  const { notify } = useActionFeedback();
  const mutation = useMutation({
    mutationFn: (input: UserSettingsInput) => updateUserSettings(input),
    onSuccess: (settings) => {
      queryClient.setQueryData(userSettingsQueryKey, settings);
      notify({ title: "Settings saved", description: "Your preferences have been updated." });
    },
    onError: (error) => {
      notify({ tone: "error", title: "Couldn't save settings", description: error instanceof Error ? error.message : "Please try again." });
    },
  });
  return { saveSettings: mutation.mutateAsync, isSaving: mutation.isPending };
}
