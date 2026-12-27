/**
 * Mock data for StreetHub – real shops on the street
 * Categories + sample shops + products/services
 */

const CATEGORIES = [
  { id: 'grocery',      label: 'Grocery',      emoji: '🛒', type: 'product' },
  { id: 'vegetables',   label: 'Vegetables',   emoji: '🥬', type: 'product' },
  { id: 'medical',      label: 'Medical',      emoji: '💊', type: 'product' },
  { id: 'tea',          label: 'Coffee & Tea', emoji: '☕', type: 'product' },
  { id: 'sweets',       label: 'Sweets',       emoji: '🍬', type: 'product' },
  { id: 'bakery',       label: 'Bakery',       emoji: '🥐', type: 'product' },
  { id: 'clinic',       label: 'Clinics',      emoji: '🏥', type: 'service' },
  { id: 'beauty',       label: 'Beauty',       emoji: '💅', type: 'service' },
  { id: 'haircut',      label: 'Haircut',      emoji: '💇', type: 'service' },
  { id: 'optical',      label: 'Optical',      emoji: '🥽', type: 'service' },
  { id: 'tailor',       label: 'Tailor',       emoji: '🧵', type: 'service' },
  { id: 'temple',       label: 'Temple',       emoji: '🛕', type: 'venue' },
  { id: 'resort',       label: 'Resort',       emoji: '🏖️', type: 'venue' },
  { id: 'brewery',      label: 'Brewery',      emoji: '🍺', type: 'venue' },
];

const SHOPS = [
  // Grocery / Provision
  {
    id: 1, category: 'grocery', name: 'Fresh Square',
    address: 'Main road', distance: '120 m',
    phone: '9876501234', whatsapp: '9876501234',
    status: 'open', rating: 4.5, ratingCount: 180,
    openHours: '7:00 AM – 10:30 PM',
    description: 'Full provision store – staples, household & daily needs.',
    emoji: '🛒'
  },
  {
    id: 2, category: 'grocery', name: 'Mangalore Stores',
    address: 'Near temple road', distance: '280 m',
    phone: '9876501235', whatsapp: '9876501235',
    status: 'open', rating: 4.4, ratingCount: 95,
    openHours: '6:30 AM – 10:00 PM',
    description: 'Popular provision store with Mangalorean specialties.',
    emoji: '🏪'
  },

  // Vegetables
  {
    id: 3, category: 'vegetables', name: 'Halli Thora',
    address: 'Street corner', distance: '90 m',
    phone: '9876502001', whatsapp: '9876502001',
    status: 'open', rating: 4.6, ratingCount: 140,
    openHours: '6:00 AM – 9:00 PM',
    description: 'Fresh vegetables daily. Local favourite.',
    emoji: '🥬'
  },

  // Medical
  {
    id: 4, category: 'medical', name: 'Brahmi Medical Store',
    address: 'Main road', distance: '150 m',
    phone: '9876504001', whatsapp: '9876504001',
    status: 'open', rating: 4.5, ratingCount: 110,
    openHours: '8:00 AM – 10:30 PM',
    description: 'Trusted neighbourhood medical store.',
    emoji: '💊'
  },
  {
    id: 5, category: 'medical', name: 'Lifecare Medical Store',
    address: 'Near clinics', distance: '200 m',
    phone: '9876504002', whatsapp: '9876504002',
    status: 'open', rating: 4.4, ratingCount: 85,
    openHours: '8:00 AM – 10:00 PM',
    description: 'OTC + prescription medicines.',
    emoji: '🩺'
  },
  {
    id: 6, category: 'medical', name: 'Apollo Pharmacy',
    address: 'Main road, ground floor', distance: '180 m',
    phone: '9876504003', whatsapp: '9876504003',
    status: 'open', rating: 4.7, ratingCount: 320,
    openHours: '8:00 AM – 11:00 PM',
    description: 'Apollo Pharmacy – prescription + OTC + home delivery.',
    emoji: '💊'
  },
  {
    id: 7, category: 'medical', name: 'Karthik Medical Store',
    address: 'Beside temple lane', distance: '220 m',
    phone: '9876504004', whatsapp: '9876504004',
    status: 'open', rating: 4.3, ratingCount: 70,
    openHours: '8:30 AM – 10:00 PM',
    description: 'Local medical store with quick service.',
    emoji: '🏥'
  },

  // Coffee / Tea
  {
    id: 8, category: 'tea', name: 'Malgudi',
    address: 'Near apartment entrance', distance: '70 m',
    phone: '9876505001', whatsapp: '9876505001',
    status: 'open', rating: 4.6, ratingCount: 160,
    openHours: '6:30 AM – 10:00 PM',
    description: 'Filter coffee, tea, snacks. Neighbourhood favourite.',
    emoji: '☕'
  },

  // Sweets
  {
    id: 9, category: 'sweets', name: 'Bikaner Sweets',
    address: 'Main road', distance: '160 m',
    phone: '9876505101', whatsapp: '9876505101',
    status: 'open', rating: 4.5, ratingCount: 210,
    openHours: '9:00 AM – 10:00 PM',
    description: 'Traditional sweets, namkeen & festive packs.',
    emoji: '🍬'
  },

  // Bakery
  {
    id: 10, category: 'bakery', name: 'Delicious Bakery',
    address: 'Near school side', distance: '190 m',
    phone: '9876505201', whatsapp: '9876505201',
    status: 'open', rating: 4.4, ratingCount: 95,
    openHours: '7:00 AM – 9:30 PM',
    description: 'Fresh bread, cakes, puffs & evening snacks.',
    emoji: '🥐'
  },

  // Clinics
  {
    id: 11, category: 'clinic', name: 'Neo Smiles Dental Clinic',
    address: 'Clinic complex', distance: '240 m',
    phone: '9876506001', whatsapp: '9876506001',
    status: 'open', rating: 4.7, ratingCount: 130,
    openHours: '10:00 AM – 8:00 PM',
    description: 'Dental care for the whole family.',
    emoji: '🦷'
  },
  {
    id: 12, category: 'clinic', name: 'Bhimambika Clinic',
    address: 'Near medical shops', distance: '210 m',
    phone: '9876506002', whatsapp: '9876506002',
    status: 'open', rating: 4.5, ratingCount: 90,
    openHours: '9:00 AM – 1:00 PM, 5:00 PM – 9:00 PM',
    description: 'General clinic serving the neighbourhood.',
    emoji: '🏥'
  },
  {
    id: 13, category: 'clinic', name: 'Dr. Sharma Clinic',
    address: 'Clinic row', distance: '230 m',
    phone: '9876506003', whatsapp: '9876506003',
    status: 'open', rating: 4.6, ratingCount: 115,
    openHours: '9:30 AM – 1:00 PM, 5:30 PM – 9:00 PM',
    description: 'General physician. Walk-in & appointments.',
    emoji: '👨‍⚕️'
  },
  {
    id: 14, category: 'clinic', name: 'Dr. Tiwari Clinic',
    address: 'Clinic row', distance: '235 m',
    phone: '9876506004', whatsapp: '9876506004',
    status: 'open', rating: 4.5, ratingCount: 80,
    openHours: '10:00 AM – 1:30 PM, 5:00 PM – 8:30 PM',
    description: 'Trusted local clinic.',
    emoji: '🩺'
  },

  // Beauty
  {
    id: 15, category: 'beauty', name: 'Sharada Beauty Parlour',
    address: 'Lane 2', distance: '300 m',
    phone: '9876507001', whatsapp: '9876507001',
    status: 'open', rating: 4.6, ratingCount: 100,
    openHours: '10:00 AM – 8:00 PM',
    description: 'Facials, threading, waxing, bridal packages.',
    emoji: '💅'
  },

  // Haircut
  {
    id: 16, category: 'haircut', name: 'Bushra',
    address: 'Main road', distance: '130 m',
    phone: '9876508001', whatsapp: '9876508001',
    status: 'open', rating: 4.4, ratingCount: 120,
    openHours: '9:00 AM – 9:00 PM',
    description: 'Men & kids haircut. Quick service.',
    emoji: '💇'
  },

  // Optical
  {
    id: 17, category: 'optical', name: 'Lenskart',
    address: 'Main road', distance: '170 m',
    phone: '9876508101', whatsapp: '9876508101',
    status: 'open', rating: 4.5, ratingCount: 200,
    openHours: '10:00 AM – 9:00 PM',
    description: 'Eyewear, contact lenses, eye testing.',
    emoji: '🥽'
  },

  // Tailor
  {
    id: 18, category: 'tailor', name: 'Hegde Tailor',
    address: 'Near temple lane', distance: '250 m',
    phone: '9876508201', whatsapp: '9876508201',
    status: 'open', rating: 4.5, ratingCount: 75,
    openHours: '9:30 AM – 8:30 PM',
    description: 'Alterations, stitching, school uniforms & formal wear.',
    emoji: '🧵'
  },

  // Temple
  {
    id: 19, category: 'temple', name: 'Venkateshwara Temple',
    address: 'Temple road', distance: '200 m',
    phone: '', whatsapp: '',
    status: 'open', rating: 4.9, ratingCount: 500,
    openHours: '6:00 AM – 12:00 PM, 4:00 PM – 8:30 PM',
    description: 'Sri Venkateshwara Temple. Darshan timings as per schedule.',
    emoji: '🛕'
  },

  // Resort
  {
    id: 20, category: 'resort', name: 'Holiday Village',
    address: 'End of the street, 1.8 km', distance: '1.8 km',
    phone: '9876510001', whatsapp: '9876510001',
    status: 'open', rating: 4.8, ratingCount: 412,
    openHours: '24 hours (reception)',
    description: 'Family resort with pool, kids play area, restaurant & stay options.',
    emoji: '🏖️',
    features: ['Swimming Pool', 'Kids Zone', 'Restaurant', 'Day Outing', 'Rooms']
  },

  // Brewery
  {
    id: 21, category: 'brewery', name: 'BLR',
    address: 'Near resort, 1.6 km', distance: '1.6 km',
    phone: '9876511001', whatsapp: '9876511001',
    status: 'open', rating: 4.6, ratingCount: 278,
    openHours: '12:00 PM – 11:30 PM',
    description: 'Craft beer, live sports, good food. Family-friendly till 9 PM.',
    emoji: '🍺',
    features: ['Craft Beer', 'Live Sports', 'Food Menu', 'Happy Hours', 'Outdoor Seating']
  },
];

/** Common medicines residents usually order – used for quick-order dropdown on medical shops */
const COMMON_MEDICINES = [
  { id: 'm01', category: 'Fever & Pain', name: 'Crocin Advance', weight: '15 tabs', mrp: 30, price: 28 },
  { id: 'm02', category: 'Fever & Pain', name: 'Dolo 650', weight: '15 tabs', mrp: 35, price: 32 },
  { id: 'm03', category: 'Fever & Pain', name: 'Paracetamol 500', weight: '10 tabs', mrp: 15, price: 12 },
  { id: 'm04', category: 'Fever & Pain', name: 'Combiflam', weight: '20 tabs', mrp: 45, price: 42 },
  { id: 'm05', category: 'Fever & Pain', name: 'Saridon', weight: '10 tabs', mrp: 40, price: 36 },
  { id: 'm06', category: 'Cold & Cough', name: 'Vicks VapoRub', weight: '25 g', mrp: 95, price: 88 },
  { id: 'm07', category: 'Cold & Cough', name: 'Vicks Action 500', weight: '10 tabs', mrp: 35, price: 32 },
  { id: 'm08', category: 'Cold & Cough', name: 'Benadryl Cough Syrup', volume: '100 ml', mrp: 120, price: 110 },
  { id: 'm09', category: 'Cold & Cough', name: 'Ascoril LS', volume: '100 ml', mrp: 140, price: 128 },
  { id: 'm10', category: 'Cold & Cough', name: 'Cetrizine 10mg', weight: '10 tabs', mrp: 20, price: 16 },
  { id: 'm11', category: 'Stomach', name: 'Digene', weight: '15 tabs', mrp: 30, price: 26 },
  { id: 'm12', category: 'Stomach', name: 'Pudin Hara', volume: '30 ml', mrp: 45, price: 40 },
  { id: 'm13', category: 'Stomach', name: 'ORS (Electral)', weight: '1 sachet', mrp: 20, price: 18 },
  { id: 'm14', category: 'Stomach', name: 'Eldoper', weight: '10 tabs', mrp: 25, price: 22 },
  { id: 'm15', category: 'Stomach', name: 'Gelusil', weight: '10 tabs', mrp: 22, price: 18 },
  { id: 'm16', category: 'First Aid', name: 'Savlon Antiseptic', volume: '100 ml', mrp: 85, price: 78 },
  { id: 'm17', category: 'First Aid', name: 'Dettol Liquid', volume: '100 ml', mrp: 70, price: 65 },
  { id: 'm18', category: 'First Aid', name: 'Band-Aid (10 pcs)', weight: '10 strips', mrp: 35, price: 30 },
  { id: 'm19', category: 'First Aid', name: 'Betadine Ointment', weight: '20 g', mrp: 60, price: 55 },
  { id: 'm20', category: 'Vitamins', name: 'Limcee Vitamin C', weight: '15 tabs', mrp: 30, price: 26 },
  { id: 'm21', category: 'Vitamins', name: 'Becosules', weight: '20 tabs', mrp: 45, price: 40 },
  { id: 'm22', category: 'Vitamins', name: 'Zincovit', weight: '15 tabs', mrp: 55, price: 48 },
  { id: 'm23', category: 'Allergy', name: 'Allegra 120', weight: '10 tabs', mrp: 120, price: 110 },
  { id: 'm24', category: 'Allergy', name: 'Avil 25', weight: '10 tabs', mrp: 15, price: 12 },
  { id: 'm25', category: 'Skin', name: 'Soframycin Cream', weight: '20 g', mrp: 45, price: 40 },
  { id: 'm26', category: 'Skin', name: 'Candid Cream', weight: '15 g', mrp: 80, price: 72 },
  { id: 'm27', category: 'Baby', name: 'Johnson Baby Oil', volume: '100 ml', mrp: 120, price: 110 },
  { id: 'm28', category: 'Baby', name: 'Calpol 250 Syrup', volume: '60 ml', mrp: 45, price: 40 },
  { id: 'm29', category: 'Other', name: 'Volini Gel', weight: '30 g', mrp: 120, price: 108 },
  { id: 'm30', category: 'Other', name: 'Iodex', weight: '40 g', mrp: 90, price: 82 },
];

const PRODUCTS = {
  1: [
    { id: 101, category: 'Staples', name: 'Sona Masoori Rice', weight: '5 kg', mrp: 320, price: 299, stock: 40 },
    { id: 102, category: 'Staples', name: 'Aashirvaad Atta', weight: '5 kg', mrp: 280, price: 265, stock: 55 },
    { id: 103, category: 'Staples', name: 'Toor Dal', weight: '1 kg', mrp: 160, price: 148, stock: 30 },
    { id: 104, category: 'Dairy', name: 'Amul Toned Milk', volume: '500 ml', mrp: 30, price: 28, stock: 80 },
    { id: 105, category: 'Dairy', name: 'Amul Butter', weight: '100 g', mrp: 58, price: 55, stock: 45 },
    { id: 106, category: 'Household', name: 'Vim Dishwash Bar', weight: '150 g', mrp: 25, price: 22, stock: 60 },
    { id: 107, category: 'Personal Care', name: 'Lux Soap', weight: '100 g', mrp: 45, price: 40, stock: 70 },
    { id: 108, category: 'Snacks', name: 'Parle-G Biscuits', weight: '800 g', mrp: 70, price: 65, stock: 50 },
  ],
  2: [
    { id: 201, category: 'Staples', name: 'India Gate Basmati', weight: '1 kg', mrp: 180, price: 165, stock: 20 },
    { id: 202, category: 'Dairy', name: 'Nandini Milk', volume: '1 L', mrp: 56, price: 54, stock: 40 },
    { id: 203, category: 'Snacks', name: 'Lays Classic', weight: '52 g', mrp: 20, price: 20, stock: 100 },
    { id: 204, category: 'Staples', name: 'Coconut Oil', volume: '500 ml', mrp: 180, price: 165, stock: 25 },
  ],
  3: [
    { id: 301, category: 'Leafy', name: 'Palak (Spinach)', weight: '1 bunch', mrp: 25, price: 20, stock: 40 },
    { id: 302, category: 'Leafy', name: 'Coriander', weight: '1 bunch', mrp: 15, price: 12, stock: 50 },
    { id: 303, category: 'Vegetables', name: 'Tomato', weight: '1 kg', mrp: 40, price: 32, stock: 60 },
    { id: 304, category: 'Vegetables', name: 'Onion', weight: '1 kg', mrp: 35, price: 28, stock: 80 },
    { id: 305, category: 'Vegetables', name: 'Potato', weight: '1 kg', mrp: 30, price: 25, stock: 70 },
    { id: 306, category: 'Vegetables', name: 'Carrot', weight: '500 g', mrp: 30, price: 25, stock: 35 },
    { id: 307, category: 'Vegetables', name: 'Beans', weight: '500 g', mrp: 45, price: 38, stock: 25 },
  ],
  // Medical shops share the common medicines list (shop-specific ids)
  4: COMMON_MEDICINES.map((m, i) => ({ ...m, id: 400 + i + 1, stock: 30 + (i % 20) })),
  5: COMMON_MEDICINES.map((m, i) => ({ ...m, id: 500 + i + 1, stock: 25 + (i % 15) })),
  6: COMMON_MEDICINES.map((m, i) => ({ ...m, id: 600 + i + 1, stock: 40 + (i % 25) })),
  7: COMMON_MEDICINES.map((m, i) => ({ ...m, id: 700 + i + 1, stock: 20 + (i % 12) })),
  8: [
    { id: 801, category: 'Hot', name: 'Filter Coffee', weight: '', mrp: 25, price: 20, stock: 999 },
    { id: 802, category: 'Hot', name: 'Cutting Chai', weight: '', mrp: 15, price: 12, stock: 999 },
    { id: 803, category: 'Snacks', name: 'Bun Maska', weight: '1 pc', mrp: 40, price: 35, stock: 20 },
    { id: 804, category: 'Snacks', name: 'Samosa', weight: '2 pcs', mrp: 30, price: 25, stock: 30 },
  ],
  9: [
    { id: 901, category: 'Sweets', name: 'Gulab Jamun (6 pcs)', weight: '', mrp: 120, price: 110, stock: 25 },
    { id: 902, category: 'Sweets', name: 'Rasgulla (6 pcs)', weight: '', mrp: 100, price: 90, stock: 20 },
    { id: 903, category: 'Namkeen', name: 'Mixture', weight: '250 g', mrp: 80, price: 70, stock: 30 },
    { id: 904, category: 'Sweets', name: 'Kaju Katli (250 g)', weight: '250 g', mrp: 350, price: 320, stock: 15 },
  ],
  10: [
    { id: 1001, category: 'Bread', name: 'White Bread', weight: '400 g', mrp: 40, price: 35, stock: 40 },
    { id: 1002, category: 'Bread', name: 'Brown Bread', weight: '400 g', mrp: 45, price: 40, stock: 25 },
    { id: 1003, category: 'Snacks', name: 'Veg Puff', weight: '1 pc', mrp: 25, price: 20, stock: 50 },
    { id: 1004, category: 'Cakes', name: 'Chocolate Pastry', weight: '1 pc', mrp: 60, price: 55, stock: 20 },
  ],
};

const SERVICES = {
  11: [
    { id: 1101, name: 'Dental Check-up', duration: 20, price: 350, description: 'Full oral exam' },
    { id: 1102, name: 'Scaling & Cleaning', duration: 45, price: 1200, description: 'Professional cleaning' },
    { id: 1103, name: 'Tooth Filling', duration: 30, price: 1500, description: 'Starting price' },
  ],
  12: [
    { id: 1201, name: 'General Consultation', duration: 15, price: 400, description: 'GP visit' },
    { id: 1202, name: 'Follow-up Visit', duration: 10, price: 250, description: 'Within 7 days' },
  ],
  13: [
    { id: 1301, name: 'General Consultation', duration: 15, price: 450, description: 'GP visit' },
    { id: 1302, name: 'Paediatric Consultation', duration: 20, price: 500, description: 'For children' },
  ],
  14: [
    { id: 1401, name: 'General Consultation', duration: 15, price: 400, description: 'GP visit' },
  ],
  15: [
    { id: 1501, name: 'Threading (Eyebrows)', duration: 15, price: 40, description: '' },
    { id: 1502, name: 'Facial – Basic', duration: 45, price: 499, description: 'Cleanup + massage' },
    { id: 1503, name: 'Full Arms Waxing', duration: 30, price: 350, description: '' },
    { id: 1504, name: 'Bridal Package', duration: 180, price: 4999, description: 'Full day package' },
  ],
  16: [
    { id: 1601, name: 'Men Haircut', duration: 25, price: 150, description: 'Includes wash' },
    { id: 1602, name: 'Kids Haircut', duration: 20, price: 120, description: 'Under 12 years' },
    { id: 1603, name: 'Beard Trim', duration: 15, price: 80, description: '' },
  ],
  17: [
    { id: 1701, name: 'Eye Test', duration: 20, price: 0, description: 'Free eye testing' },
    { id: 1702, name: 'Frame Consultation', duration: 15, price: 0, description: 'Help choosing frames' },
    { id: 1703, name: 'Contact Lens Fitting', duration: 20, price: 200, description: 'Fitting + guidance' },
  ],
  18: [
    { id: 1801, name: 'Alteration (Simple)', duration: 0, price: 100, description: 'Hem / take-in' },
    { id: 1802, name: 'Shirt Stitching', duration: 0, price: 450, description: 'Starting price' },
    { id: 1803, name: 'School Uniform', duration: 0, price: 600, description: 'Per set' },
    { id: 1804, name: 'Formal Trouser', duration: 0, price: 550, description: 'Starting price' },
  ],
};

const VENUE_DETAILS = {
  19: {
    packages: [
      { id: 't1', name: 'Darshan Info', price: 0, desc: 'Check current darshan timings' },
      { id: 't2', name: 'Special Pooja Enquiry', price: 0, desc: 'Contact temple office' },
    ],
    highlights: ['Morning & evening darshan', 'Prasadam available', 'Festival celebrations', 'Quiet neighbourhood temple']
  },
  20: {
    packages: [
      { id: 'r1', name: 'Day Outing (Adult)', price: 899, desc: 'Pool + lunch + kids zone' },
      { id: 'r2', name: 'Day Outing (Child)', price: 599, desc: 'Under 12 years' },
      { id: 'r3', name: 'Overnight Stay (Standard)', price: 3499, desc: 'Room + breakfast for 2' },
      { id: 'r4', name: 'Weekend Family Package', price: 5999, desc: '2 nights + meals' },
    ],
    highlights: ['Large swimming pool', 'Kids play area & trampoline', 'Multi-cuisine restaurant', 'Indoor games', 'Ample parking']
  },
  21: {
    packages: [
      { id: 'b1', name: 'Happy Hour Pitcher', price: 699, desc: '4–7 PM, selected beers' },
      { id: 'b2', name: 'Craft Beer Flight', price: 449, desc: '4 × 150 ml tasting' },
      { id: 'b3', name: 'Starters Platter', price: 599, desc: 'Shares for 2–3' },
      { id: 'b4', name: 'Table Reservation', price: 0, desc: 'Free – just book your slot' },
    ],
    highlights: ['Craft beers', 'Live football & cricket', 'Outdoor seating', 'Family seating till 9 PM']
  }
};

function getShopsByCategory(catId) {
  return SHOPS.filter(s => s.category === catId).map(s => typeof Vendor !== 'undefined' ? Vendor.shop(s) : s);
}

function getShop(id) {
  const shop = SHOPS.find(s => s.id === Number(id));
  return shop && typeof Vendor !== 'undefined' ? Vendor.shop(shop) : shop;
}

function getProducts(shopId) {
  return typeof Vendor !== 'undefined' ? Vendor.products(Number(shopId)) : (PRODUCTS[shopId] || []);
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

  const shops = SHOPS.map(s => getShop(s.id)).filter(s =>
    s.name.toLowerCase().includes(q) ||
    (s.description || '').toLowerCase().includes(q) ||
    s.category.includes(q)
  );

  const products = [];
  Object.keys(PRODUCTS).forEach(shopId => {
    const items = getProducts(Number(shopId));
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
