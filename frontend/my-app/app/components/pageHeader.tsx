import Button from "./button";
import Link from "next/link";

type pageHeaderProps = {
  title: string;
  currentPage: string;
  desc: string;
  btnName?: string;
  btnHref?: string;
  change?: () => void;
};

function pageHeader({
  title,
  currentPage,
  desc,
  btnName,
  btnHref,
  change,
}: pageHeaderProps) {
  return (
    <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-end">
      <div>
        <p className="font-unbounded text-[10px] font-bold uppercase tracking-wider text-sky-400">
          {title}
        </p>
        <h1 className="mt-2 text-2xl font-semibold text-white sm:text-3xl">
          {currentPage}
        </h1>
        <p className="mt-2 text-sm text-muted">{desc}</p>
      </div>
      {btnName &&
        (btnHref ? (
          <Link href={btnHref}>
            <Button>{btnName}</Button>
          </Link>
        ) : (
          <Button change={change}>{btnName}</Button>
        ))}
    </div>
  );
}

export default pageHeader;
