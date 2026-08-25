import { recentActivity } from "../data/dashboard";

function RecentActivity() {
  return (
    <article className="rounded-sm border border-border bg-card p-5">
      <div className="flex items-center justify-between">
        <p className="font-unbounded text-[10px] font-bold uppercase text-muted">
          Recent activity
        </p>
        <button className="text-xs text-primary cursor-pointer hover:underline">
          View all
        </button>
      </div>
      <div className="mt-4 space-y-4">
        {recentActivity.map((activity) => (
          <div key={activity.name} className="flex gap-3">
            <div
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[9px] font-bold text-white ${activity.color}`}
            >
              {activity.initials}
            </div>
            <p className="min-w-0 text-xs leading-5 text-muted">
              <span className="font-medium text-white">{activity.name}</span>{" "}
              {activity.action}
              <span className="block text-[10px] text-muted/70">
                {activity.time}
              </span>
            </p>
          </div>
        ))}
      </div>
    </article>
  );
}

export default RecentActivity;
