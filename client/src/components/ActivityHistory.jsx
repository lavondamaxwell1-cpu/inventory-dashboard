import { useEffect, useState } from "react";
import { apiRequest } from "../api";

export default function ActivityHistory({ refreshKey }) {
  const [activities, setActivities] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadActivity() {
      try {
        const data = await apiRequest("/activity");
        setActivities(data);
        setError("");
      } catch (err) {
        setError(err.message);
      }
    }

    loadActivity();
  }, [refreshKey]);

  function activityLabel(activity) {
    if (activity.type === "in") return `Stock in: +${activity.amount}`;
    if (activity.type === "out") return `Stock out: -${activity.amount}`;
    if (activity.type === "added") return "Item added";
    if (activity.type === "edited") return "Item edited";
    if (activity.type === "deleted") return "Item deleted";
    return activity.type;
  }
async function handleDelete(activity) {
  const confirmed = window.confirm(
    "Delete this activity record? This will not change the item quantity.",
  );
  if (!confirmed) return;

  try {
    await apiRequest(`/activity/${activity._id}`, { method: "DELETE" });
    setActivities((current) =>
      current.filter((item) => item._id !== activity._id),
    );
    setError("");
  } catch (err) {
    setError(err.message);
  }
}
  return (
    <div className="bg-white rounded-xl shadow p-5 mt-4">
      <h2 className="font-bold mb-3">Recent Activity</h2>

      {error && <p className="text-sm font-semibold text-red-600">{error}</p>}

      {!error && activities.length === 0 && (
        <p className="text-gray-500 text-sm">
          No activity yet. Use Stock In or Stock Out and the change will show
          here.
        </p>
      )}

      <ul className="divide-y divide-gray-100">
        {activities.map((activity) => (
          <li
            key={activity._id}
            className="flex items-start justify-between gap-3 py-3"
          >
            <div>
              <p className="font-semibold">
                {activity.itemName}{" "}
                <span className="text-sm font-normal text-gray-500">
                  ({activity.sku})
                </span>
              </p>
              <p className="text-sm text-gray-600">
                {activityLabel(activity)} • {activity.quantityAfter} left
              </p>
            </div>

            <div className="text-right">
              <p className="text-sm text-gray-500 whitespace-nowrap">
                {new Date(activity.createdAt).toLocaleString([], {
                  month: "short",
                  day: "numeric",
                  hour: "numeric",
                  minute: "2-digit",
                })}
              </p>
              <button
                type="button"
                onClick={() => handleDelete(activity)}
                className="mt-1 text-sm font-semibold text-red-600 hover:text-red-800"
              >
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

// What this does: this separate component asks the server for your activity records and displays them newest first. 