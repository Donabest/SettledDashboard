import { useQuery } from "@tanstack/react-query";
import { getReport, type ReportRange } from "../services/reportApi";

export function useReport(range: ReportRange = {}) {
  const result = useQuery({
    queryKey: ["report", range.startDate ?? "", range.endDate ?? ""],
    queryFn: () => getReport(range),
  });

  return {
    report: result.data?.data,
    isLoading: result.isPending,
    error: result.error,
  };
}
