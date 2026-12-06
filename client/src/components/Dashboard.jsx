import { useEffect, useState } from "react";
import { apiRequest } from "../api";
import ItemForm from "./ItemForm";
import ItemTable from "./ItemTable";
import ActivityHistory from "./ActivityHistory";
import ReorderList from "./ReorderList";
import BarcodeLabels from "./BarcodeLabels";
const emptyForm = {
  name: "",
  sku: "",
  category: "General",
  quantity: 0,
  reorderPoint: 5,
  location: "",
};

export default function Dashboard({ userName, onLogout }) {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [stockAmounts, setStockAmounts] = useState({});
  const [message, setMessage] = useState("");
  const [activityRefresh, setActivityRefresh] = useState(0);
  const [showLabels, setShowLabels] = useState(false);
  const [labelItem, setLabelItem] = useState(null);

  function printOneLabel(item) {
    setLabelItem(item);
    setShowLabels(true);
    setTimeout(() => {
      document
        .getElementById("barcode-labels")
        ?.scrollIntoView({ behavior: "smooth" });
    }, 50);
  }
  async function loadItems() {
    try {
      const data = await apiRequest("/items");
      setItems(data);
    } catch (err) {
      setMessage(err.message);
    }
  }

  useEffect(() => {
    loadItems();
  }, []);

  async function handleSaveItem(e) {
    e.preventDefault();
    setMessage("");
    try {
      const payload = {
        ...form,
        quantity: Number(form.quantity),
        reorderPoint: Number(form.reorderPoint),
      };
      if (editingId) {
        await apiRequest(`/items/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        setMessage("Item updated");
      } else {
        await apiRequest("/items", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setMessage("Item added");
      }
      setForm(emptyForm);
      setEditingId(null);
      loadItems();
    } catch (err) {
      setMessage(err.message);
    }
  }

  function startEdit(item) {
    setEditingId(item._id);
    setForm({
      name: item.name,
      sku: item.sku,
      category: item.category,
      quantity: item.quantity,
      reorderPoint: item.reorderPoint,
      location: item.location || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(emptyForm);
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this item?")) return;
    await apiRequest(`/items/${id}`, { method: "DELETE" });
    loadItems();
  }

  async function handleStock(id, type) {
    const amount = Number(stockAmounts[id] || 1);
    if (!amount || amount < 1) return;
    setMessage("");
    try {
      await apiRequest(`/items/${id}/stock`, {
        method: "PATCH",
        body: JSON.stringify({ type, amount }),
      });
      loadItems();
      setActivityRefresh((current) => current + 1);
    } catch (err) {
      setMessage(err.message);
    }
  }

  // Dashboard numbers
  const totalUnits = items.reduce((sum, i) => sum + i.quantity, 0);
  const lowStock = items.filter((i) => i.quantity <= i.reorderPoint);
  const categories = [...new Set(items.map((i) => i.category))];
  const byCategory = categories.map((c) => ({
    category: c,
    units: items
      .filter((i) => i.category === c)
      .reduce((s, i) => s + i.quantity, 0),
  }));
  const maxUnits = Math.max(...byCategory.map((c) => c.units), 1);

  const visibleItems = items.filter((i) => {
    const matchesSearch =
      i.name.toLowerCase().includes(search.toLowerCase()) ||
      i.sku.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = !categoryFilter || i.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });
  function exportCsv() {
    if (visibleItems.length === 0) {
      setMessage(
        "No items to export. Clear the search or category filter and try again.",
      );
      return;
    }

    const headers = [
      "Item",
      "SKU",
      "Category",
      "Location",
      "Quantity",
      "Reorder Point",
      "Status",
    ];

    const escapeCsv = (value) =>
      `"${String(value ?? "").replaceAll('"', '""')}"`;

    const rows = visibleItems.map((item) => [
      item.name,
      item.sku,
      item.category,
      item.location || "",
      item.quantity,
      item.reorderPoint,
      item.quantity <= item.reorderPoint ? "Low stock" : "In stock",
    ]);

    const csv = [headers, ...rows]
      .map((row) => row.map(escapeCsv).join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `inventory-report-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);

    setMessage(
      `Exported ${visibleItems.length} item${visibleItems.length === 1 ? "" : "s"} to CSV.`,
    );
  }
  return (
    <div className="mx-auto max-w-6xl p-4 sm:p-6 lg:p-8">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-[#123332] px-6 py-6 text-white shadow-lg">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-amber-300">
            Warehouse
          </p>
          <h1 className="mt-1 text-3xl font-black">Inventory Dashboard</h1>
          <p className="mt-1 text-teal-50/75">
            Track stock, spot low items, and keep counts accurate.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-teal-50/85">Welcome, {userName}</span>
          <button
            onClick={onLogout}
            className="rounded-xl bg-amber-400 px-4 py-2 text-sm font-extrabold text-[#123332] transition hover:bg-amber-300"
          >
            Log out
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
        <div className="bg-white rounded-2xl shadow-sm ring-1 ring-black/5 p-5 border-t-4 border-teal-700">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-gray-500">
            Total Items
          </p>
          <p className="mt-2 text-4xl font-black text-slate-900">
            {items.length}
          </p>
        </div>
        <div className="bg-white rounded-2xl shadow-sm ring-1 ring-black/5 p-5 border-t-4 border-amber-500">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-gray-500">
            Total Units on Hand
          </p>
          <p className="mt-2 text-4xl font-black text-slate-900">
            {totalUnits}
          </p>
        </div>
        <div className="bg-white rounded-2xl shadow-sm ring-1 ring-black/5 p-5 border-t-4 border-red-500">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-gray-500">
            Low Stock
          </p>
          <p
            className={`mt-2 text-4xl font-black ${lowStock.length ? "text-red-600" : "text-slate-900"}`}
          >
            {lowStock.length}
          </p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm ring-1 ring-black/5 p-5 mb-4">
        <h2 className="font-extrabold text-slate-900 mb-3">
          Units by Category
        </h2>
        {byCategory.length === 0 && (
          <p className="text-gray-500 text-sm">Add items to see the chart.</p>
        )}
        {byCategory.map((c) => (
          <div key={c.category} className="flex items-center gap-3 mb-2">
            <span className="w-32 text-sm text-gray-700">{c.category}</span>
            <div className="flex-1 bg-gray-100 rounded h-5">
              <div
                className="bg-teal-700 h-5 rounded"
                style={{ width: `${(c.units / maxUnits) * 100}%` }}
              ></div>
            </div>
            <span className="w-12 text-right text-sm font-semibold">
              {c.units}
            </span>
          </div>
        ))}
      </div>
      <ReorderList items={items} />
      <ItemForm
        form={form}
        setForm={setForm}
        editingId={editingId}
        onSave={handleSaveItem}
        onCancel={cancelEdit}
      />

      <div className="flex flex-wrap gap-3 mb-3">
        <input
          className="w-full max-w-xs border border-gray-300 rounded px-3 py-2 bg-white"
          placeholder="Search by name or SKU"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="border border-gray-300 rounded px-3 py-2 bg-white"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={exportCsv}
          className="bg-teal-800 hover:bg-teal-900 text-white font-semibold rounded px-4 py-2"
        >
          Export CSV
        </button>
        <button
          onClick={() => {
            setLabelItem(null);
            setShowLabels((current) => !current);
          }}
          className="bg-amber-400 hover:bg-amber-300 text-[#123332] font-extrabold rounded-xl px-4 py-2 shadow-sm transition"
        >
          {showLabels && !labelItem ? "Hide labels" : "Print all labels"}
        </button>
      </div>

      {message && (
        <p className="mb-3 text-sm font-semibold text-blue-800">{message}</p>
      )}
      {showLabels && (
        <BarcodeLabels
          items={labelItem ? [labelItem] : visibleItems}
          onClose={() => {
            setShowLabels(false);
            setLabelItem(null);
          }}
        />
      )}
      <ItemTable
        items={visibleItems}
        stockAmounts={stockAmounts}
        setStockAmounts={setStockAmounts}
        onStock={handleStock}
        onEdit={startEdit}
        onDelete={handleDelete}
        onPrintLabel={printOneLabel}
      />
      <ActivityHistory refreshKey={activityRefresh} />
    </div>
  );
}
