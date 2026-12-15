import bcrypt from 'bcryptjs';
import { applySchema, closeDb, getDb } from './connection.js';

export const SEED_USERS = [
  { id: 1, name: 'Ada Stores', email: 'seller@bmart.com', password: '123456', role: 'seller', phone: '08011111111', address: '', state: 'Lagos' },
  { id: 2, name: 'Tunde Craft', email: 'seller2@bmart.com', password: '123456', role: 'seller', phone: '08022222222', address: '', state: 'Abuja' },
  { id: 3, name: 'Amina Bello', email: 'buyer@bmart.com', password: '123456', role: 'buyer', phone: '08033333333', address: '12 Market Road, Ikeja', state: 'Lagos' },
];

export const SEED_SHOPS = [
  { sellerId: 1, shopName: 'Ada Fabrics and Decor', description: 'Quality fabrics and home decor.', category: 'Tailoring and Fashion Supplies', state: 'Lagos', verified: 1 },
  { sellerId: 2, shopName: 'Tunde Clinical Supplies', description: 'Light clinical equipment for students.', category: 'Light Clinical Equipment', state: 'Abuja', verified: 1 },
];

export const SEED_PRODUCTS = [
  { id: 101, sellerId: 1, name: 'Ankara Wax Print Fabric - Design 1 (6 Yards)', category: 'Tailoring and Fashion Supplies', description: 'Bold, colorfast Ankara wax print in burnt orange and black. Six yards, ready to cut.', price: 18500, stock: 35, available: 1, image: '/catalog/Ankara1.jpg' },
  { id: 102, sellerId: 1, name: 'Ankara Wax Print Fabric - Design 2 (6 Yards)', category: 'Tailoring and Fashion Supplies', description: 'Vibrant patterned Ankara wax print fabric. Six yards, ready to cut.', price: 20500, stock: 35, available: 1, image: '/catalog/Ankara2.jpg' },
  { id: 103, sellerId: 1, name: 'Ankara Wax Print Fabric - Design 3 (6 Yards)', category: 'Tailoring and Fashion Supplies', description: 'Colorfast Ankara wax print in classic geometric motifs. Six yards, ready to cut.', price: 18500, stock: 35, available: 1, image: '/catalog/Ankara3.webp' },
  { id: 104, sellerId: 1, name: 'Ankara Wax Print Fabric - Design 4 (6 Yards)', category: 'Tailoring and Fashion Supplies', description: 'Rich traditional Ankara wax print fabric. Six yards, ready to cut.', price: 18500, stock: 35, available: 1, image: '/catalog/Ankara4.webp' },
  { id: 105, sellerId: 1, name: 'Ankara Wax Print Fabric - Design 5 (6 Yards)', category: 'Tailoring and Fashion Supplies', description: 'Durable cotton Ankara wax print fabric. Six yards, ready to cut.', price: 18500, stock: 35, available: 1, image: '/catalog/Ankara5.jpg' },
  { id: 106, sellerId: 1, name: "Premium Tailor's Scissors", category: 'Tailoring and Fashion Supplies', description: 'Forged steel 10-inch shears with gold-finish handles for clean, effortless fabric cuts.', price: 9800, stock: 40, available: 1, image: '/catalog/Scissor1.webp' },
  { id: 107, sellerId: 1, name: 'Soft Measuring Tape (150 cm)', category: 'Tailoring and Fashion Supplies', description: 'Retractable fiberglass tape with cm and inch markings that will not stretch.', price: 1200, stock: 150, available: 1, image: '/catalog/Tape1.jpg' },
  { id: 108, sellerId: 1, name: 'Thread Spool Set (24 Colors)', category: 'Tailoring and Fashion Supplies', description: 'Strong polyester sewing thread in 24 vibrant colors for hand and machine sewing.', price: 4500, stock: 80, available: 1, image: '/catalog/Thread1.webp' },
  { id: 109, sellerId: 1, name: 'Brass Zipper Pack (10 Pieces)', category: 'Tailoring and Fashion Supplies', description: 'Durable navy-tape zippers with gold-tone teeth, ideal for skirts, trousers and bags.', price: 2800, stock: 120, available: 1, image: '/catalog/Zipper brass gold metal teeth.jpg' },
  { id: 110, sellerId: 1, name: 'Pearl Button Assortment', category: 'Tailoring and Fashion Supplies', description: 'A mixed jar of pearl, gold shank and colored buttons in several sizes.', price: 3200, stock: 90, available: 1, image: '/catalog/Button (two holes round).jpg' },
  { id: 111, sellerId: 1, name: 'Adjustable Dress Form Mannequin', category: 'Tailoring and Fashion Supplies', description: 'Linen-finish torso with chrome stand for fitting, draping and window displays.', price: 45000, stock: 8, available: 1, image: '/catalog/Mannequin(adjustable form).jpg' },
  { id: 112, sellerId: 1, name: "Tailor's Chalk and Marker Set", category: 'Tailoring and Fashion Supplies', description: 'Three washable chalk wedges and a fine marking pencil for precise pattern work.', price: 2500, stock: 100, available: 1, image: "/catalog/Tailor's chalk set.jpg" },
  { id: 113, sellerId: 1, name: 'French Net Lace (5 Yards)', category: 'Tailoring and Fashion Supplies', description: 'Delicate dusty-rose net lace with a floral weave for gowns, veils and trims.', price: 32000, stock: 20, available: 1, image: '/catalog/French net lace.jpg' },
  { id: 114, sellerId: 1, name: 'Sewing Machine Needle Assortment', category: 'Tailoring and Fashion Supplies', description: 'Color-coded universal, ballpoint and denim needles in sizes 70/10 to 110/18.', price: 1800, stock: 200, available: 1, image: '/catalog/Universal needle (10 set).jpg' },
  { id: 115, sellerId: 1, name: 'Sunburst Gold Wall Mirror', category: 'Home Decor', description: 'A statement mirror with a gold sunburst frame that brightens any living space.', price: 24000, stock: 12, available: 1, image: '/catalog/Gold sunbrust wall mirror.jpg' },
  { id: 116, sellerId: 1, name: 'Handwoven Raffia Basket Set', category: 'Home Decor', description: 'Two natural raffia baskets with handles, perfect for storage and styling.', price: 12500, stock: 25, available: 1, image: '/catalog/Rim handwoven basket.jpg' },
  { id: 117, sellerId: 1, name: 'Matte Terracotta Vase with Pampas', category: 'Home Decor', description: 'Hand-finished terracotta vase paired with dried pampas stems.', price: 8900, stock: 30, available: 1, image: '/catalog/Terracotta vase.jpg' },
  { id: 118, sellerId: 1, name: 'Scented Soy Candle Trio', category: 'Home Decor', description: 'Three hand-poured soy candles in cream, sage and terracotta glass jars.', price: 7500, stock: 60, available: 1, image: '/catalog/Aqua soi candle.jpg' },
  { id: 119, sellerId: 1, name: 'Velvet Throw Cushion Pair (Emerald)', category: 'Home Decor', description: 'Plush emerald and mustard velvet cushions with piped edges.', price: 6800, stock: 45, available: 1, image: '/catalog/Peacock velvet cushion.jpg' },
  { id: 120, sellerId: 1, name: 'Minimalist Wall Clock', category: 'Home Decor', description: 'Silent-sweep quartz clock with a matte black frame and gold accents.', price: 11200, stock: 22, available: 1, image: '/catalog/Brass minimalist wall clock.jpg' },
  { id: 121, sellerId: 1, name: 'Arc Floor Lamp', category: 'Home Decor', description: 'A marble-base arc lamp in brushed gold with a coral dome shade.', price: 38000, stock: 9, available: 1, image: '/catalog/Arc floor lamp.jpg' },
  { id: 122, sellerId: 1, name: 'Potted Fiddle Leaf Plant (Faux)', category: 'Home Decor', description: 'Lifelike faux fiddle-leaf fig in a cream ceramic pot with gold detail.', price: 15800, stock: 18, available: 1, image: '/catalog/Potted plant1.jpg' },
  { id: 123, sellerId: 1, name: 'Gallery Photo Frame Set (3 Pieces)', category: 'Home Decor', description: 'Three framed art prints in black, wood and gold for a ready-made gallery wall.', price: 9500, stock: 28, available: 1, image: '/catalog/Gallery photo frame.jpg' },
  { id: 124, sellerId: 1, name: 'Boho Woven Area Rug (Cream)', category: 'Home Decor', description: 'Soft cream rug with terracotta and sage geometric borders and tasseled fringe.', price: 52000, stock: 6, available: 1, image: '/catalog/SUMGAR boho trial rug.jpg' },
  { id: 125, sellerId: 2, name: 'Cardiology Stethoscope (Teal)', category: 'Light Clinical Equipment', description: 'Dual-head stethoscope with tunable diaphragm and soft-seal ear tips.', price: 28000, stock: 25, available: 1, image: '/catalog/3M littmann stethoscope.jpg' },
  { id: 126, sellerId: 2, name: 'Digital Arm Blood Pressure Monitor', category: 'Light Clinical Equipment', description: 'Automatic upper-arm monitor with a large display and adjustable cuff.', price: 22000, stock: 30, available: 1, image: '/catalog/3 Upper arm blood presure monitor.jpg' },
  { id: 127, sellerId: 2, name: 'Infrared Forehead Thermometer', category: 'Light Clinical Equipment', description: 'Non-contact thermometer with one-second reading and a clear digital screen.', price: 14500, stock: 40, available: 1, image: '/catalog/Infrared forehead thermometer.jpg' },
  { id: 128, sellerId: 2, name: 'Fingertip Pulse Oximeter', category: 'Light Clinical Equipment', description: 'Compact oximeter showing blood oxygen and pulse rate on a bright display.', price: 12800, stock: 50, available: 1, image: '/catalog/Fingertip pulse oximeter.jpg' },
  { id: 129, sellerId: 2, name: 'Diagnostic Penlight', category: 'Light Clinical Equipment', description: 'Slim pupil-gauge penlight with a pocket clip and warm-white LED.', price: 3500, stock: 100, available: 1, image: '/catalog/Penlight with pupilometer.jpg' },
  { id: 130, sellerId: 2, name: 'Percussion Reflex Hammer', category: 'Light Clinical Equipment', description: 'Taylor-style reflex hammer with a rubber head and non-slip metal handle.', price: 4200, stock: 60, available: 1, image: '/catalog/Taylor percussion hammer.jpg' },
  { id: 131, sellerId: 2, name: 'Lister Bandage Scissors', category: 'Light Clinical Equipment', description: 'Stainless steel bandage scissors with a blunt safety tip and blue handles.', price: 3800, stock: 80, available: 1, image: '/catalog/Lister bandage scissor.jpg' },
  { id: 132, sellerId: 2, name: 'Compact First Aid Kit', category: 'Light Clinical Equipment', description: 'Hard-shell red kit with carry handle, bandages, plasters and dressings.', price: 16500, stock: 35, available: 1, image: '/catalog/First Aid kit pack bag.jpg' },
  { id: 133, sellerId: 2, name: 'Nitrile Examination Gloves (Box of 100)', category: 'Light Clinical Equipment', description: 'Powder-free, latex-free nitrile gloves for clinical and lab use.', price: 7800, stock: 70, available: 1, image: '/catalog/Nitrile medical gloves.jpg' },
  { id: 134, sellerId: 2, name: 'Digital Glucometer Kit', category: 'Light Clinical Equipment', description: 'Fast-reading glucometer with test strips, lancing pen and a clear LCD.', price: 13500, stock: 30, available: 1, image: '/catalog/Control D Glucometer.jpg' },
  { id: 135, sellerId: 1, name: 'Raw Shea Body Butter (250 g)', category: 'Cosmetics', description: 'Unrefined shea butter whipped smooth for deep, lasting skin moisture.', price: 3500, stock: 120, available: 1, image: '/catalog/Organic shea butter.jpg' },
  { id: 136, sellerId: 1, name: 'Matte Liquid Lipstick (Rosewood)', category: 'Cosmetics', description: 'A comfortable long-wear matte lip color in a warm rosewood shade.', price: 4800, stock: 90, available: 1, image: '/catalog/Color queen matte lipstick.jpg' },
  { id: 137, sellerId: 1, name: 'Rose Eau de Parfum (50 ml)', category: 'Cosmetics', description: 'A soft floral fragrance with rose, musk and a gold-cap finish.', price: 18500, stock: 40, available: 1, image: '/catalog/Rose Eau de parfum.jpg' },
  { id: 138, sellerId: 1, name: 'Vitamin C Face Serum (30 ml)', category: 'Cosmetics', description: 'Brightening serum in an amber dropper bottle for a fresh, even glow.', price: 9800, stock: 55, available: 1, image: '/catalog/Eva skin Vitamin C face serum.jpg' },
  { id: 139, sellerId: 1, name: 'Authentic African Black Soap (200 g)', category: 'Cosmetics', description: 'Traditional black soap for gentle daily cleansing, wrapped in kraft paper.', price: 2200, stock: 150, available: 1, image: '/catalog/Drynimo African Black soap.jpg' },
  { id: 140, sellerId: 1, name: 'Hydrating Body Lotion (400 ml)', category: 'Cosmetics', description: 'Light, fast-absorbing lotion with a pump bottle and a soft floral scent.', price: 5600, stock: 85, available: 1, image: '/catalog/Dove nourishing body lotion.jpg' },
  { id: 141, sellerId: 1, name: 'Gel Nail Polish Duo (Ruby and Nude)', category: 'Cosmetics', description: 'Two chip-resistant, high-gloss shades for a bold or soft manicure.', price: 3900, stock: 100, available: 1, image: '/catalog/Apres Spellbound gel polish.jpg' },
  { id: 142, sellerId: 1, name: 'Pressed Compact Powder', category: 'Cosmetics', description: 'Silky pressed powder in a gold mirror compact with a fluffy puff.', price: 6400, stock: 65, available: 1, image: '/catalog/Clorstay pressed powder.jpg' },
  { id: 143, sellerId: 1, name: 'Argan Hair Growth Oil (60 ml)', category: 'Cosmetics', description: 'Nourishing argan oil in a dark-green dropper bottle for shine and strength.', price: 5200, stock: 75, available: 1, image: '/catalog/Argan hair oil.jpg' },
  { id: 144, sellerId: 1, name: 'Clay Detox Face Mask (150 g)', category: 'Cosmetics', description: 'Mineral clay mask that deep-cleans pores, with a wooden applicator.', price: 6900, stock: 50, available: 1, image: '/catalog/Charcoal clay Detox face mask.jpg' },
];

export const SEED_ORDERS = [
  {
    id: 'ORD-001',
    buyerId: 3,
    sellerId: 1,
    date: '2026-11-02',
    status: 'Shipped',
    address: '12 Market Road, Ikeja',
    paid: 1,
    paymentMethod: 'bank_transfer',
    items: [{ productId: 101, name: 'Ankara Wax Print Fabric - Design 1 (6 Yards)', qty: 2, unitPrice: 18500 }],
  },
  {
    id: 'ORD-002',
    buyerId: 3,
    sellerId: 1,
    date: '2026-11-10',
    status: 'Completed',
    address: '12 Market Road, Ikeja',
    paid: 1,
    paymentMethod: 'card',
    items: [{ productId: 135, name: 'Raw Shea Body Butter (250 g)', qty: 3, unitPrice: 3500 }],
  },
  {
    id: 'ORD-003',
    buyerId: 3,
    sellerId: 2,
    date: '2026-11-20',
    status: 'Pending',
    address: '12 Market Road, Ikeja',
    paid: 1,
    paymentMethod: 'ussd',
    items: [{ productId: 125, name: 'Cardiology Stethoscope (Teal)', qty: 1, unitPrice: 28000 }],
  },
];

export const SEED_REVIEWS = [
  { id: 1, productId: 135, buyerId: 3, rating: 5, comment: 'Smooth and pure. Very happy.' },
];

/**
 * Populates the database with demo users, shops, products, orders, and reviews
 * only if the users table is empty (idempotent).
 */
export function seedDatabase(db) {
  const existingUsers = db.prepare('SELECT COUNT(*) AS count FROM users').get();
  if (existingUsers.count > 0) {
    return false;
  }

  const insertUser = db.prepare(`
    INSERT INTO users (id, name, email, password_hash, role, phone, address, state)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertShop = db.prepare(`
    INSERT INTO shops (seller_id, shop_name, description, category, state, verified)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const insertProduct = db.prepare(`
    INSERT INTO products (id, seller_id, name, category, description, price, stock, available, image)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertOrder = db.prepare(`
    INSERT INTO orders (id, buyer_id, seller_id, date, status, address, paid, payment_method)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertOrderItem = db.prepare(`
    INSERT INTO order_items (order_id, product_id, name, qty, unit_price)
    VALUES (?, ?, ?, ?, ?)
  `);
  const insertReview = db.prepare(`
    INSERT INTO reviews (id, product_id, buyer_id, rating, comment)
    VALUES (?, ?, ?, ?, ?)
  `);

  db.exec('BEGIN');
  try {
    for (const u of SEED_USERS) {
      const hash = bcrypt.hashSync(u.password, 10);
      insertUser.run(u.id, u.name, u.email, hash, u.role, u.phone, u.address, u.state);
    }

    for (const s of SEED_SHOPS) {
      insertShop.run(s.sellerId, s.shopName, s.description, s.category, s.state, s.verified);
    }

    for (const p of SEED_PRODUCTS) {
      insertProduct.run(p.id, p.sellerId, p.name, p.category, p.description, p.price, p.stock, p.available, p.image);
    }

    for (const o of SEED_ORDERS) {
      insertOrder.run(o.id, o.buyerId, o.sellerId, o.date, o.status, o.address, o.paid, o.paymentMethod);
      for (const item of o.items) {
        insertOrderItem.run(o.id, item.productId, item.name, item.qty, item.unitPrice);
      }
    }

    for (const r of SEED_REVIEWS) {
      insertReview.run(r.id, r.productId, r.buyerId, r.rating, r.comment);
    }

    db.exec('COMMIT');
    return true;
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

const isMain = process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/'));
if (isMain) {
  const db = getDb();
  applySchema(db);
  const seeded = seedDatabase(db);
  console.log(seeded ? 'Database seeded successfully.' : 'Database already contains data; skipped seeding.');
  closeDb();
}
