import React, { useState, useEffect } from 'react';
import {
  Boxes,
  Plus,
  AlertTriangle,
  RefreshCw,
  Edit2,
  Trash2,
  X,
  CheckCircle2,
  TrendingDown,
  Scale
} from 'lucide-react';
import { api } from '../../services/api.js';
import { Ingredient } from '../../types/index.js';
import { formatCurrency } from '../../utils/formatters.js';

export const AdminIngredientsPage: React.FC = () => {
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingIngredient, setEditingIngredient] = useState<Ingredient | null>(null);

  // Restock Modal
  const [restockModalItem, setRestockModalItem] = useState<Ingredient | null>(null);
  const [restockAmount, setRestockAmount] = useState<string>('1000');

  // Form State
  const [formName, setFormName] = useState('');
  const [formStock, setFormStock] = useState('');
  const [formMinStock, setFormMinStock] = useState('');
  const [formUnit, setFormUnit] = useState('gram');
  const [formCostPerUnit, setFormCostPerUnit] = useState('');

  const fetchIngredients = async () => {
    try {
      const res = await api.getIngredients();
      if (res.success && res.data) {
        setIngredients(res.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIngredients();
  }, []);

  const handleOpenCreate = () => {
    setEditingIngredient(null);
    setFormName('');
    setFormStock('5000');
    setFormMinStock('1000');
    setFormUnit('gram');
    setFormCostPerUnit('120');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (ing: Ingredient) => {
    setEditingIngredient(ing);
    setFormName(ing.name);
    setFormStock(String(ing.stock));
    setFormMinStock(String(ing.minStock ?? ing.minimumStock ?? 0));
    setFormUnit(ing.unit);
    setFormCostPerUnit(String(ing.costPerUnit || 0));
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName) return;

    const payload = {
      name: formName,
      stock: Number(formStock),
      minStock: Number(formMinStock),
      minimumStock: Number(formMinStock),
      unit: formUnit as any,
      costPerUnit: Number(formCostPerUnit),
    };

    if (editingIngredient) {
      await api.updateIngredient(editingIngredient.id, payload);
    } else {
      await api.createIngredient(payload);
    }

    setIsModalOpen(false);
    fetchIngredients();
  };

  const handleExecuteRestock = async () => {
    if (!restockModalItem || !restockAmount) return;
    const addQty = Number(restockAmount);
    const newStock = restockModalItem.stock + addQty;

    await api.updateIngredient(restockModalItem.id, { stock: newStock });
    setRestockModalItem(null);
    fetchIngredients();
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Yakin ingin menghapus bahan baku ini?')) {
      await api.deleteIngredient(id);
      fetchIngredients();
    }
  };

  const lowStockItems = ingredients.filter((i) => i.stock <= i.minStock);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-serif font-bold text-2xl text-amber-100">
            Inventori & Bahan Baku Cafe
          </h2>
          <p className="text-xs sm:text-sm text-stone-400">
            Sistem pengawasan stok riil dan otomatisasi resep per porsi
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-xs flex items-center gap-2 shadow-lg shadow-amber-600/20 transition-all"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>Tambah Bahan Baku</span>
        </button>
      </div>

      {/* Low Stock Warning Banner */}
      {lowStockItems.length > 0 && (
        <div className="p-4 rounded-2xl bg-rose-950/40 border border-rose-800/60 flex items-center justify-between shadow-lg">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-rose-500/20 text-rose-400 flex-shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-rose-200">
                {lowStockItems.length} Bahan Baku Mendekati Habis
              </h4>
              <p className="text-xs text-stone-400">
                {lowStockItems.map((i) => i.name).join(', ')} telah menyentuh batas minimum.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Ingredients Table Card */}
      <div className="p-5 rounded-2xl bg-stone-900 border border-stone-800 shadow-md">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-stone-800 text-stone-400 font-bold uppercase tracking-wider">
                <th className="pb-3 px-3">Nama Bahan Baku</th>
                <th className="pb-3 px-3">Stok Saat Ini</th>
                <th className="pb-3 px-3">Batas Minimum</th>
                <th className="pb-3 px-3">Status Inventori</th>
                <th className="pb-3 px-3">Estimasi HPP Satuan</th>
                <th className="pb-3 px-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-800/60">
              {ingredients.map((ing) => {
                const isLow = ing.stock <= ing.minStock;
                const stockPercentage = Math.min(100, Math.round((ing.stock / (ing.minStock * 2.5)) * 100));

                return (
                  <tr key={ing.id} className="hover:bg-stone-800/40 transition-colors">
                    <td className="py-3.5 px-3">
                      <div className="font-bold text-stone-100 text-sm">{ing.name}</div>
                      <span className="text-[11px] text-stone-400 font-mono">Satuan: {ing.unit}</span>
                    </td>

                    <td className="py-3.5 px-3 font-mono font-extrabold text-sm text-amber-200">
                      {ing.stock.toLocaleString('id-ID')} {ing.unit}
                    </td>

                    <td className="py-3.5 px-3 font-mono text-stone-400">
                      {ing.minStock.toLocaleString('id-ID')} {ing.unit}
                    </td>

                    <td className="py-3.5 px-3 w-48">
                      <div className="space-y-1">
                        <div className="flex justify-between text-[10px]">
                          <span className={isLow ? 'text-rose-400 font-bold' : 'text-emerald-400 font-bold'}>
                            {isLow ? 'Kritis (Perlu Restock)' : 'Aman'}
                          </span>
                          <span className="text-stone-400">{stockPercentage}%</span>
                        </div>
                        <div className="h-2 rounded-full bg-stone-800 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${
                              isLow ? 'bg-rose-500' : 'bg-emerald-500'
                            }`}
                            style={{ width: `${stockPercentage}%` }}
                          />
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-3 font-mono text-stone-300">
                      {formatCurrency(ing.costPerUnit || 0)} / {ing.unit}
                    </td>

                    <td className="py-3.5 px-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => {
                            setRestockModalItem(ing);
                            setRestockAmount('1000');
                          }}
                          className="px-2.5 py-1 rounded-lg bg-amber-600/20 hover:bg-amber-600/30 border border-amber-600/50 text-amber-300 font-bold text-xs transition-colors"
                        >
                          + Restock
                        </button>
                        <button
                          onClick={() => handleOpenEdit(ing)}
                          className="p-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 transition-colors"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(ing.id)}
                          className="p-1.5 rounded-lg bg-stone-800 hover:bg-rose-950 hover:text-rose-400 text-stone-400 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* QUICK RESTOCK MODAL */}
      {restockModalItem && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-stone-900 border border-stone-800 rounded-3xl max-w-sm w-full p-5 text-stone-100 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-800">
              <div>
                <h3 className="font-serif font-bold text-base text-amber-100">Restock Bahan Baku</h3>
                <p className="text-xs text-stone-400">{restockModalItem.name}</p>
              </div>
              <button
                onClick={() => setRestockModalItem(null)}
                className="p-1.5 rounded-lg bg-stone-800 text-stone-400 hover:text-stone-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-xl bg-stone-800/60 border border-stone-700/60 flex justify-between">
                <span>Stok Saat Ini:</span>
                <span className="font-mono font-bold text-amber-300">
                  {restockModalItem.stock} {restockModalItem.unit}
                </span>
              </div>

              <div>
                <label className="font-bold text-stone-300 block mb-1">
                  Jumlah Tambahan ({restockModalItem.unit})
                </label>
                <input
                  type="number"
                  value={restockAmount}
                  onChange={(e) => setRestockAmount(e.target.value)}
                  placeholder="Contoh: 1000"
                  className="w-full p-2.5 bg-stone-800 rounded-xl border border-stone-700 text-stone-100 font-mono text-base font-bold focus:outline-none focus:border-amber-500"
                />
              </div>

              {/* Quick Presets */}
              <div className="flex gap-2">
                {[500, 1000, 2000, 5000].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setRestockAmount(String(amt))}
                    className="flex-1 py-1 rounded-lg bg-stone-800 hover:bg-stone-700 font-mono text-[11px] text-amber-200 border border-stone-700"
                  >
                    +{amt}
                  </button>
                ))}
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRestockModalItem(null)}
                  className="px-3.5 py-2 rounded-xl bg-stone-800 text-stone-300 font-bold hover:bg-stone-700"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleExecuteRestock}
                  className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-stone-950 font-extrabold"
                >
                  Konfirmasi Restock
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CREATE / EDIT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-stone-900 border border-stone-800 rounded-3xl max-w-md w-full p-5 text-stone-100 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-800">
              <h3 className="font-serif font-bold text-base text-amber-100">
                {editingIngredient ? 'Edit Bahan Baku' : 'Tambah Bahan Baku Baru'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg bg-stone-800 text-stone-400 hover:text-stone-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3.5 text-xs">
              <div>
                <label className="font-bold text-stone-300 block mb-1">Nama Bahan Baku</label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="Contoh: Biji Kopi Arabica House Blend"
                  className="w-full p-2.5 bg-stone-800 rounded-xl border border-stone-700 text-stone-100 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-stone-300 block mb-1">Satuan Pengukuran</label>
                  <select
                    value={formUnit}
                    onChange={(e) => setFormUnit(e.target.value)}
                    className="w-full p-2.5 bg-stone-800 rounded-xl border border-stone-700 text-stone-100 focus:outline-none focus:border-amber-500"
                  >
                    <option value="gram">gram (g)</option>
                    <option value="ml">mililiter (ml)</option>
                    <option value="pcs">pcs / butir / slice</option>
                    <option value="kg">kilogram (kg)</option>
                    <option value="liter">liter (L)</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-stone-300 block mb-1">Estimasi HPP per Unit (Rp)</label>
                  <input
                    type="number"
                    value={formCostPerUnit}
                    onChange={(e) => setFormCostPerUnit(e.target.value)}
                    placeholder="120"
                    className="w-full p-2.5 bg-stone-800 rounded-xl border border-stone-700 text-stone-100 font-mono focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-stone-300 block mb-1">Stok Awal</label>
                  <input
                    type="number"
                    required
                    value={formStock}
                    onChange={(e) => setFormStock(e.target.value)}
                    placeholder="5000"
                    className="w-full p-2.5 bg-stone-800 rounded-xl border border-stone-700 text-stone-100 font-mono focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="font-bold text-stone-300 block mb-1">Batas Minimum Peringatan</label>
                  <input
                    type="number"
                    required
                    value={formMinStock}
                    onChange={(e) => setFormMinStock(e.target.value)}
                    placeholder="1000"
                    className="w-full p-2.5 bg-stone-800 rounded-xl border border-stone-700 text-stone-100 font-mono focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3.5 py-2 rounded-xl bg-stone-800 text-stone-300 font-bold hover:bg-stone-700"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-stone-950 font-extrabold"
                >
                  Simpan Bahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
