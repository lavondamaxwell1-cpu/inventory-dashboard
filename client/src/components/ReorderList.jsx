export default function ReorderList({ items }) {
  const reorderItems = items
    .filter((item) => item.quantity <= item.reorderPoint)
    .sort(
      (a, b) => a.quantity - a.reorderPoint - (b.quantity - b.reorderPoint),
    );

  return (
    <div className="bg-white rounded-xl shadow p-5 mb-4 border-l-4 border-amber-500">
      <div className="flex items-center justify-between gap-3 mb-3">
        <h2 className="font-bold">Reorder List</h2>
        <span
          className={
            reorderItems.length
              ? "bg-red-100 text-red-700 font-semibold rounded-full px-2.5 py-1 text-xs"
              : "bg-green-100 text-green-700 font-semibold rounded-full px-2.5 py-1 text-xs"
          }
        >
          {reorderItems.length} item{reorderItems.length === 1 ? "" : "s"} to
          reorder
        </span>
      </div>

      {reorderItems.length === 0 && (
        <p className="text-gray-500 text-sm">
          All stocked up. No items are at or below their reorder point.
        </p>
      )}

      <ul className="divide-y divide-gray-100">
        {reorderItems.map((item) => {
          const orderAtLeast = item.reorderPoint - item.quantity + 1;

          return (
            <li
              key={item._id}
              className="flex flex-wrap items-start justify-between gap-3 py-3"
            >
              <div>
                <p className="font-semibold">
                  {item.name}{" "}
                  <span className="text-sm font-normal text-gray-500">
                    ({item.sku})
                  </span>
                </p>
                <p className="text-sm text-gray-600">
                  {item.location || "No location set"} • {item.quantity} on hand
                  • reorder point {item.reorderPoint}
                </p>
              </div>

              <p className="bg-amber-100 text-amber-800 font-semibold rounded px-2.5 py-1 text-sm">
                Order at least {orderAtLeast}
              </p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
