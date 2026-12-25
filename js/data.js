/**
 * Mock data for StreetHub – 2km street in Bangalore
 * Categories + sample shops + products/services
 */

const CATEGORIES = [
  { id: 'grocery',      label: 'Grocery',      emoji: '🛒', type: 'product' },
  { id: 'vegetables',   label: 'Vegetables',   emoji: '🥬', type: 'product' },
  { id: 'fruits',       label: 'Fruits',       emoji: '🍎', type: 'product' },
  { id: 'medical',      label: 'Medical',      emoji: '💊', type: 'product' },
  { id: 'tea',          label: 'Tea & Snacks', emoji: '☕', type: 'product' },
  { id: 'clinic',       label: 'Clinics',      emoji: '🏥', type: 'service' },
  { id: 'beauty',       label: 'Beauty',       emoji: '💅', type: 'service' },
  { id: 'haircut',      label: 'Haircut',      emoji: '💇', type: 'service' },
  { id: 'scooter',      label: 'Scooter',      emoji: '🛵', type: 'service' },
  { id: 'resort',       label: 'Resort',       emoji: '🏖️', type: 'venue' },
  { id: 'brewery',      label: 'Brewery',      emoji: '🍺', type: 'venue' },
];

const SHOPS = [
  // Grocery
  {
    id: 1, category: 'grocery', name: 'Fresh Mart Neighbourhood',
    address: 'Near Main Gate, Block A', distance: '180 m',
    phone: '9876501234', whatsapp: '9876501234',
    status: 'open', rating: 4.6, ratingCount: 214,
    openHours: '7:00 AM – 10:30 PM',
    description: 'Full grocery + household essentials. Your existing store.',
    emoji: '🛒'
  },
  {
    id: 2, category: 'grocery', name: 'Daily Needs Store',
    address: 'Opposite Temple Road', distance: '420 m',
    phone: '9876501235', whatsapp: '9876501235',
    status: 'open', rating: 4.3, ratingCount: 98,
    openHours: '6:30 AM – 11:00 PM',
    description: '24×7 style convenience + staples.',
    emoji: '🏪'
  },

  // Vegetables
  {
    id: 3, category: 'vegetables', name: 'Green Basket Veggies',
    address: 'Street corner, near bus stop', distance: '90 m',
    phone: '9876502001', whatsapp: '9876502001',
    status: 'open', rating: 4.7, ratingCount: 156,
    openHours: '6:00 AM – 9:00 PM',
    description: 'Fresh daily from KR Market. Best tomatoes & leafy greens.',
    emoji: '🥬'
  },
  {
    id: 4, category: 'vegetables', name: 'Farm Fresh Vegetables',
    address: 'Next to medical shop', distance: '310 m',
    phone: '9876502002', whatsapp: '9876502002',
    status: 'open', rating: 4.4, ratingCount: 87,
    openHours: '5:30 AM – 8:30 PM',
    description: 'Organic options available on request.',
    emoji: '🥦'
  },

  // Fruits
  {
    id: 5, category: 'fruits', name: 'Sweet Fruit Corner',
    address: 'Near school gate', distance: '150 m',
    phone: '9876503001', whatsapp: '9876503001',
    status: 'open', rating: 4.5, ratingCount: 112,
    openHours: '7:00 AM – 9:30 PM',
    description: 'Seasonal fruits, cut fruit packs for kids.',
    emoji: '🍎'
  },

  // Medical
  {
    id: 6, category: 'medical', name: 'Apollo Pharmacy Express',
    address: 'Main road, ground floor', distance: '200 m',
    phone: '9876504001', whatsapp: '9876504001',
    status: 'open', rating: 4.8, ratingCount: 320,
    openHours: '8:00 AM – 11:00 PM',
    description: 'Prescription + OTC. Home delivery available.',
    emoji: '💊'
  },
  {
    id: 7, category: 'medical', name: 'Neighbourhood Medicals',
    address: 'Beside clinic complex', distance: '280 m',
    phone: '9876504002', whatsapp: '9876504002',
    status: 'open', rating: 4.4, ratingCount: 65,
    openHours: '8:30 AM – 10:00 PM',
    description: 'Quick service, local trusted pharmacy.',
    emoji: '🩺'
  },

  // Tea
  {
    id: 8, category: 'tea', name: 'Chai Point & Snacks',
    address: 'Near apartment entrance', distance: '70 m',
    phone: '9876505001', whatsapp: '9876505001',
    status: 'open', rating: 4.6, ratingCount: 189,
    openHours: '6:00 AM – 10:00 PM',
    description: 'Filter coffee, tea, bun-maska, evening snacks.',
    emoji: '☕'
  },

  // Clinics
  {
    id: 9, category: 'clinic', name: 'Family Care Clinic',
    address: 'Clinic complex, 1st floor', distance: '250 m',
    phone: '9876506001', whatsapp: '9876506001',
    status: 'open', rating: 4.7, ratingCount: 142,
    openHours: '9:00 AM – 1:00 PM, 5:00 PM – 9:00 PM',
    description: 'General physician + paediatrician. Walk-in & appointments.',
    emoji: '🏥'
  },
  {
    id: 10, category: 'clinic', name: 'Dental Smile Studio',
    address: 'Same complex, 2nd floor', distance: '250 m',
    phone: '9876506002', whatsapp: '9876506002',
    status: 'open', rating: 4.5, ratingCount: 78,
    openHours: '10:00 AM – 8:00 PM',
    description: 'Dental care for the whole family.',
    emoji: '🦷'
  },

  // Beauty
  {
    id: 11, category: 'beauty', name: 'Glow Beauty Parlour',
    address: 'Lane 2, near park', distance: '350 m',
    phone: '9876507001', whatsapp: '9876507001',
    status: 'open', rating: 4.6, ratingCount: 95,
    openHours: '10:00 AM – 8:00 PM',
    description: 'Facials, threading, waxing, bridal packages.',
    emoji: '💅'
  },

  // Haircut
  {
    id: 12, category: 'haircut', name: 'Style Cut Salon',
    address: 'Main road, next to tea shop', distance: '120 m',
    phone: '9876508001', whatsapp: '9876508001',
    status: 'busy', rating: 4.4, ratingCount: 130,
    openHours: '9:00 AM – 9:00 PM',
    description: 'Men & kids haircut. Quick service.',
    emoji: '💇'
  },
  {
    id: 13, category: 'haircut', name: 'Ladies Hair Studio',
    address: 'Opposite beauty parlour', distance: '360 m',
    phone: '9876508002', whatsapp: '9876508002',
    status: 'open', rating: 4.7, ratingCount: 88,
    openHours: '10:00 AM – 7:30 PM',
    description: 'Haircut, colour, styling, spa.',
    emoji: '✂️'
  },

  // Scooter
  {
    id: 14, category: 'scooter', name: 'Quick Fix Bike Point',
    address: 'Corner workshop', distance: '400 m',
    phone: '9876509001', whatsapp: '9876509001',
    status: 'open', rating: 4.5, ratingCount: 67,
    openHours: '8:00 AM – 8:00 PM',
    description: 'Puncture, oil change, basic repairs. Same-day service.',
    emoji: '🛵'
  },

  // Resort
  {
    id: 15, category: 'resort', name: 'Holiday Village Resort',
    address: 'End of the street, 1.8 km', distance: '1.8 km',
    phone: '9876510001', whatsapp: '9876510001',
    status: 'open', rating: 4.8, ratingCount: 412,
    openHours: '24 hours (reception)',
    description: 'Family resort with pool, kids play area, restaurant & stay options. Perfect weekend getaway without leaving the neighbourhood.',
    emoji: '🏖️',
    features: ['Swimming Pool', 'Kids Zone', 'Restaurant', 'Day Outing', 'Rooms']
  },

  // Brewery
  {
    id: 16, category: 'brewery', name: 'Street Side Brewery',
    address: 'Near resort, 1.6 km', distance: '1.6 km',
    phone: '9876511001', whatsapp: '9876511001',
    status: 'open', rating: 4.6, ratingCount: 278,
    openHours: '12:00 PM – 11:30 PM',
    description: 'Craft beer, live sports, good food. Family-friendly till 9 PM. Happy hours 4–7 PM.',
    emoji: '🍺',
    features: ['Craft Beer', 'Live Sports', 'Food Menu', 'Happy Hours', 'Outdoor Seating']
  },
];

const PRODUCTS = {
  // Grocery (store 1)
  1: [
    { id: 101, category: 'Staples', name: 'Sona Masoori Rice', weight: '5 kg', mrp: 320, price: 299, stock: 40 },
    { id: 102, category: 'Staples', name: 'Aashirvaad Atta', weight: '5 kg', mrp: 280, price: 265, stock: 55 },
    { id: 103, category: 'Staples', name: 'Toor Dal', weight: '1 kg', mrp: 160, price: 148, stock: 30 },
    { id: 104, category: 'Dairy', name: 'Amul Toned Milk', volume: '500 ml', mrp: 30, price: 28, stock: 80 },
    { id: 105, category: 'Dairy', name: 'Amul Butter', weight: '100 g', mrp: 58, price: 55, stock: 45 },
    { id: 106, category: 'Household', name: 'Vim Dishwash Bar', weight: '150 g', mrp: 25, price: 22, stock: 60 },
    { id: 107, category: 'Personal Care', name: 'Lux Soap', weight: '100 g', mrp: 45, price: 40, stock: 70 },
    { id: 108, category: 'Snacks', name: 'Parle-G Biscuits', weight: '800 g', mrp: 70, price: 65, stock: 50 },
    { id: 109, category: 'Beverages', name: 'Tata Tea Gold', weight: '500 g', mrp: 290, price: 275, stock: 25 },
    { id: 110, category: 'Spices', name: 'Everest Garam Masala', weight: '100 g', mrp: 85, price: 78, stock: 35 },
  ],
  2: [
    { id: 201, category: 'Staples', name: 'India Gate Basmati', weight: '1 kg', mrp: 180, price: 165, stock: 20 },
    { id: 202, category: 'Dairy', name: 'Nandini Milk', volume: '1 L', mrp: 56, price: 54, stock: 40 },
    { id: 203, category: 'Snacks', name: 'Lays Classic', weight: '52 g', mrp: 20, price: 20, stock: 100 },
  ],

  // Vegetables
  3: [
    { id: 301, category: 'Leafy', name: 'Palak (Spinach)', weight: '1 bunch', mrp: 25, price: 20, stock: 40 },
    { id: 302, category: 'Leafy', name: 'Coriander', weight: '1 bunch', mrp: 15, price: 12, stock: 50 },
    { id: 303, category: 'Vegetables', name: 'Tomato', weight: '1 kg', mrp: 40, price: 32, stock: 60 },
    { id: 304, category: 'Vegetables', name: 'Onion', weight: '1 kg', mrp: 35, price: 28, stock: 80 },
    { id: 305, category: 'Vegetables', name: 'Potato', weight: '1 kg', mrp: 30, price: 25, stock: 70 },
    { id: 306, category: 'Vegetables', name: 'Carrot', weight: '500 g', mrp: 30, price: 25, stock: 35 },
    { id: 307, category: 'Vegetables', name: 'Beans', weight: '500 g', mrp: 45, price: 38, stock: 25 },
  ],
  4: [
    { id: 401, category: 'Vegetables', name: 'Capsicum', weight: '500 g', mrp: 50, price: 42, stock: 20 },
    { id: 402, category: 'Vegetables', name: 'Cabbage', weight: '1 pc', mrp: 30, price: 25, stock: 15 },
  ],

  // Fruits
  5: [
    { id: 501, category: 'Fruits', name: 'Banana (Robusta)', weight: '1 dozen', mrp: 50, price: 42, stock: 30 },
    { id: 502, category: 'Fruits', name: 'Apple (Shimla)', weight: '1 kg', mrp: 180, price: 160, stock: 25 },
    { id: 503, category: 'Fruits', name: 'Orange', weight: '1 kg', mrp: 80, price: 70, stock: 20 },
    { id: 504, category: 'Fruits', name: 'Pomegranate', weight: '1 kg', mrp: 160, price: 145, stock: 15 },
    { id: 505, category: 'Cut Fruit', name: 'Mixed Fruit Bowl', weight: '300 g', mrp: 90, price: 80, stock: 12 },
  ],

  // Medical
  6: [
    { id: 601, category: 'OTC', name: 'Crocin Advance', weight: '15 tabs', mrp: 30, price: 28, stock: 50 },
    { id: 602, category: 'OTC', name: 'Dolo 650', weight: '15 tabs', mrp: 35, price: 32, stock: 45 },
    { id: 603, category: 'Personal Care', name: 'Savlon Antiseptic', volume: '100 ml', mrp: 85, price: 78, stock: 20 },
    { id: 604, category: 'Baby', name: 'Johnson Baby Oil', volume: '100 ml', mrp: 120, price: 110, stock: 15 },
    { id: 605, category: 'OTC', name: 'Vicks VapoRub', weight: '25 g', mrp: 95, price: 88, stock: 30 },
  ],
  7: [
    { id: 701, category: 'OTC', name: 'Combiflam', weight: '20 tabs', mrp: 45, price: 42, stock: 25 },
  ],

  // Tea
  8: [
    { id: 801, category: 'Hot', name: 'Cutting Chai', weight: '', mrp: 15, price: 12, stock: 999 },
    { id: 802, category: 'Hot', name: 'Filter Coffee', weight: '', mrp: 25, price: 20, stock: 999 },
    { id: 803, category: 'Snacks', name: 'Bun Maska', weight: '1 pc', mrp: 40, price: 35, stock: 20 },
    { id: 804, category: 'Snacks', name: 'Samosa', weight: '2 pcs', mrp: 30, price: 25, stock: 30 },
    { id: 805, category: 'Snacks', name: 'Vada Pav', weight: '1 pc', mrp: 25, price: 20, stock: 25 },
  ],
};

const SERVICES = {
  // Clinic
  9: [
    { id: 901, name: 'General Consultation', duration: 15, price: 400, description: 'GP visit' },
    { id: 902, name: 'Paediatric Consultation', duration: 20, price: 500, description: 'For children' },
    { id: 903, name: 'Follow-up Visit', duration: 10, price: 250, description: 'Within 7 days' },
  ],
  10: [
    { id: 1001, name: 'Dental Check-up', duration: 20, price: 350, description: 'Full oral exam' },
    { id: 1002, name: 'Scaling & Cleaning', duration: 45, price: 1200, description: 'Professional cleaning' },
    { id: 1003, name: 'Tooth Filling', duration: 30, price: 1500, description: 'Starting price' },
  ],

  // Beauty
  11: [
    { id: 1101, name: 'Threading (Eyebrows)', duration: 15, price: 40, description: '' },
    { id: 1102, name: 'Facial – Basic', duration: 45, price: 499, description: 'Cleanup + massage' },
    { id: 1103, name: 'Full Arms Waxing', duration: 30, price: 350, description: '' },
    { id: 1104, name: 'Bridal Package', duration: 180, price: 4999, description: 'Full day package' },
  ],

  // Haircut
  12: [
    { id: 1201, name: 'Men Haircut', duration: 25, price: 150, description: 'Includes wash' },
    { id: 1202, name: 'Kids Haircut', duration: 20, price: 120, description: 'Under 12 years' },
    { id: 1203, name: 'Beard Trim', duration: 15, price: 80, description: '' },
  ],
  13: [
    { id: 1301, name: 'Ladies Haircut', duration: 40, price: 450, description: '' },
    { id: 1302, name: 'Hair Colour (Root)', duration: 60, price: 1200, description: 'Starting' },
    { id: 1303, name: 'Hair Spa', duration: 60, price: 999, description: '' },
  ],

  // Scooter
  14: [
    { id: 1401, name: 'Puncture Repair', duration: 30, price: 80, description: 'Tube or tubeless' },
    { id: 1402, name: 'Oil Change', duration: 20, price: 350, description: 'Engine oil + filter check' },
    { id: 1403, name: 'Basic Service', duration: 60, price: 499, description: 'Chain, brakes, tuning' },
    { id: 1404, name: 'Emergency Pickup', duration: 0, price: 150, description: 'Within 2 km' },
  ],
};

// Venue special content
const VENUE_DETAILS = {
  15: { // Resort
    packages: [
      { id: 'r1', name: 'Day Outing (Adult)', price: 899, desc: 'Pool + lunch + kids zone' },
      { id: 'r2', name: 'Day Outing (Child)', price: 599, desc: 'Under 12 years' },
      { id: 'r3', name: 'Overnight Stay (Standard)', price: 3499, desc: 'Room + breakfast for 2' },
      { id: 'r4', name: 'Weekend Family Package', price: 5999, desc: '2 nights + meals' },
    ],
    highlights: ['Large swimming pool', 'Kids play area & trampoline', 'Multi-cuisine restaurant', 'Indoor games', 'Ample parking']
  },
  16: { // Brewery
    packages: [
      { id: 'b1', name: 'Happy Hour Pitcher', price: 699, desc: '4–7 PM, selected beers' },
      { id: 'b2', name: 'Craft Beer Flight', price: 449, desc: '4 × 150 ml tasting' },
      { id: 'b3', name: 'Starters Platter', price: 599, desc: 'Shares for 2–3' },
      { id: 'b4', name: 'Table Reservation', price: 0, desc: 'Free – just book your slot' },
    ],
    highlights: ['6–8 rotating craft beers', 'Live football & cricket', 'Outdoor beer garden', 'Family seating till 9 PM', 'Good music volume control']
  }
};

function getShopsByCategory(catId) {
  return SHOPS.filter(s => s.category === catId);
}

function getShop(id) {
  return SHOPS.find(s => s.id === id);
}

function getProducts(shopId) {
  return PRODUCTS[shopId] || [];
}

function getServices(shopId) {
  return SERVICES[shopId] || [];
}

function getVenueDetails(shopId) {
  return VENUE_DETAILS[shopId] || null;
}

function searchAll(query) {
  const q = query.toLowerCase().trim();
  if (!q) return { shops: [], products: [], services: [] };

  const shops = SHOPS.filter(s =>
    s.name.toLowerCase().includes(q) ||
    s.description.toLowerCase().includes(q) ||
    s.category.includes(q)
  );

  const products = [];
  Object.entries(PRODUCTS).forEach(([shopId, items]) => {
    items.forEach(p => {
      if (p.name.toLowerCase().includes(q) || (p.category && p.category.toLowerCase().includes(q))) {
        products.push({ ...p, shopId: Number(shopId), shopName: getShop(Number(shopId))?.name });
      }
    });
  });

  const services = [];
  Object.entries(SERVICES).forEach(([shopId, items]) => {
    items.forEach(s => {
      if (s.name.toLowerCase().includes(q)) {
        services.push({ ...s, shopId: Number(shopId), shopName: getShop(Number(shopId))?.name });
      }
    });
  });

  return { shops, products, services };
}
