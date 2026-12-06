import { useEffect, useState } from "react";
import { apiRequest } from "../api";
import ItemForm from "./ItemForm";
import ItemTable from "./ItemTable";
import ActivityHistory from "./ActivityHistory";
import ReorderList from "./ReorderList";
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
    <div className="max-w-6xl mx-auto p-4">
      <header className="flex flex-wrap items-center justify-between gap-2 py-4">
        <h1 className="text-2xl font-bold">Warehouse Inventory Dashboard</h1>
        <div className="flex items-center gap-3">
          <span className="text-gray-600">Welcome, {userName}</span>
          <button
            onClick={onLogout}
            className="bg-gray-200 hover:bg-gray-300 rounded px-3 py-1.5 text-sm font-semibold"
          >
            Log out
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
        <div className="bg-white rounded-xl shadow p-5">
          <p className="text-gray-500 text-sm">Total Items</p>
          <p className="text-3xl font-bold">{items.length}</p>
        </div>
        <div className="bg-white rounded-xl shadow p-5">
          <p className="text-gray-500 text-sm">Total Units on Hand</p>
          <p className="text-3xl font-bold">{totalUnits}</p>
        </div>
        <div className="bg-white rounded-xl shadow p-5">
          <p className="text-gray-500 text-sm">Low Stock</p>
          <p
            className={`text-3xl font-bold ${lowStock.length ? "text-red-600" : ""}`}
          >
            {lowStock.length}
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow p-5 mb-4">
        <h2 className="font-bold mb-3">Units by Category</h2>
        {byCategory.length === 0 && (
          <p className="text-gray-500 text-sm">Add items to see the chart.</p>
        )}
        {byCategory.map((c) => (
          <div key={c.category} className="flex items-center gap-3 mb-2">
            <span className="w-32 text-sm text-gray-700">{c.category}</span>
            <div className="flex-1 bg-gray-100 rounded h-5">
              <div
                className="bg-blue-600 h-5 rounded"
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
      </div>

      {message && (
        <p className="mb-3 text-sm font-semibold text-blue-800">{message}</p>
      )}

      <ItemTable
        items={visibleItems}
        stockAmounts={stockAmounts}
        setStockAmounts={setStockAmounts}
        onStock={handleStock}
        onEdit={startEdit}
        onDelete={handleDelete}
      />
      <ActivityHistory refreshKey={activityRefresh} />
    </div>
  );
}
