import { useEffect, useRef, useState } from "react";
import JsBarcode from "jsbarcode";

function Barcode({ value }) {
  const svgRef = useRef(null);

  useEffect(() => {
    if (svgRef.current) {
      JsBarcode(svgRef.current, value, {
        format: "CODE128",
        displayValue: true,
        height: 48,
        width: 2,
        margin: 0,
        fontSize: 14,
      });
    }
  }, [value]);

  return <svg ref={svgRef} className="mx-auto max-w-full" />;
}

export default function BarcodeLabels({ items, onClose }) {
  const [copies, setCopies] = useState({});

  function getCopies(itemId) {
    const count = Number(copies[itemId] || 1);
    return Math.max(1, Math.min(500, count));
  }

  const labels = items.flatMap((item) =>
    Array.from({ length: getCopies(item._id) }, (_, index) => ({
      item,
      key: `${item._id}-${index}`,
    })),
  );

  return (
    <section
      id="barcode-labels"
      className="bg-white rounded-2xl shadow-sm ring-1 ring-black/5 p-5 mb-4"
    >
      <div className="no-print flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="font-extrabold text-slate-900">Barcode Labels</h2>
          <p className="text-sm text-gray-500">
            {labels.length} label{labels.length === 1 ? "" : "s"} ready to
            print.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => window.print()}
            className="bg-teal-800 hover:bg-teal-900 text-white font-semibold rounded-xl px-4 py-2 shadow-sm transition"
          >
            Print labels
          </button>
          <button
            onClick={onClose}
            className="bg-gray-200 hover:bg-gray-300 rounded-xl px-4 py-2 font-semibold transition"
          >
            Close
          </button>
        </div>
      </div>

      {items.length > 0 && (
        <div className="no-print mb-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {items.map((item) => (
            <label
              key={item._id}
              className="flex items-center justify-between gap-3 rounded-xl bg-[#f4efe6] px-3 py-2"
            >
              <span className="min-w-0">
                <span className="block truncate text-sm font-bold text-slate-900">
                  {item.name}
                </span>
                <span className="block text-xs text-gray-500">{item.sku}</span>
              </span>
              <span className="flex items-center gap-2 text-sm font-semibold">
                Copies
                <input
                  type="number"
                  min="1"
                  max="500"
                  value={copies[item._id] ?? 1}
                  onChange={(e) =>
                    setCopies({ ...copies, [item._id]: e.target.value })
                  }
                  className="w-20 rounded-lg border border-gray-300 bg-white px-2 py-1.5 outline-none focus:border-teal-700 focus:ring-4 focus:ring-teal-700/10"
                />
              </span>
            </label>
          ))}
        </div>
      )}

      {items.length === 0 ? (
        <p className="text-sm text-gray-500">
          No items are showing. Clear the search or category filter first.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {labels.map(({ item, key }) => (
            <div
              key={key}
              className="rounded-xl border-2 border-dashed border-gray-300 p-4 text-center break-inside-avoid"
            >
              <p className="font-extrabold text-slate-900">{item.name}</p>
              <p className="mb-2 text-sm text-gray-500">
                {item.location || "No location set"}
              </p>
              <Barcode value={item.sku} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
