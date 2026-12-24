import { Router, Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';
import { db } from '../db/database.js';
import { SalesPredictorML } from '../ml/salesPredictor.js';
import {
  MenuItem,
  Category,
  Ingredient,
  CafeTable,
  Order,
  OrderStatus,
  PaymentStatus,
  PaymentMethod,
} from '../../src/types/index.js';

export const apiRouter = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'cafeorder_super_secret_jwt_key_2025';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      cb(new Error('Format file harus berupa gambar.'));
      return;
    }
    cb(null, true);
  },
});

// --- AUTH MIDDLEWARE ---
export const authenticateToken = (req: Request, res: Response, next: () => void) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ success: false, message: 'Akses ditolak. Token tidak ditemukan.' });
  }

  try {
    const verified = jwt.verify(token, JWT_SECRET) as { id: string; role: string };
    (req as any).user = verified;
    next();
  } catch (err) {
    return res.status(403).json({ success: false, message: 'Sesi berakhir atau token tidak valid.' });
  }
};

// ==========================================
// 1. AUTHENTICATION ROUTES
// ==========================================
apiRouter.post('/auth/login', (req: Request, res: Response) => {
  const { email, password } = req.body;

  // Pre-configured accounts for smooth demo & administration
  if (email === 'admin@cafeorder.com' && (password === 'admin123' || password === 'admin')) {
    const user = db.users.find((u) => u.role === 'admin')!;
    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    return res.json({ success: true, token, user });
  }

  if (email === 'kasir@cafeorder.com' && (password === 'kasir123' || password === 'kasir')) {
    const user = db.users.find((u) => u.role === 'cashier')!;
    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    return res.json({ success: true, token, user });
  }

  return res.status(401).json({
    success: false,
    message: 'Email atau password salah. Coba: admin@cafeorder.com (pass: admin123) atau kasir@cafeorder.com (pass: kasir123)',
  });
});

apiRouter.get('/auth/me', authenticateToken, (req: Request, res: Response) => {
  const userId = (req as any).user.id;
  const user = db.users.find((u) => u.id === userId);
  if (!user) return res.status(404).json({ success: false, message: 'User tidak ditemukan' });
  return res.json({ success: true, user });
});

apiRouter.post('/upload/image', authenticateToken, (req: Request, res: Response, next: NextFunction) => {
  upload.single('image')(req, res, (error) => {
    if (error) {
      return res.status(400).json({ success: false, message: error.message || 'Upload gagal.' });
    }
    next();
  });
}, async (req: Request, res: Response) => {
  const file = (req as any).file as { buffer: Buffer } | undefined;

  if (!file) {
    return res.status(400).json({ success: false, message: 'File gambar wajib diunggah.' });
  }

  if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
    return res.status(500).json({
      success: false,
      message: 'Konfigurasi Cloudinary belum diatur. Tambahkan CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, dan CLOUDINARY_API_SECRET di .env.',
    });
  }

  try {
    const result = await new Promise<{ secure_url: string; public_id: string }>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: 'cafeorder/menu-images',
          resource_type: 'image',
          transformation: [{ quality: 'auto', fetch_format: 'auto' }],
        },
        (error, uploaded) => {
          if (error || !uploaded) {
            reject(error || new Error('Upload Cloudinary gagal.'));
            return;
          }
          resolve({ secure_url: uploaded.secure_url, public_id: uploaded.public_id });
        }
      );

      stream.end(file.buffer);
    });

    return res.json({
      success: true,
      data: {
        url: result.secure_url,
        publicId: result.public_id,
        secureUrl: result.secure_url,
      },
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error?.message || 'Gagal mengunggah gambar ke Cloudinary.',
    });
  }
});

// ==========================================
// 2. CATEGORIES ROUTES
// ==========================================
apiRouter.get('/categories', (req: Request, res: Response) => {
  const sorted = [...db.categories].sort((a, b) => a.order - b.order);
  res.json({ success: true, data: sorted });
});

apiRouter.post('/categories', authenticateToken, (req: Request, res: Response) => {
  const { name, description, icon } = req.body;
  if (!name) return res.status(400).json({ success: false, message: 'Nama kategori wajib diisi.' });

  const newCat: Category = {
    id: `cat-${Date.now()}`,
    name,
    slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    description: description || '',
    icon: icon || 'Coffee',
    order: db.categories.length + 1,
  };

  db.categories.push(newCat);
  res.status(201).json({ success: true, data: newCat });
});

apiRouter.put('/categories/:id', authenticateToken, (req: Request, res: Response) => {
  const { id } = req.params;
  const { name, description, icon, order } = req.body;
  const cat = db.categories.find((c) => c.id === id);
  if (!cat) return res.status(404).json({ success: false, message: 'Kategori tidak ditemukan.' });

  if (name) cat.name = name;
  if (description !== undefined) cat.description = description;
  if (icon) cat.icon = icon;
  if (order !== undefined) cat.order = order;

  res.json({ success: true, data: cat });
});

apiRouter.delete('/categories/:id', authenticateToken, (req: Request, res: Response) => {
  const { id } = req.params;
  const index = db.categories.findIndex((c) => c.id === id);
  if (index === -1) return res.status(404).json({ success: false, message: 'Kategori tidak ditemukan.' });

  db.categories.splice(index, 1);
  res.json({ success: true, message: 'Kategori berhasil dihapus.' });
});

// ==========================================
// 3. MENU ROUTES
// ==========================================
apiRouter.get('/menus', (req: Request, res: Response) => {
  const { category, search, availableOnly } = req.query;
  let list = [...db.menus];

  if (category && category !== 'all') {
    list = list.filter((m) => m.categoryId === category);
  }

  if (search && typeof search === 'string') {
    const q = search.toLowerCase();
    list = list.filter(
      (m) => m.name.toLowerCase().includes(q) || m.description.toLowerCase().includes(q)
    );
  }

  if (availableOnly === 'true') {
    list = list.filter((m) => m.isAvailable);
  }

  res.json({ success: true, data: list });
});

apiRouter.get('/menus/:id', (req: Request, res: Response) => {
  const menu = db.menus.find((m) => m.id === req.params.id);
  if (!menu) return res.status(404).json({ success: false, message: 'Menu tidak ditemukan.' });
  res.json({ success: true, data: menu });
});

apiRouter.post('/menus', authenticateToken, (req: Request, res: Response) => {
  const { name, categoryId, description, price, image, stock, ingredients, variants, isAvailable, isPopular, isRecommended } = req.body;

  if (!name || !categoryId || price === undefined) {
    return res.status(400).json({ success: false, message: 'Nama, kategori, dan harga menu wajib diisi.' });
  }

  const newMenu: MenuItem = {
    id: `menu-${Date.now()}`,
    categoryId,
    name,
    description: description || '',
    price: Number(price),
    image: image || 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=80',
    isAvailable: isAvailable !== undefined ? isAvailable : true,
    isPopular: !!isPopular,
    isRecommended: !!isRecommended,
    stock: stock !== undefined ? Number(stock) : 100,
    preparationTimeMinutes: 5,
    ingredients: ingredients || [],
    variants: variants || [
      { id: `v-${Date.now()}-1`, name: 'Regular', type: 'size', additionalPrice: 0 },
      { id: `v-${Date.now()}-2`, name: 'Large', type: 'size', additionalPrice: 5000 },
    ],
    createdAt: new Date().toISOString(),
  };

  db.menus.push(newMenu);
  db.refreshMenuAvailability();
  res.status(201).json({ success: true, data: newMenu });
});

apiRouter.put('/menus/:id', authenticateToken, (req: Request, res: Response) => {
  const menu = db.menus.find((m) => m.id === req.params.id);
  if (!menu) return res.status(404).json({ success: false, message: 'Menu tidak ditemukan.' });

  const { name, categoryId, description, price, image, stock, isAvailable, isPopular, isRecommended, ingredients, variants } = req.body;

  if (name) menu.name = name;
  if (categoryId) menu.categoryId = categoryId;
  if (description !== undefined) menu.description = description;
  if (price !== undefined) menu.price = Number(price);
  if (image) menu.image = image;
  if (stock !== undefined) menu.stock = Number(stock);
  if (isAvailable !== undefined) menu.isAvailable = isAvailable;
  if (isPopular !== undefined) menu.isPopular = isPopular;
  if (isRecommended !== undefined) menu.isRecommended = isRecommended;
  if (ingredients !== undefined) menu.ingredients = ingredients;
  if (variants !== undefined) menu.variants = variants;

  db.refreshMenuAvailability();
  res.json({ success: true, data: menu });
});

apiRouter.delete('/menus/:id', authenticateToken, (req: Request, res: Response) => {
  const index = db.menus.findIndex((m) => m.id === req.params.id);
  if (index === -1) return res.status(404).json({ success: false, message: 'Menu tidak ditemukan.' });

  db.menus.splice(index, 1);
  res.json({ success: true, message: 'Menu berhasil dihapus.' });
});

// ==========================================
// 4. INGREDIENTS (BAHAN BAKU & STOK) ROUTES
// ==========================================
apiRouter.get('/ingredients', (req: Request, res: Response) => {
  res.json({ success: true, data: db.ingredients });
});

apiRouter.post('/ingredients', authenticateToken, (req: Request, res: Response) => {
  const { name, unit, stock, minimumStock, costPerUnit } = req.body;
  if (!name || !unit) {
    return res.status(400).json({ success: false, message: 'Nama bahan dan satuan unit wajib diisi.' });
  }

  const newIng: Ingredient = {
    id: `ing-${Date.now()}`,
    name,
    unit: unit || 'gram',
    stock: Number(stock) || 0,
    minimumStock: Number(minimumStock) || 100,
    costPerUnit: Number(costPerUnit) || 0,
    updatedAt: new Date().toISOString(),
  };

  db.ingredients.push(newIng);
  db.refreshMenuAvailability();
  res.status(201).json({ success: true, data: newIng });
});

apiRouter.put('/ingredients/:id', authenticateToken, (req: Request, res: Response) => {
  const ing = db.ingredients.find((i) => i.id === req.params.id);
  if (!ing) return res.status(404).json({ success: false, message: 'Bahan baku tidak ditemukan.' });

  const { name, unit, stock, minimumStock, costPerUnit } = req.body;
  if (name) ing.name = name;
  if (unit) ing.unit = unit;
  if (stock !== undefined) ing.stock = Number(stock);
  if (minimumStock !== undefined) ing.minimumStock = Number(minimumStock);
  if (costPerUnit !== undefined) ing.costPerUnit = Number(costPerUnit);
  ing.updatedAt = new Date().toISOString();

  db.refreshMenuAvailability();
  res.json({ success: true, data: ing });
});

apiRouter.patch('/ingredients/:id/stock', authenticateToken, (req: Request, res: Response) => {
  const ing = db.ingredients.find((i) => i.id === req.params.id);
  if (!ing) return res.status(404).json({ success: false, message: 'Bahan baku tidak ditemukan.' });

  const { delta, newStock } = req.body;
  if (newStock !== undefined) {
    ing.stock = Math.max(0, Number(newStock));
  } else if (delta !== undefined) {
    ing.stock = Math.max(0, ing.stock + Number(delta));
  }
  ing.updatedAt = new Date().toISOString();

  db.refreshMenuAvailability();
  res.json({ success: true, data: ing });
});

apiRouter.delete('/ingredients/:id', authenticateToken, (req: Request, res: Response) => {
  const index = db.ingredients.findIndex((i) => i.id === req.params.id);
  if (index === -1) return res.status(404).json({ success: false, message: 'Bahan baku tidak ditemukan.' });

  db.ingredients.splice(index, 1);
  db.refreshMenuAvailability();
  res.json({ success: true, message: 'Bahan baku berhasil dihapus.' });
});

// ==========================================
// 5. TABLES (MEJA & QR CODE) ROUTES
// ==========================================
apiRouter.get('/tables', (req: Request, res: Response) => {
  const sorted = [...db.tables].sort((a, b) => a.tableNumber.localeCompare(b.tableNumber));
  res.json({ success: true, data: sorted });
});

apiRouter.post('/tables', authenticateToken, (req: Request, res: Response) => {
  const { tableNumber, capacity, location } = req.body;
  if (!tableNumber) return res.status(400).json({ success: false, message: 'Nomor meja wajib diisi.' });

  const formattedNum = String(tableNumber).padStart(2, '0');
  const existing = db.tables.find((t) => t.tableNumber === formattedNum);
  if (existing) return res.status(400).json({ success: false, message: `Meja ${formattedNum} sudah ada.` });

  const newTable: CafeTable = {
    id: `tbl-${Date.now()}`,
    tableNumber: formattedNum,
    qrCodeUrl: `/menu?table=${formattedNum}`,
    isActive: true,
    capacity: Number(capacity) || 4,
    location: location || 'Indoor Main Hall',
  };

  db.tables.push(newTable);
  res.status(201).json({ success: true, data: newTable });
});

apiRouter.put('/tables/:id', authenticateToken, (req: Request, res: Response) => {
  const table = db.tables.find((t) => t.id === req.params.id);
  if (!table) return res.status(404).json({ success: false, message: 'Meja tidak ditemukan.' });

  const { tableNumber, isActive, capacity, location } = req.body;
  if (tableNumber) {
    const formattedNum = String(tableNumber).padStart(2, '0');
    table.tableNumber = formattedNum;
    table.qrCodeUrl = `/menu?table=${formattedNum}`;
  }
  if (isActive !== undefined) table.isActive = isActive;
  if (capacity !== undefined) table.capacity = Number(capacity);
  if (location !== undefined) table.location = location;

  res.json({ success: true, data: table });
});

apiRouter.delete('/tables/:id', authenticateToken, (req: Request, res: Response) => {
  const index = db.tables.findIndex((t) => t.id === req.params.id);
  if (index === -1) return res.status(404).json({ success: false, message: 'Meja tidak ditemukan.' });

  db.tables.splice(index, 1);
  res.json({ success: true, message: 'Meja berhasil dihapus.' });
});

// ==========================================
// 6. ORDERS (PEMESANAN & TRANSAKSI) ROUTES
// ==========================================
apiRouter.get('/orders', (req: Request, res: Response) => {
  const { status, table, limit } = req.query;
  let list = [...db.orders].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  if (status && status !== 'all') {
    list = list.filter((o) => o.orderStatus === status);
  }

  if (table) {
    list = list.filter((o) => o.tableNumber === table);
  }

  if (limit) {
    list = list.slice(0, Number(limit));
  }

  res.json({ success: true, data: list });
});

apiRouter.get('/orders/:id', (req: Request, res: Response) => {
  const order = db.orders.find((o) => o.id === req.params.id || o.orderNumber === req.params.id);
  if (!order) return res.status(404).json({ success: false, message: 'Pesanan tidak ditemukan.' });
  res.json({ success: true, data: order });
});

// CUSTOMER CHECKOUT / CREATE ORDER
apiRouter.post('/orders', (req: Request, res: Response) => {
  const { tableNumber, customerName, items, paymentMethod, notes } = req.body;

  if (!tableNumber || !items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ success: false, message: 'Nomor meja dan item pesanan tidak boleh kosong.' });
  }

  const table = db.tables.find((t) => t.tableNumber === String(tableNumber).padStart(2, '0'));
  const tableId = table ? table.id : `tbl-${tableNumber}`;

  // Calculate totals
  let subtotal = 0;
  items.forEach((item: any) => {
    subtotal += item.subtotal || (item.unitPrice + (item.variantsPrice || 0)) * item.quantity;
  });

  const taxRate = db.settings.taxPercent / 100;
  const taxAmount = Math.round(subtotal * taxRate);
  const serviceFeeRate = db.settings.serviceFeePercent / 100;
  const serviceFee = Math.round(subtotal * serviceFeeRate);
  const total = subtotal + taxAmount + serviceFee;

  const now = new Date();
  const dateStr = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
  const randomSeq = String(Math.floor(100 + Math.random() * 900));
  const orderNumber = `ORD-${dateStr}-${randomSeq}`;

  const newOrder: Order = {
    id: `ord-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    orderNumber,
    tableId,
    tableNumber: String(tableNumber).padStart(2, '0'),
    customerName: customerName || `Pelanggan Meja ${tableNumber}`,
    items,
    subtotal,
    taxRate,
    taxAmount,
    serviceFee,
    total,
    paymentMethod: paymentMethod || 'QRIS',
    paymentStatus: paymentMethod === 'QRIS' ? 'Sudah Bayar' : 'Belum Bayar',
    orderStatus: 'Menunggu',
    notes: notes || '',
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
  };

  // Automatically deduct ingredient stock according to recipe
  const stockResult = db.deductStockForOrder(items);

  db.orders.unshift(newOrder);

  res.status(201).json({
    success: true,
    data: newOrder,
    stockWarnings: stockResult.warnings,
  });
});

// UPDATE ORDER STATUS (Admin / Kasir)
apiRouter.patch('/orders/:id/status', authenticateToken, (req: Request, res: Response) => {
  const order = db.orders.find((o) => o.id === req.params.id);
  if (!order) return res.status(404).json({ success: false, message: 'Pesanan tidak ditemukan.' });

  const { status } = req.body;
  const validStatuses: OrderStatus[] = ['Menunggu', 'Dikonfirmasi', 'Diproses', 'Siap', 'Selesai', 'Dibatalkan'];

  if (!validStatuses.includes(status)) {
    return res.status(400).json({ success: false, message: 'Status pesanan tidak valid.' });
  }

  order.orderStatus = status;
  order.updatedAt = new Date().toISOString();
  if (status === 'Selesai') {
    order.completedAt = new Date().toISOString();
  }

  res.json({ success: true, data: order });
});

// UPDATE PAYMENT STATUS
apiRouter.patch('/orders/:id/payment', authenticateToken, (req: Request, res: Response) => {
  const order = db.orders.find((o) => o.id === req.params.id);
  if (!order) return res.status(404).json({ success: false, message: 'Pesanan tidak ditemukan.' });

  const { paymentStatus } = req.body;
  const validPaymentStatuses: PaymentStatus[] = ['Belum Bayar', 'Sudah Bayar', 'Lunas', 'Gagal'];

  if (!validPaymentStatuses.includes(paymentStatus)) {
    return res.status(400).json({ success: false, message: 'Status pembayaran tidak valid.' });
  }

  order.paymentStatus = paymentStatus;
  order.updatedAt = new Date().toISOString();

  res.json({ success: true, data: order });
});

// ==========================================
// 7. ANALYTICS & REPORTS ROUTES
// ==========================================
apiRouter.get('/analytics/dashboard', authenticateToken, (req: Request, res: Response) => {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();

  const todayOrders = db.orders.filter(
    (o) => new Date(o.createdAt).getTime() >= todayStart && o.orderStatus !== 'Dibatalkan'
  );

  const todayRevenue = todayOrders.reduce((sum, o) => sum + o.total, 0);
  const activeOrdersCount = db.orders.filter(
    (o) => o.orderStatus === 'Menunggu' || o.orderStatus === 'Dikonfirmasi' || o.orderStatus === 'Diproses' || o.orderStatus === 'Siap'
  ).length;

  const lowStockIngredientsCount = db.ingredients.filter(
    (i) => i.stock <= i.minimumStock
  ).length;

  // Hourly sales for today
  const hourlyMap = new Array(24).fill(0).map((_, hour) => ({
    hour: `${String(hour).padStart(2, '0')}:00`,
    orders: 0,
    revenue: 0,
  }));

  todayOrders.forEach((o) => {
    const h = new Date(o.createdAt).getHours();
    hourlyMap[h].orders += 1;
    hourlyMap[h].revenue += o.total;
  });

  // Top selling menus
  const menuSalesMap = new Map<string, { totalSold: number; revenue: number }>();
  db.orders.forEach((o) => {
    if (o.orderStatus === 'Dibatalkan') return;
    o.items.forEach((item) => {
      const existing = menuSalesMap.get(item.menuId) || { totalSold: 0, revenue: 0 };
      existing.totalSold += item.quantity;
      existing.revenue += item.subtotal;
      menuSalesMap.set(item.menuId, existing);
    });
  });

  const topSellingMenus = Array.from(menuSalesMap.entries())
    .map(([menuId, stats]) => {
      const menu = db.menus.find((m) => m.id === menuId);
      const cat = menu ? db.categories.find((c) => c.id === menu.categoryId) : null;
      return {
        menuId,
        name: menu ? menu.name : 'Unknown Item',
        categoryName: cat ? cat.name : 'General',
        totalSold: stats.totalSold,
        revenue: stats.revenue,
        image: menu ? menu.image : '',
      };
    })
    .sort((a, b) => b.totalSold - a.totalSold)
    .slice(0, 5);

  const recentOrders = [...db.orders]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 8);

  res.json({
    success: true,
    data: {
      todayOrdersCount: todayOrders.length,
      todayRevenue,
      activeOrdersCount,
      availableMenusCount: db.menus.filter((m) => m.isAvailable).length,
      totalMenusCount: db.menus.length,
      lowStockIngredientsCount,
      hourlySales: hourlyMap.slice(7, 23), // show 07:00 to 22:00
      topSellingMenus,
      recentOrders,
    },
  });
});

// ==========================================
// 8. MACHINE LEARNING FORECAST ROUTES
// ==========================================
apiRouter.get('/ml/forecast', authenticateToken, (req: Request, res: Response) => {
  try {
    const forecast = SalesPredictorML.generateForecast();
    res.json({ success: true, data: forecast });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message || 'Gagal menghitung model Machine Learning.' });
  }
});

// ==========================================
// 9. SETTINGS ROUTES
// ==========================================
apiRouter.get('/settings', (req: Request, res: Response) => {
  res.json({ success: true, data: db.settings });
});

apiRouter.put('/settings', authenticateToken, (req: Request, res: Response) => {
  const { cafeName, tagline, address, phoneNumber, wifiSsid, wifiPassword, taxPercent, serviceFeePercent, autoDeductStock } = req.body;

  if (cafeName) db.settings.cafeName = cafeName;
  if (tagline !== undefined) db.settings.tagline = tagline;
  if (address !== undefined) db.settings.address = address;
  if (phoneNumber !== undefined) db.settings.phoneNumber = phoneNumber;
  if (wifiSsid !== undefined) db.settings.wifiSsid = wifiSsid;
  if (wifiPassword !== undefined) db.settings.wifiPassword = wifiPassword;
  if (taxPercent !== undefined) db.settings.taxPercent = Number(taxPercent);
  if (serviceFeePercent !== undefined) db.settings.serviceFeePercent = Number(serviceFeePercent);
  if (autoDeductStock !== undefined) db.settings.autoDeductStock = !!autoDeductStock;

  res.json({ success: true, data: db.settings });
});
