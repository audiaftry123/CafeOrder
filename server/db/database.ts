import {
  User,
  Category,
  MenuItem,
  Ingredient,
  CafeTable,
  Order,
  CafeSettings
} from '../../src/types/index.js';

// In-memory store with relational integrity and seed dataset
class DatabaseStore {
  public users: User[] = [];
  public categories: Category[] = [];
  public menus: MenuItem[] = [];
  public ingredients: Ingredient[] = [];
  public tables: CafeTable[] = [];
  public orders: Order[] = [];
  public settings: CafeSettings = {
    cafeName: 'CafeOrder Artisan Coffee & Eatery',
    tagline: 'Crafted Coffee & Delicious Bites at Your Table',
    address: 'Jl. Boulevard Raya No. 42, Jakarta Selatan',
    phoneNumber: '+62 812-3456-7890',
    wifiSsid: 'CafeOrder_Guest_5G',
    wifiPassword: 'ngopidulu_yuk',
    taxPercent: 10,
    serviceFeePercent: 0,
    currency: 'IDR',
    autoDeductStock: true,
  };

  constructor() {
    this.seedInitialData();
  }

  private seedInitialData() {
    // 1. Users
    this.users = [
      {
        id: 'usr-admin-1',
        name: 'Manager Admin Cafe',
        email: 'admin@cafeorder.com',
        role: 'admin',
      },
      {
        id: 'usr-cashier-1',
        name: 'Kasir Frontline',
        email: 'kasir@cafeorder.com',
        role: 'cashier',
      },
    ];

    // 2. Categories
    this.categories = [
      {
        id: 'cat-coffee',
        name: 'Coffee',
        slug: 'coffee',
        description: 'Espresso-based and signature cold brews crafted from single origin beans.',
        icon: 'Coffee',
        order: 1,
      },
      {
        id: 'cat-non-coffee',
        name: 'Non Coffee',
        slug: 'non-coffee',
        description: 'Creamy lattes, artisan matcha, rich dark chocolates and refreshes.',
        icon: 'CupSoda',
        order: 2,
      },
      {
        id: 'cat-tea',
        name: 'Tea',
        slug: 'tea',
        description: 'Refreshing brewed artisan tea, fruit tea, and soothing herbal infusions.',
        icon: 'Leaf',
        order: 3,
      },
      {
        id: 'cat-food',
        name: 'Food',
        slug: 'food',
        description: 'Hearty warm main courses, specialty rice bowls, and comforting pastas.',
        icon: 'UtensilsCrossed',
        order: 4,
      },
      {
        id: 'cat-snack',
        name: 'Snack',
        slug: 'snack',
        description: 'Crispy finger foods, artisan platters, and savory cafe bites to share.',
        icon: 'Cookie',
        order: 5,
      },
      {
        id: 'cat-dessert',
        name: 'Dessert',
        slug: 'dessert',
        description: 'Freshly baked pastries, creamy cheesecakes, and sweet indulgent delights.',
        icon: 'Cake',
        order: 6,
      },
    ];

    // 3. Ingredients (Bahan Baku)
    this.ingredients = [
      {
        id: 'ing-coffee-beans',
        name: 'Biji Kopi Arabica Gayo (Specialty)',
        unit: 'gram',
        stock: 4500, // 4.5 kg
        minimumStock: 600,
        costPerUnit: 250, // Rp 250 per gram
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'ing-fresh-milk',
        name: 'Fresh Milk Pasteurisasi (UHT)',
        unit: 'ml',
        stock: 14000, // 14 Liters
        minimumStock: 2000,
        costPerUnit: 22, // Rp 22 per ml
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'ing-aren-syrup',
        name: 'Sirup Gula Aren Organik',
        unit: 'ml',
        stock: 3500,
        minimumStock: 500,
        costPerUnit: 35,
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'ing-matcha-powder',
        name: 'Bubuk Matcha Uji Premium',
        unit: 'gram',
        stock: 950,
        minimumStock: 200,
        costPerUnit: 450,
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'ing-dark-chocolate',
        name: 'Dark Chocolate Powder 70%',
        unit: 'gram',
        stock: 1400,
        minimumStock: 300,
        costPerUnit: 200,
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'ing-earl-grey',
        name: 'Daun Teh Artisan Earl Grey & Lychee',
        unit: 'gram',
        stock: 750,
        minimumStock: 150,
        costPerUnit: 180,
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'ing-rice',
        name: 'Beras Pandan Wangi Premium',
        unit: 'gram',
        stock: 18000,
        minimumStock: 3000,
        costPerUnit: 20,
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'ing-beef-slice',
        name: 'Daging Sapi Slice Shortplate',
        unit: 'gram',
        stock: 3200,
        minimumStock: 600,
        costPerUnit: 160,
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'ing-chicken-fillet',
        name: 'Daging Ayam Fillet Dada',
        unit: 'gram',
        stock: 5500,
        minimumStock: 1000,
        costPerUnit: 70,
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'ing-eggs',
        name: 'Telur Ayam Omega Fresh',
        unit: 'pcs',
        stock: 95,
        minimumStock: 25,
        costPerUnit: 2500,
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'ing-fries',
        name: 'Kentang Potong Shoestring Import',
        unit: 'gram',
        stock: 7500,
        minimumStock: 1200,
        costPerUnit: 45,
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'ing-butter',
        name: 'Butter Unsalted Pure New Zealand',
        unit: 'gram',
        stock: 1900,
        minimumStock: 350,
        costPerUnit: 140,
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'ing-cream-cheese',
        name: 'Cream Cheese Philadelphia',
        unit: 'gram',
        stock: 1600,
        minimumStock: 300,
        costPerUnit: 220,
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'ing-ice-crystals',
        name: 'Es Batu Kristal Higienis',
        unit: 'gram',
        stock: 28000,
        minimumStock: 4000,
        costPerUnit: 5,
        updatedAt: new Date().toISOString(),
      },
    ];

    // 4. Menus with Ingredients Recipe
    this.menus = [
      {
        id: 'menu-kopi-susu-aren',
        categoryId: 'cat-coffee',
        name: 'Es Kopi Susu Aren Signature',
        description: 'Double shot espresso Arabica dengan paduan fresh milk creamy dan sentuhan manis legit sirup gula aren murni.',
        price: 26000,
        image: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=800&q=80',
        isAvailable: true,
        isPopular: true,
        isRecommended: true,
        stock: 120,
        preparationTimeMinutes: 5,
        createdAt: new Date().toISOString(),
        ingredients: [
          { ingredientId: 'ing-coffee-beans', quantity: 18, unit: 'gram' },
          { ingredientId: 'ing-fresh-milk', quantity: 120, unit: 'ml' },
          { ingredientId: 'ing-aren-syrup', quantity: 25, unit: 'ml' },
          { ingredientId: 'ing-ice-crystals', quantity: 100, unit: 'gram' },
        ],
        variants: [
          { id: 'v-size-reg', name: 'Regular (12oz)', type: 'size', additionalPrice: 0 },
          { id: 'v-size-lrg', name: 'Large (16oz)', type: 'size', additionalPrice: 5000 },
          { id: 'v-sugar-norm', name: 'Normal Sugar (100%)', type: 'sugar', additionalPrice: 0 },
          { id: 'v-sugar-less', name: 'Less Sugar (50%)', type: 'sugar', additionalPrice: 0 },
          { id: 'v-sugar-no', name: 'No Sugar (0%)', type: 'sugar', additionalPrice: 0 },
          { id: 'v-ice-norm', name: 'Normal Ice', type: 'ice', additionalPrice: 0 },
          { id: 'v-ice-less', name: 'Less Ice', type: 'ice', additionalPrice: 0 },
          { id: 'v-top-espresso', name: 'Extra Espresso Shot', type: 'topping', additionalPrice: 6000 },
          { id: 'v-top-grassjelly', name: 'Grass Jelly (Cincau)', type: 'topping', additionalPrice: 4000 },
        ],
      },
      {
        id: 'menu-caramel-macchiato',
        categoryId: 'cat-coffee',
        name: 'Iced Caramel Macchiato',
        description: 'Layered espresso dengan vanilla-infused milk, foam lembut, dan drizzle saus karamel panggang yang harum.',
        price: 34000,
        image: 'https://images.unsplash.com/photo-1485808191679-5f86510681a2?auto=format&fit=crop&w=800&q=80',
        isAvailable: true,
        isPopular: true,
        isRecommended: false,
        stock: 90,
        preparationTimeMinutes: 7,
        createdAt: new Date().toISOString(),
        ingredients: [
          { ingredientId: 'ing-coffee-beans', quantity: 18, unit: 'gram' },
          { ingredientId: 'ing-fresh-milk', quantity: 140, unit: 'ml' },
          { ingredientId: 'ing-aren-syrup', quantity: 15, unit: 'ml' },
          { ingredientId: 'ing-ice-crystals', quantity: 100, unit: 'gram' },
        ],
        variants: [
          { id: 'v-cm-reg', name: 'Regular', type: 'size', additionalPrice: 0 },
          { id: 'v-cm-lrg', name: 'Large', type: 'size', additionalPrice: 6000 },
          { id: 'v-cm-top-shot', name: 'Extra Espresso Shot', type: 'topping', additionalPrice: 6000 },
        ],
      },
      {
        id: 'menu-cappuccino-hot',
        categoryId: 'cat-coffee',
        name: 'Hot Artisan Cappuccino',
        description: 'Espresso kaya rasa dengan rasio seimbang steamed milk dan micro-foam tebal beraroma cokelat nutty.',
        price: 28000,
        image: 'https://images.unsplash.com/photo-1534778101976-62847782c213?auto=format&fit=crop&w=800&q=80',
        isAvailable: true,
        isPopular: false,
        isRecommended: true,
        stock: 100,
        preparationTimeMinutes: 5,
        createdAt: new Date().toISOString(),
        ingredients: [
          { ingredientId: 'ing-coffee-beans', quantity: 18, unit: 'gram' },
          { ingredientId: 'ing-fresh-milk', quantity: 150, unit: 'ml' },
        ],
        variants: [
          { id: 'v-cap-oat', name: 'Upgrade Oat Milk', type: 'topping', additionalPrice: 8000 },
          { id: 'v-cap-shot', name: 'Extra Espresso Shot', type: 'topping', additionalPrice: 6000 },
        ],
      },
      {
        id: 'menu-matcha-latte',
        categoryId: 'cat-non-coffee',
        name: 'Kyoto Uji Matcha Latte',
        description: 'Authentic ceremonial green tea dari Uji, Kyoto dipadukan dengan fresh milk lembut bernuansa earthy manis alami.',
        price: 32000,
        image: 'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&w=800&q=80',
        isAvailable: true,
        isPopular: true,
        isRecommended: true,
        stock: 65,
        preparationTimeMinutes: 6,
        createdAt: new Date().toISOString(),
        ingredients: [
          { ingredientId: 'ing-matcha-powder', quantity: 18, unit: 'gram' },
          { ingredientId: 'ing-fresh-milk', quantity: 150, unit: 'ml' },
          { ingredientId: 'ing-ice-crystals', quantity: 100, unit: 'gram' },
        ],
        variants: [
          { id: 'v-mt-reg', name: 'Regular (12oz)', type: 'size', additionalPrice: 0 },
          { id: 'v-mt-lrg', name: 'Large (16oz)', type: 'size', additionalPrice: 5000 },
          { id: 'v-mt-boba', name: 'Brown Sugar Boba', type: 'topping', additionalPrice: 5000 },
        ],
      },
      {
        id: 'menu-signature-chocolate',
        categoryId: 'cat-non-coffee',
        name: 'Belgian Dark Chocolate Velvet',
        description: 'Cokelat hitam premium 70% kaya antioksidan bertekstur kental dengan taburan cocoa nibs lezat.',
        price: 30000,
        image: 'https://images.unsplash.com/photo-1542990253-0d0f5be5f0ed?auto=format&fit=crop&w=800&q=80',
        isAvailable: true,
        isPopular: false,
        isRecommended: false,
        stock: 80,
        preparationTimeMinutes: 6,
        createdAt: new Date().toISOString(),
        ingredients: [
          { ingredientId: 'ing-dark-chocolate', quantity: 30, unit: 'gram' },
          { ingredientId: 'ing-fresh-milk', quantity: 150, unit: 'ml' },
          { ingredientId: 'ing-ice-crystals', quantity: 100, unit: 'gram' },
        ],
      },
      {
        id: 'menu-lychee-tea',
        categoryId: 'cat-tea',
        name: 'Artisan Lychee Iced Tea',
        description: 'Seduhan teh hitam aromatik dipadu dengan sirup buah leci segar dan 2 butir buah leci asli yang manis sejuk.',
        price: 24000,
        image: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=800&q=80',
        isAvailable: true,
        isPopular: true,
        isRecommended: true,
        stock: 95,
        preparationTimeMinutes: 4,
        createdAt: new Date().toISOString(),
        ingredients: [
          { ingredientId: 'ing-earl-grey', quantity: 8, unit: 'gram' },
          { ingredientId: 'ing-ice-crystals', quantity: 120, unit: 'gram' },
        ],
      },
      {
        id: 'menu-nasi-goreng-kampung',
        categoryId: 'cat-food',
        name: 'Nasi Goreng Kampung Special',
        description: 'Nasi goreng harum rempah tradisional dengan suwiran ayam gurih, telur mata sapi, acar segar, dan kerupuk renyah.',
        price: 38000,
        image: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=800&q=80',
        isAvailable: true,
        isPopular: true,
        isRecommended: true,
        stock: 50,
        preparationTimeMinutes: 15,
        createdAt: new Date().toISOString(),
        ingredients: [
          { ingredientId: 'ing-rice', quantity: 160, unit: 'gram' },
          { ingredientId: 'ing-chicken-fillet', quantity: 60, unit: 'gram' },
          { ingredientId: 'ing-eggs', quantity: 1, unit: 'pcs' },
          { ingredientId: 'ing-butter', quantity: 15, unit: 'gram' },
        ],
        variants: [
          { id: 'v-ng-spicy-mild', name: 'Pedas Sedang', type: 'topping', additionalPrice: 0 },
          { id: 'v-ng-spicy-hot', name: 'Super Pedas (Level 3)', type: 'topping', additionalPrice: 0 },
          { id: 'v-ng-extra-egg', name: 'Tambah Telur Dadar/Mata Sapi', type: 'topping', additionalPrice: 5000 },
        ],
      },
      {
        id: 'menu-beef-bulgogi-bowl',
        categoryId: 'cat-food',
        name: 'Beef Bulgogi Rice Bowl',
        description: 'Daging sapi iris tipis juicy dimasak dengan saus bulgogi wijen manis gurih di atas nasi hangat pulen dan telur onsen.',
        price: 45000,
        image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80',
        isAvailable: true,
        isPopular: true,
        isRecommended: true,
        stock: 35,
        preparationTimeMinutes: 12,
        createdAt: new Date().toISOString(),
        ingredients: [
          { ingredientId: 'ing-rice', quantity: 160, unit: 'gram' },
          { ingredientId: 'ing-beef-slice', quantity: 90, unit: 'gram' },
          { ingredientId: 'ing-eggs', quantity: 1, unit: 'pcs' },
        ],
      },
      {
        id: 'menu-truffle-fries',
        categoryId: 'cat-snack',
        name: 'Truffle Parmesan Shoestring Fries',
        description: 'Kentang goreng renyah dibalut minyak truffle harum, parutan keju parmesan gurih, dan saus garlic mayo spesial.',
        price: 28000,
        image: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=800&q=80',
        isAvailable: true,
        isPopular: true,
        isRecommended: false,
        stock: 45,
        preparationTimeMinutes: 8,
        createdAt: new Date().toISOString(),
        ingredients: [
          { ingredientId: 'ing-fries', quantity: 200, unit: 'gram' },
          { ingredientId: 'ing-butter', quantity: 15, unit: 'gram' },
        ],
      },
      {
        id: 'menu-basque-cheesecake',
        categoryId: 'cat-dessert',
        name: 'San Sebastian Burnt Cheesecake',
        description: 'Kue keju panggang khas Spanyol dengan kerak karamel keemasan berpadu tekstur lembut creamy di bagian tengah.',
        price: 32000,
        image: 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=800&q=80',
        isAvailable: true,
        isPopular: true,
        isRecommended: true,
        stock: 25,
        preparationTimeMinutes: 2,
        createdAt: new Date().toISOString(),
        ingredients: [
          { ingredientId: 'ing-cream-cheese', quantity: 100, unit: 'gram' },
          { ingredientId: 'ing-eggs', quantity: 1, unit: 'pcs' },
          { ingredientId: 'ing-butter', quantity: 20, unit: 'gram' },
        ],
      },
      {
        id: 'menu-butter-croissant',
        categoryId: 'cat-dessert',
        name: 'Artisan French Butter Croissant',
        description: 'Croissant berlapis renyah keemasan (flaky) dengan aroma pure butter Prancis yang wangi menggugah selera.',
        price: 22000,
        image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=800&q=80',
        isAvailable: true,
        isPopular: false,
        isRecommended: false,
        stock: 30,
        preparationTimeMinutes: 3,
        createdAt: new Date().toISOString(),
        ingredients: [
          { ingredientId: 'ing-butter', quantity: 40, unit: 'gram' },
        ],
      },
    ];

    // 5. Tables (Meja 01 s/d Meja 10)
    this.tables = [
      { id: 'tbl-1', tableNumber: '01', qrCodeUrl: '/menu?table=01', isActive: true, capacity: 2, location: 'Window Area' },
      { id: 'tbl-2', tableNumber: '02', qrCodeUrl: '/menu?table=02', isActive: true, capacity: 2, location: 'Window Area' },
      { id: 'tbl-3', tableNumber: '03', qrCodeUrl: '/menu?table=03', isActive: true, capacity: 4, location: 'Main Indoor Hall' },
      { id: 'tbl-4', tableNumber: '04', qrCodeUrl: '/menu?table=04', isActive: true, capacity: 4, location: 'Main Indoor Hall' },
      { id: 'tbl-5', tableNumber: '05', qrCodeUrl: '/menu?table=05', isActive: true, capacity: 4, location: 'Main Indoor Hall' },
      { id: 'tbl-6', tableNumber: '06', qrCodeUrl: '/menu?table=06', isActive: true, capacity: 6, location: 'Family Lounge' },
      { id: 'tbl-7', tableNumber: '07', qrCodeUrl: '/menu?table=07', isActive: true, capacity: 6, location: 'Family Lounge' },
      { id: 'tbl-8', tableNumber: '08', qrCodeUrl: '/menu?table=08', isActive: true, capacity: 2, location: 'Outdoor Garden' },
      { id: 'tbl-9', tableNumber: '09', qrCodeUrl: '/menu?table=09', isActive: true, capacity: 4, location: 'Outdoor Garden' },
      { id: 'tbl-10', tableNumber: '10', qrCodeUrl: '/menu?table=10', isActive: true, capacity: 4, location: 'Outdoor Garden' },
    ];

    // 6. Pre-seed Past Orders for Realistic Charts & ML Forecast
    this.seedHistoricalOrders();
  }

  private seedHistoricalOrders() {
    const now = new Date();
    const mockOrderList: Order[] = [];

    // Helper to generate simulated past orders over the last 14 days
    const itemCatalog = [
      { menuId: 'menu-kopi-susu-aren', name: 'Es Kopi Susu Aren Signature', price: 26000, img: this.menus[0].image },
      { menuId: 'menu-matcha-latte', name: 'Kyoto Uji Matcha Latte', price: 32000, img: this.menus[3].image },
      { menuId: 'menu-nasi-goreng-kampung', name: 'Nasi Goreng Kampung Special', price: 38000, img: this.menus[6].image },
      { menuId: 'menu-beef-bulgogi-bowl', name: 'Beef Bulgogi Rice Bowl', price: 45000, img: this.menus[7].image },
      { menuId: 'menu-truffle-fries', name: 'Truffle Parmesan Shoestring Fries', price: 28000, img: this.menus[8].image },
      { menuId: 'menu-basque-cheesecake', name: 'San Sebastian Burnt Cheesecake', price: 32000, img: this.menus[9].image },
      { menuId: 'menu-butter-croissant', name: 'Artisan French Butter Croissant', price: 22000, img: this.menus[10].image },
    ];

    let orderCounter = 101;

    for (let dayOffset = 14; dayOffset >= 0; dayOffset--) {
      const orderDate = new Date(now);
      orderDate.setDate(now.getDate() - dayOffset);

      // Weekends have more traffic, weekday normal traffic
      const isWeekend = orderDate.getDay() === 0 || orderDate.getDay() === 6;
      const baseOrders = isWeekend ? 35 : 22;
      const orderCountForDay = baseOrders + Math.floor(Math.random() * 8);

      for (let i = 0; i < orderCountForDay; i++) {
        orderCounter++;
        // Peak hours: 8-10 (morning coffee), 12-14 (lunch), 18-21 (dinner & chill)
        let hour = 14;
        const rand = Math.random();
        if (rand < 0.25) hour = 8 + Math.floor(Math.random() * 3); // 8, 9, 10
        else if (rand < 0.6) hour = 12 + Math.floor(Math.random() * 3); // 12, 13, 14
        else if (rand < 0.9) hour = 18 + Math.floor(Math.random() * 4); // 18, 19, 20, 21
        else hour = 11 + Math.floor(Math.random() * 6);

        const orderTime = new Date(orderDate);
        orderTime.setHours(hour, Math.floor(Math.random() * 59), 0);

        const tableNum = String((i % 10) + 1).padStart(2, '0');
        const itemCount = 1 + Math.floor(Math.random() * 3);
        const items = [];
        let subtotal = 0;

        for (let j = 0; j < itemCount; j++) {
          const itemDef = itemCatalog[Math.floor(Math.random() * itemCatalog.length)];
          const qty = 1 + Math.floor(Math.random() * 2);
          const lineTotal = itemDef.price * qty;
          subtotal += lineTotal;
          items.push({
            id: `oi-${orderCounter}-${j}`,
            menuId: itemDef.menuId,
            menuName: itemDef.name,
            menuImage: itemDef.img,
            quantity: qty,
            unitPrice: itemDef.price,
            variantsPrice: 0,
            subtotal: lineTotal,
            selectedVariants: {
              size: { name: 'Regular (12oz)', price: 0 },
              sugar: 'Normal Sugar (100%)',
              ice: 'Normal Ice',
            },
          });
        }

        const tax = Math.round(subtotal * 0.1);
        const total = subtotal + tax;
        const isToday = dayOffset === 0;

        let orderStatus: Order['orderStatus'] = 'Selesai';
        let paymentStatus: Order['paymentStatus'] = 'Lunas';

        if (isToday) {
          if (i === orderCountForDay - 1) {
            orderStatus = 'Menunggu';
            paymentStatus = 'Belum Bayar';
          } else if (i === orderCountForDay - 2) {
            orderStatus = 'Diproses';
            paymentStatus = 'Sudah Bayar';
          } else if (i === orderCountForDay - 3) {
            orderStatus = 'Siap';
            paymentStatus = 'Lunas';
          }
        }

        mockOrderList.push({
          id: `ord-mock-${orderCounter}`,
          orderNumber: `ORD-${orderDate.getFullYear()}${String(orderDate.getMonth() + 1).padStart(2, '0')}${String(orderDate.getDate()).padStart(2, '0')}-${String(orderCounter).slice(-3)}`,
          tableId: `tbl-${parseInt(tableNum, 10)}`,
          tableNumber: tableNum,
          customerName: `Pelanggan Meja ${tableNum}`,
          items,
          subtotal,
          taxRate: 0.1,
          taxAmount: tax,
          serviceFee: 0,
          total,
          paymentMethod: i % 3 === 0 ? 'QRIS' : (i % 3 === 1 ? 'Tunai di Kasir' : 'Transfer Bank'),
          paymentStatus,
          orderStatus,
          createdAt: orderTime.toISOString(),
          updatedAt: orderTime.toISOString(),
          completedAt: orderStatus === 'Selesai' ? orderTime.toISOString() : undefined,
        });
      }
    }

    this.orders = mockOrderList;
  }

  // --- BUSINESS LOGIC: Recipe & Stock Deduction ---
  public deductStockForOrder(orderItems: Order['items']): { success: boolean; warnings: string[] } {
    if (!this.settings.autoDeductStock) return { success: true, warnings: [] };

    const warnings: string[] = [];

    for (const item of orderItems) {
      const menu = this.menus.find((m) => m.id === item.menuId);
      if (!menu || !menu.ingredients) continue;

      for (const recipeIng of menu.ingredients) {
        const ing = this.ingredients.find((i) => i.id === recipeIng.ingredientId);
        if (!ing) continue;

        const neededQuantity = recipeIng.quantity * item.quantity;
        ing.stock = Math.max(0, ing.stock - neededQuantity);
        ing.updatedAt = new Date().toISOString();

        if (ing.stock <= ing.minimumStock) {
          warnings.push(`Stok bahan "${ing.name}" menipis (Tersisa: ${ing.stock} ${ing.unit}, Batas Minimum: ${ing.minimumStock} ${ing.unit})`);
        }
      }
    }

    // Auto update menu availability if any essential ingredient runs out
    this.refreshMenuAvailability();

    return { success: true, warnings };
  }

  public refreshMenuAvailability() {
    for (const menu of this.menus) {
      if (!menu.ingredients || menu.ingredients.length === 0) continue;

      let canProduce = true;
      for (const req of menu.ingredients) {
        const ing = this.ingredients.find((i) => i.id === req.ingredientId);
        if (!ing || ing.stock < req.quantity) {
          canProduce = false;
          break;
        }
      }
      menu.isAvailable = canProduce;
    }
  }
}

export const db = new DatabaseStore();
