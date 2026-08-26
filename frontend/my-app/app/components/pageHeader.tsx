import Button from "./button";

type pageHeaderProps = {
  title: string;
  currentPage: string;
  desc: string;
  btnName?: string;
};

function pageHeader({ title, currentPage, desc, btnName }: pageHeaderProps) {
  return (
    <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
      <div>
        <p className="font-unbounded text-[10px] font-bold uppercase tracking-wider text-sky-400">
          {title}
        </p>
        <h1 className="mt-2 text-3xl font-semibold text-white">
          {currentPage}
        </h1>
        <p className="mt-2 text-sm text-muted">{desc}</p>
      </div>
      {btnName && <Button>{btnName}</Button>}
    </div>
  );
}

export default pageHeader;
