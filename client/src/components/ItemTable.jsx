// . components/ItemTable.jsx — the table with the stock buttons and the low-stock badge:

export default function ItemTable({
  items,
  stockAmounts,
  setStockAmounts,
  onStock,
  onEdit,
  onDelete,
  onPrintLabel,
}) {
  return (
    <div className="bg-white rounded-xl shadow overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-gray-100 text-left">
            <th className="p-3">Item</th>
            <th className="p-3">SKU</th>
            <th className="p-3">Category</th>
            <th className="p-3">Location</th>
            <th className="p-3">Qty</th>
            <th className="p-3">Status</th>
            <th className="p-3">Stock In / Out</th>
            <th className="p-3">Actions</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => {
            const low = item.quantity <= item.reorderPoint;
            return (
              <tr key={item._id} className="border-t">
                <td className="p-3 font-semibold">{item.name}</td>
                <td className="p-3">{item.sku}</td>
                <td className="p-3">{item.category}</td>
                <td className="p-3">{item.location}</td>
                <td className={`p-3 font-bold ${low ? "text-red-600" : ""}`}>
                  {item.quantity}
                </td>
                <td className="p-3">
                  {low ? (
                    <span className="bg-red-100 text-red-700 font-semibold rounded px-2 py-0.5">
                      Low stock
                    </span>
                  ) : (
                    <span className="bg-green-100 text-green-700 font-semibold rounded px-2 py-0.5">
                      In stock
                    </span>
                  )}
                </td>
                <td className="p-3">
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      min="1"
                      className="w-16 border border-gray-300 rounded px-2 py-1"
                      value={stockAmounts[item._id] ?? 1}
                      onChange={(e) =>
                        setStockAmounts({
                          ...stockAmounts,
                          [item._id]: e.target.value,
                        })
                      }
                    />
                    <button
                      className="bg-green-600 hover:bg-green-700 text-white rounded px-2 py-1 font-semibold"
                      onClick={() => onStock(item._id, "in")}
                    >
                      In
                    </button>
                    <button
                      className="bg-orange-500 hover:bg-orange-600 text-white rounded px-2 py-1 font-semibold"
                      onClick={() => onStock(item._id, "out")}
                    >
                      Out
                    </button>
                  </div>
                </td>
                <td className="p-3">
                  <div className="flex gap-1">
                    <button
                      className="bg-amber-400 hover:bg-amber-300 text-[#123332] rounded px-2 py-1 font-semibold"
                      onClick={() => onPrintLabel(item)}
                    >
                      Label
                    </button>
                    <button
                      className="bg-gray-200 hover:bg-gray-300 rounded px-2 py-1 font-semibold"
                      onClick={() => onEdit(item)}
                    >
                      Edit
                    </button>
                    <button
                      className="bg-red-600 hover:bg-red-700 text-white rounded px-2 py-1 font-semibold"
                      onClick={() => onDelete(item._id)}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
          {items.length === 0 && (
            <tr>
              <td colSpan="8" className="p-4 text-center text-gray-500">
                No items yet — add your first one above.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}