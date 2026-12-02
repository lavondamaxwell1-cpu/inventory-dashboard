// components/ItemForm.jsx — the add/edit form. It doesn't own anything; the dashboard hands it the form values and what to do on save (that's props at work):


export default function ItemForm({
  form,
  setForm,
  editingId,
  onSave,
  onCancel,
}) {
  const inputCls = "w-full border border-gray-300 rounded px-3 py-2 bg-white";

  return (
    <div className="bg-white rounded-xl shadow p-5 mb-4">
      <h2 className="font-bold mb-3">{editingId ? "Edit Item" : "Add Item"}</h2>
      <form onSubmit={onSave} className="grid grid-cols-2 md:grid-cols-3 gap-3">
        <input
          className={inputCls}
          placeholder="Item name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          required
        />
        <input
          className={inputCls}
          placeholder="SKU"
          value={form.sku}
          onChange={(e) => setForm({ ...form, sku: e.target.value })}
          required
        />
        <input
          className={inputCls}
          placeholder="Category"
          value={form.category}
          onChange={(e) => setForm({ ...form, category: e.target.value })}
        />
        <input
          className={inputCls}
          type="number"
          min="0"
          placeholder="Quantity"
          value={form.quantity}
          onChange={(e) => setForm({ ...form, quantity: e.target.value })}
        />
        <input
          className={inputCls}
          type="number"
          min="0"
          placeholder="Reorder point"
          value={form.reorderPoint}
          onChange={(e) => setForm({ ...form, reorderPoint: e.target.value })}
        />
        <input
          className={inputCls}
          placeholder="Location / bin"
          value={form.location}
          onChange={(e) => setForm({ ...form, location: e.target.value })}
        />
        <div className="col-span-2 md:col-span-3 flex gap-2">
          <button className="bg-blue-700 hover:bg-blue-800 text-white font-semibold rounded px-4 py-2">
            {editingId ? "Save Changes" : "Add Item"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={onCancel}
              className="bg-gray-200 hover:bg-gray-300 rounded px-4 py-2 font-semibold"
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

