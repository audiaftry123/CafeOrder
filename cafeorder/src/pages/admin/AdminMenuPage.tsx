import React, { useState, useEffect } from 'react';
import {
  Coffee,
  Plus,
  Search,
  Edit2,
  Trash2,
  CheckCircle2,
  XCircle,
  Sparkles,
  Flame,
  X,
  Layers,
  Boxes,
  Image,
  DollarSign
} from 'lucide-react';
import { api } from '../../services/api.js';
import { MenuItem, Category, Ingredient, MenuIngredient } from '../../types/index.js';
import { formatCurrency } from '../../utils/formatters.js';

export const AdminMenuPage: React.FC = () => {
  const [menus, setMenus] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCatFilter, setSelectedCatFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMenu, setEditingMenu] = useState<MenuItem | null>(null);

  // Form State
  const [formName, setFormName] = useState('');
  const [formCategoryId, setFormCategoryId] = useState('');
  const [formPrice, setFormPrice] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formImage, setFormImage] = useState('');
  const [formIsAvailable, setFormIsAvailable] = useState(true);
  const [formIsPopular, setFormIsPopular] = useState(false);
  const [formIsRecommended, setFormIsRecommended] = useState(false);
  const [formIngredients, setFormIngredients] = useState<MenuIngredient[]>([]);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [imageUploadError, setImageUploadError] = useState('');
  const [imagePreviewError, setImagePreviewError] = useState('');
  const [formImagePreview, setFormImagePreview] = useState('');

  useEffect(() => {
    return () => {
      if (formImagePreview.startsWith('blob:')) {
        URL.revokeObjectURL(formImagePreview);
      }
    };
  }, [formImagePreview]);

  const fetchData = async () => {
    try {
      const [menuRes, catRes, ingRes] = await Promise.all([
        api.getMenus(),
        api.getCategories(),
        api.getIngredients(),
      ]);
      if (menuRes.success) setMenus(menuRes.data);
      if (catRes.success) setCategories(catRes.data);
      if (ingRes.success) setIngredients(ingRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenCreate = () => {
    setEditingMenu(null);
    setFormName('');
    setFormCategoryId(categories[0]?.id || 'cat-coffee');
    setFormPrice('');
    setFormDescription('');
    setFormImage('');
    setFormImagePreview('');
    setImagePreviewError('');
    setFormIsAvailable(true);
    setFormIsPopular(false);
    setFormIsRecommended(false);
    setFormIngredients([]);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (menu: MenuItem) => {
    setEditingMenu(menu);
    setFormName(menu.name);
    setFormCategoryId(menu.categoryId);
    setFormPrice(String(menu.price));
    setFormDescription(menu.description);
    setFormImage(menu.image);
    setFormImagePreview('');
    setImagePreviewError('');
    setFormIsAvailable(menu.isAvailable);
    setFormIsPopular(!!menu.isPopular);
    setFormIsRecommended(!!menu.isRecommended);
    setFormIngredients(menu.ingredients || []);
    setIsModalOpen(true);
  };

  const handleAddIngredientToRecipe = (ingredientId: string) => {
    const ing = ingredients.find((i) => i.id === ingredientId);
    if (!ing) return;
    if (formIngredients.some((fi) => fi.ingredientId === ingredientId)) return;

    setFormIngredients((prev) => [
      ...prev,
      {
        ingredientId,
        quantity: ing.unit === 'pcs' ? 1 : 20,
        unit: ing.unit,
      },
    ]);
  };

  const handleUpdateRecipeQty = (ingredientId: string, qty: number) => {
    setFormIngredients((prev) =>
      prev.map((item) =>
        item.ingredientId === ingredientId ? { ...item, quantity: Math.max(0.1, qty) } : item
      )
    );
  };

  const handleRemoveRecipeIng = (ingredientId: string) => {
    setFormIngredients((prev) => prev.filter((item) => item.ingredientId !== ingredientId));
  };

  const handleSaveMenu = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName || !formPrice) return;

    const payload = {
      name: formName,
      categoryId: formCategoryId,
      price: Number(formPrice),
      description: formDescription,
      image: formImage,
      isAvailable: formIsAvailable,
      isPopular: formIsPopular,
      isRecommended: formIsRecommended,
      ingredients: formIngredients,
    };

    if (editingMenu) {
      await api.updateMenu(editingMenu.id, payload);
    } else {
      await api.createMenu(payload);
    }

    setIsModalOpen(false);
    fetchData();
  };

  const handleDeleteMenu = async (id: string) => {
    if (window.confirm('Yakin ingin menghapus menu ini?')) {
      await api.deleteMenu(id);
      fetchData();
    }
  };

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setImageUploadError('');
    setIsUploadingImage(true);
    const previewUrl = URL.createObjectURL(file);
    setFormImagePreview(previewUrl);

    try {
      const result = await api.uploadImage(file);
      if (!result.success || !result.data?.url) {
        throw new Error(result.message || 'Upload gambar gagal.');
      }

      setFormImage(result.data.url);
      setImagePreviewError('');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Upload gambar gagal.';
      setImageUploadError(message);
    } finally {
      setIsUploadingImage(false);
      event.target.value = '';
    }
  };

  const handleToggleAvailability = async (menu: MenuItem) => {
    await api.updateMenu(menu.id, { isAvailable: !menu.isAvailable });
    fetchData();
  };

  const filteredMenus = menus.filter((m) => {
    const matchesSearch =
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = selectedCatFilter === 'all' || m.categoryId === selectedCatFilter;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-serif font-bold text-2xl text-amber-100">Manajemen Menu & Resep</h2>
          <p className="text-xs sm:text-sm text-stone-400">
            Atur daftar harga, foto, ketersediaan, serta formula resep pengurangan stok
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-xs flex items-center gap-2 shadow-lg shadow-amber-600/20 transition-all active:scale-[0.99]"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>Tambah Menu Baru</span>
        </button>
      </div>

      {/* Filter Row */}
      <div className="p-4 rounded-2xl bg-stone-900 border border-stone-800 flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-grow w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama makanan atau minuman..."
            className="w-full pl-10 pr-4 py-2 bg-stone-800/90 text-stone-100 placeholder-stone-400 text-xs rounded-xl border border-stone-700 focus:outline-none focus:border-amber-500"
          />
        </div>

        <select
          value={selectedCatFilter}
          onChange={(e) => setSelectedCatFilter(e.target.value)}
          className="w-full sm:w-48 py-2 px-3 bg-stone-800/90 text-stone-200 text-xs rounded-xl border border-stone-700 focus:outline-none focus:border-amber-500"
        >
          <option value="all">Semua Kategori</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Menus Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredMenus.map((menu) => {
          const cat = categories.find((c) => c.id === menu.categoryId);
          return (
            <div
              key={menu.id}
              className={`p-4 rounded-2xl bg-stone-900 border transition-all flex flex-col justify-between ${
                menu.isAvailable ? 'border-stone-800' : 'border-rose-900/60 opacity-75'
              }`}
            >
              <div>
                <div className="flex gap-3">
                  <img
                    src={menu.image || "/menu-images/placeholder.webp"}
          onError={(event) => { const img = event.currentTarget; if (!img.src.endsWith("/menu-images/placeholder.webp")) img.src = "/menu-images/placeholder.webp"; }}
                    alt={menu.name}
                    referrerPolicy="no-referrer"
                    className="w-20 h-20 rounded-xl object-cover bg-stone-950 flex-shrink-0"
                  />
                  <div className="flex-grow min-w-0">
                    <div className="flex items-center gap-1.5 mb-1">
                      <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-stone-800 text-amber-300">
                        {cat?.name || 'Menu'}
                      </span>
                      {menu.isPopular && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-rose-950 text-rose-300 border border-rose-800">
                          Populer
                        </span>
                      )}
                    </div>
                    <h3 className="font-serif font-bold text-sm text-stone-100 truncate">
                      {menu.name}
                    </h3>
                    <div className="text-xs font-mono font-extrabold text-amber-400 mt-1">
                      {formatCurrency(menu.price)}
                    </div>
                  </div>
                </div>

                <p className="text-xs text-stone-400 mt-3 line-clamp-2 leading-relaxed">
                  {menu.description}
                </p>

                {/* Recipe Ingredients Badges */}
                <div className="mt-3 pt-2 border-t border-stone-800/80">
                  <span className="text-[10px] text-stone-500 font-bold uppercase tracking-wider block mb-1">
                    Bahan Baku Resep:
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {menu.ingredients && menu.ingredients.length > 0 ? (
                      menu.ingredients.map((ingItem, i) => {
                        const ingObj = ingredients.find((x) => x.id === ingItem.ingredientId);
                        return (
                          <span
                            key={i}
                            className="text-[10px] px-1.5 py-0.5 rounded bg-stone-800 text-stone-300 border border-stone-700"
                          >
                            {ingObj?.name || 'Bahan'}: {ingItem.quantity} {ingObj?.unit}
                          </span>
                        );
                      })
                    ) : (
                      <span className="text-[10px] text-stone-500 italic">Belum ada resep</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Bottom Actions */}
              <div className="mt-4 pt-3 border-t border-stone-800 flex items-center justify-between">
                {/* Availability Toggle */}
                <button
                  type="button"
                  onClick={() => handleToggleAvailability(menu)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors ${
                    menu.isAvailable
                      ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                      : 'bg-rose-950 text-rose-300 border border-rose-800'
                  }`}
                >
                  {menu.isAvailable ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Tersedia</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Habis</span>
                    </>
                  )}
                </button>

                {/* Edit & Delete Buttons */}
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleOpenEdit(menu)}
                    className="p-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 transition-colors"
                    title="Edit Menu"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDeleteMenu(menu.id)}
                    className="p-1.5 rounded-lg bg-stone-800 hover:bg-rose-950 hover:text-rose-400 text-stone-400 transition-colors"
                    title="Hapus Menu"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* CREATE / EDIT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-stone-900 border border-stone-800 rounded-3xl max-w-xl w-full max-h-[92vh] flex flex-col text-stone-100 shadow-2xl overflow-hidden">
            <div className="p-5 border-b border-stone-800 flex items-center justify-between bg-stone-950/80">
              <h3 className="font-serif font-bold text-lg text-amber-100">
                {editingMenu ? 'Edit Menu Cafe' : 'Tambah Menu Baru'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg bg-stone-800 text-stone-400 hover:text-stone-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveMenu} className="p-5 overflow-y-auto space-y-4 text-xs flex-grow">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-stone-300 block mb-1">Nama Menu</label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="Contoh: Es Kopi Susu Aren"
                    className="w-full p-2.5 bg-stone-800 rounded-xl border border-stone-700 text-stone-100 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="font-bold text-stone-300 block mb-1">Kategori</label>
                  <select
                    value={formCategoryId}
                    onChange={(e) => setFormCategoryId(e.target.value)}
                    className="w-full p-2.5 bg-stone-800 rounded-xl border border-stone-700 text-stone-100 focus:outline-none focus:border-amber-500"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-stone-300 block mb-1">Harga Jual (Rp)</label>
                  <input
                    type="number"
                    required
                    value={formPrice}
                    onChange={(e) => setFormPrice(e.target.value)}
                    placeholder="28000"
                    className="w-full p-2.5 bg-stone-800 rounded-xl border border-stone-700 text-stone-100 font-mono focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="font-bold text-stone-300 block mb-1">Foto Menu</label>
                  <div className="space-y-2">
                    <input
                      type="url"
                      value={formImage}
                      onChange={(e) => {
                        setFormImage(e.target.value);
                        setFormImagePreview('');
                        setImagePreviewError('');
                      }}
                      placeholder="https://images.unsplash.com/..."
                      className="w-full p-2.5 bg-stone-800 rounded-xl border border-stone-700 text-stone-100 focus:outline-none focus:border-amber-500"
                    />
                    <p className="text-[11px] text-stone-400">
                      Pakai URL gambar langsung atau upload file. Link halaman Google Images tidak bisa dipakai.
                    </p>
                    <div className="flex items-center gap-2">
                      <label className="inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-stone-800 border border-stone-700 text-stone-200 hover:bg-stone-700 cursor-pointer">
                        <Image className="w-3.5 h-3.5" />
                        <span>{isUploadingImage ? 'Mengunggah...' : 'Pilih File'}</span>
                        <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                      </label>
                      {(formImagePreview || formImage) && !imagePreviewError ? (
                        <img
                          src={formImagePreview || formImage}
                          alt="Preview menu"
                          className="w-12 h-12 rounded-lg object-cover border border-stone-700"
                          onError={() => setImagePreviewError('Preview gagal. Gunakan URL gambar langsung atau upload file.')}
                        />
                      ) : (
                        (formImagePreview || formImage) && (
                          <div className="w-12 h-12 rounded-lg border border-dashed border-stone-700 bg-stone-800 flex items-center justify-center text-[10px] text-stone-500 text-center px-1">
                            Preview
                          </div>
                        )
                      )}
                    </div>
                    {imageUploadError && <p className="text-[11px] text-rose-400">{imageUploadError}</p>}
                    {imagePreviewError && <p className="text-[11px] text-amber-400">{imagePreviewError}</p>}
                  </div>
                </div>
              </div>

              <div>
                <label className="font-bold text-stone-300 block mb-1">Deskripsi Menu</label>
                <textarea
                  rows={2}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Keterangan bahan dan cita rasa..."
                  className="w-full p-2.5 bg-stone-800 rounded-xl border border-stone-700 text-stone-100 focus:outline-none focus:border-amber-500"
                />
              </div>

              {/* Badges Toggles */}
              <div className="flex items-center gap-4 pt-1">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formIsPopular}
                    onChange={(e) => setFormIsPopular(e.target.checked)}
                    className="rounded text-amber-500 focus:ring-amber-500"
                  />
                  <span>Tag Menu Populer 🔥</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formIsRecommended}
                    onChange={(e) => setFormIsRecommended(e.target.checked)}
                    className="rounded text-amber-500 focus:ring-amber-500"
                  />
                  <span>Rekomendasi Chef ⭐</span>
                </label>
              </div>

              {/* RECIPE INGREDIENTS LINKER */}
              <div className="p-4 rounded-2xl bg-stone-950 border border-stone-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-amber-300 flex items-center gap-1.5">
                      <Boxes className="w-4 h-4" />
                      <span>Formula Resep Bahan Baku</span>
                    </h4>
                    <p className="text-[11px] text-stone-400">
                      Bahan yang otomatis terpotong dari inventori setiap 1 porsi menu ini dipesan
                    </p>
                  </div>

                  <select
                    onChange={(e) => {
                      if (e.target.value) {
                        handleAddIngredientToRecipe(e.target.value);
                        e.target.value = '';
                      }
                    }}
                    className="py-1 px-2.5 bg-stone-800 text-amber-300 text-xs rounded-lg border border-stone-700"
                  >
                    <option value="">+ Tambah Bahan</option>
                    {ingredients.map((ing) => (
                      <option key={ing.id} value={ing.id}>
                        {ing.name} ({ing.unit})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  {formIngredients.length === 0 ? (
                    <p className="text-[11px] text-stone-500 italic">
                      Belum ada bahan yang dikaitkan ke resep ini.
                    </p>
                  ) : (
                    formIngredients.map((item) => {
                      const ingObj = ingredients.find((i) => i.id === item.ingredientId);
                      return (
                        <div
                          key={item.ingredientId}
                          className="flex items-center justify-between p-2 rounded-xl bg-stone-900 border border-stone-800 text-xs"
                        >
                          <span className="font-semibold text-stone-200 truncate max-w-[200px]">
                            {ingObj?.name}
                          </span>
                          <div className="flex items-center gap-2">
                            <input
                              type="number"
                              step="any"
                              value={item.quantity}
                              onChange={(e) =>
                                handleUpdateRecipeQty(item.ingredientId, Number(e.target.value))
                              }
                              className="w-20 p-1 bg-stone-800 rounded border border-stone-700 font-mono text-amber-300 text-right"
                            />
                            <span className="text-stone-400 font-mono w-10 text-xs">
                              {ingObj?.unit}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleRemoveRecipeIng(item.ingredientId)}
                              className="text-stone-500 hover:text-rose-400"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="pt-3 border-t border-stone-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-stone-800 text-stone-300 font-bold hover:bg-stone-700"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-stone-950 font-extrabold shadow-md"
                >
                  Simpan Menu
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
