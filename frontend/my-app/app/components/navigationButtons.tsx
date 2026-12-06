import { usePathname, useRouter, useSearchParams } from "next/navigation";

type metaType =
  | {
      limit: number;
      page: number;
      total: number;
      totalPages: number;
    }
  | undefined;

type props = {
  meta: metaType;
  showViewAll: boolean;
  page: number;
  isFetching: boolean;
  path: string;
};
function NavigationButton({
  meta,
  showViewAll,
  page,
  isFetching,
  path,
}: props) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  function goToPage(next: number) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(next));
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  }

  return (
    <>
      {meta && !showViewAll && meta.totalPages > 1 && (
        <div className="flex flex-col gap-3 border-t border-border px-3 py-3 text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <span>
            Page {meta.page} of {meta.totalPages} · {meta.total} {path}
          </span>
          <div className="flex gap-2 self-end sm:self-auto">
            <button
              onClick={() => goToPage(page - 1)}
              disabled={page <= 1 || isFetching}
              className="border border-border px-3 py-1.5 transition-colors hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>
            <button
              onClick={() => goToPage(page + 1)}
              disabled={page >= meta.totalPages || isFetching}
              className="border border-border px-3 py-1.5 transition-colors hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export default NavigationButton;
