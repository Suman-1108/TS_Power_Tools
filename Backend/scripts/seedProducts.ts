import dotenv from 'dotenv';
import { connectDatabase, disconnectDatabase } from '../src/config/database';
import { Brand, Category, Product } from '../src/models';

dotenv.config();

async function seedSampleProducts() {
  await connectDatabase();

  const categories = await Category.find();
  const brands = await Brand.find();

  const catMap = new Map(categories.map((c) => [c.slug, c]));
  const brandMap = new Map(brands.map((b) => [b.slug, b]));

  const requiredCats = [
    'chain-saw',
    'brush-cutter',
    'earth-auger',
    'mini-tiller',
    'hedge-trimmer',
    'petrol-blower',
    'sprayer',
    'nylon-trimmer-line',
    'spare-parts',
    'accessories',
  ];

  const requiredBrands = [
    'kisan-kraft',
    'husqvarna',
    'nikko',
    'stihl',
    'emas',
    'g45',
  ];

  for (const slug of requiredCats) {
    if (!catMap.has(slug)) {
      throw new Error(`Missing category "${slug}". Run "npm run seed:brands" first.`);
    }
  }
  for (const slug of requiredBrands) {
    if (!brandMap.has(slug)) {
      throw new Error(`Missing brand "${slug}". Run "npm run seed:brands" first.`);
    }
  }

  const starterProducts = [
    {
      name: 'STIHL Professional Chain Saw MS 250',
      slug: 'stihl-chain-saw-ms-250',
      description:
        'Compact, high power-to-weight petrol chain saw built for firewood cutting, storm clearing, and rubber estate timber maintenance.',
      shortDescription: '45.4cc precision petrol chain saw for estates and farms.',
      category: catMap.get('chain-saw')!._id,
      brand: brandMap.get('stihl')!._id,
      modelNumber: 'MS 250',
      specifications: [
        { key: 'Displacement', value: '45.4 cc' },
        { key: 'Power Output', value: '2.3 kW / 3.1 HP' },
        { key: 'Guide Bar Length', value: '18 inch (45 cm)' },
      ],
      images: [
        {
          url: '/images/categories/chain-saw.gif',
          altText: 'STIHL Professional Chain Saw MS 250',
          isPrimary: true,
        },
      ],
      featuredImage: '/images/categories/chain-saw.gif',
      isFeatured: true,
      isAvailable: true,
      availabilityStatus: 'In Stock',
      status: 'active',
    },
    {
      name: 'Side-Pack Petrol Brush Cutter 52cc',
      slug: 'side-pack-petrol-brush-cutter-52cc',
      description:
        'Heavy-duty 52cc 2-stroke side-pack petrol brush cutter ideal for rubber plantations, tall grass clearing, and orchard weed management.',
      shortDescription: '52cc heavy-duty petrol brush cutter with nylon spool & blade.',
      category: catMap.get('brush-cutter')!._id,
      brand: brandMap.get('g45')!._id,
      modelNumber: 'G45-BC-520',
      specifications: [
        { key: 'Engine Displacement', value: '52 cc, 2-Stroke' },
        { key: 'Cutting Width', value: '255 mm (Metal Blade) / 420 mm (Nylon)' },
        { key: 'Fuel Tank Capacity', value: '1.2 Litres' },
      ],
      images: [
        {
          url: '/images/brush-cutter-showcase.png',
          altText: 'Side-Pack Petrol Brush Cutter 52cc',
          isPrimary: true,
        },
      ],
      featuredImage: '/images/brush-cutter-showcase.png',
      isFeatured: true,
      isAvailable: true,
      availabilityStatus: 'In Stock',
      status: 'active',
    },
    {
      name: 'NIKKO Earth Auger 63cc',
      slug: 'nikko-earth-auger-njea44f-63p',
      description:
        'High-torque 63cc petrol earth auger engineered for rapid pit digging in coconut, banana, rubber, and fencing installations.',
      shortDescription: '63cc earth auger with heavy-duty spiral drill bit.',
      category: catMap.get('earth-auger')!._id,
      brand: brandMap.get('nikko')!._id,
      modelNumber: 'NJEA44F-63P',
      specifications: [
        { key: 'Engine Model', value: 'NJEA44F-63P (63 cc)' },
        { key: 'Bit Compatibility', value: '4" / 6" / 8" / 10" Auger Bits' },
        { key: 'Frame', value: 'Full-Wrap Dual-Operator Steel Frame' },
      ],
      images: [
        {
          url: '/images/earth-auger-showcase.png',
          altText: 'NIKKO Earth Auger NJEA44F-63P',
          isPrimary: true,
        },
      ],
      featuredImage: '/images/earth-auger-showcase.png',
      isFeatured: true,
      isAvailable: true,
      availabilityStatus: 'In Stock',
      status: 'active',
    },
    {
      name: 'Kisan Kraft Petrol Mini Tiller',
      slug: 'kisan-kraft-petrol-mini-tiller',
      description:
        'Compact inter-cultivation rotary mini tiller built for vegetable beds, banana rows, and orchard soil aeration.',
      shortDescription: 'Lightweight rotary tiller for inter-row soil cultivation.',
      category: catMap.get('mini-tiller')!._id,
      brand: brandMap.get('kisan-kraft')!._id,
      modelNumber: 'KK-IC-205P',
      specifications: [
        { key: 'Engine Type', value: '4-Stroke Air-Cooled Petrol' },
        { key: 'Tilling Width', value: '450 mm – 600 mm' },
        { key: 'Tilling Depth', value: '150 mm' },
      ],
      images: [
        {
          url: '/images/categories/mini-tiller.gif',
          altText: 'Kisan Kraft Petrol Mini Tiller',
          isPrimary: true,
        },
      ],
      featuredImage: '/images/categories/mini-tiller.gif',
      isFeatured: true,
      isAvailable: true,
      availabilityStatus: 'In Stock',
      status: 'active',
    },
    {
      name: 'Husqvarna Petrol Hedge Trimmer',
      slug: 'husqvarna-petrol-hedge-trimmer',
      description:
        'Dual-action reciprocating blade hedge trimmer engineered for clean garden border shaping and commercial landscaping.',
      shortDescription: 'Balanced dual-blade hedge trimmer with low vibration.',
      category: catMap.get('hedge-trimmer')!._id,
      brand: brandMap.get('husqvarna')!._id,
      modelNumber: '122HD60',
      specifications: [
        { key: 'Cylinder Displacement', value: '21.7 cc' },
        { key: 'Knife Length', value: '60 cm (24 inch)' },
        { key: 'Cutting Speed', value: '4050 cuts/min' },
      ],
      images: [
        {
          url: '/images/categories/hedge-trimmer.gif',
          altText: 'Husqvarna Petrol Hedge Trimmer',
          isPrimary: true,
        },
      ],
      featuredImage: '/images/categories/hedge-trimmer.gif',
      isFeatured: false,
      isAvailable: true,
      availabilityStatus: 'In Stock',
      status: 'active',
    },
    {
      name: 'Handheld Petrol Leaf & Debris Blower',
      slug: 'handheld-petrol-leaf-debris-blower',
      description:
        'High-velocity petrol blower for rapid clearing of dried leaves, rubber estate litter, and courtyard debris.',
      shortDescription: 'High-airflow petrol blower for estates and campuses.',
      category: catMap.get('petrol-blower')!._id,
      brand: brandMap.get('stihl')!._id,
      modelNumber: 'BG 50',
      specifications: [
        { key: 'Displacement', value: '27.2 cc' },
        { key: 'Max Air Velocity', value: '71 m/s' },
        { key: 'Weight', value: '3.6 kg' },
      ],
      images: [
        {
          url: '/images/categories/petrol-blower.gif',
          altText: 'Handheld Petrol Leaf & Debris Blower',
          isPrimary: true,
        },
      ],
      featuredImage: '/images/categories/petrol-blower.gif',
      isFeatured: false,
      isAvailable: true,
      availabilityStatus: 'In Stock',
      status: 'active',
    },
    {
      name: 'Kisan Kraft 2-Stroke Power Sprayer 20L',
      slug: 'kisan-kraft-power-sprayer-20l',
      description:
        'High-pressure knapsack agricultural sprayer for crop protection, foliar nutrients, and orchard misting.',
      shortDescription: '20L knapsack petrol power sprayer with brass lance.',
      category: catMap.get('sprayer')!._id,
      brand: brandMap.get('kisan-kraft')!._id,
      modelNumber: 'KK-PS-768',
      specifications: [
        { key: 'Tank Capacity', value: '20 Litres' },
        { key: 'Engine', value: '25.6 cc 2-Stroke' },
        { key: 'Working Pressure', value: '15 – 25 bar' },
      ],
      images: [
        {
          url: '/images/categories/sprayer.gif',
          altText: 'Kisan Kraft 2-Stroke Power Sprayer 20L',
          isPrimary: true,
        },
      ],
      featuredImage: '/images/categories/sprayer.gif',
      isFeatured: true,
      isAvailable: true,
      availabilityStatus: 'In Stock',
      status: 'active',
    },
    {
      name: 'Heavy-Duty Square Nylon Trimmer Line 3.0mm',
      slug: 'heavy-duty-nylon-trimmer-line-3mm',
      description:
        'Abrasion-resistant co-polymer nylon trimmer line spool suited for heavy weeds and brush cutter tap-and-go heads.',
      shortDescription: '3.0mm high-tensile square nylon grass trimmer spool.',
      category: catMap.get('nylon-trimmer-line')!._id,
      brand: brandMap.get('emas')!._id,
      modelNumber: 'EMAS-NTL-30',
      specifications: [
        { key: 'Diameter', value: '3.0 mm (Square Profile)' },
        { key: 'Compatibility', value: 'All Universal Brush Cutter Heads' },
      ],
      images: [
        {
          url: '/images/categories/nylon-trimmer-line.gif',
          altText: 'Heavy-Duty Nylon Trimmer Line 3.0mm',
          isPrimary: true,
        },
      ],
      featuredImage: '/images/categories/nylon-trimmer-line.gif',
      isFeatured: false,
      isAvailable: true,
      availabilityStatus: 'In Stock',
      status: 'active',
    },
    {
      name: 'OEM Carburettor & Spark Plug Spare Kit',
      slug: 'oem-carburettor-spark-plug-spare-kit',
      description:
        'Genuine replacement carburettor, fuel line assembly, air filter, and spark plug kit compatible with 2-stroke brush cutters and earth augers.',
      shortDescription: 'Genuine maintenance & overhaul spare parts kit.',
      category: catMap.get('spare-parts')!._id,
      brand: brandMap.get('emas')!._id,
      modelNumber: 'TS-SPK-52',
      specifications: [
        { key: 'Compatibility', value: '35cc / 43cc / 52cc / 63cc Engines' },
        { key: 'Kit Contents', value: 'Carburettor, Spark Plug, Fuel Filter & Line' },
      ],
      images: [
        {
          url: '/images/categories/spare-parts.gif',
          altText: 'OEM Spare Parts Kit',
          isPrimary: true,
        },
      ],
      featuredImage: '/images/categories/spare-parts.gif',
      isFeatured: true,
      isAvailable: true,
      availabilityStatus: 'In Stock',
      status: 'active',
    },
    {
      name: 'Forestry Safety Helmet & Mesh Visor Kit',
      slug: 'forestry-safety-helmet-mesh-visor-kit',
      description:
        'Full operator protection kit including impact helmet, steel mesh face shield, ear muffs, and double-shoulder brush cutter harness.',
      shortDescription: 'Complete operator PPE & ergonomic harness kit.',
      category: catMap.get('accessories')!._id,
      brand: brandMap.get('husqvarna')!._id,
      modelNumber: 'TS-PPE-PRO',
      specifications: [
        { key: 'Protection', value: 'Full Face Mesh Visor + Ear Defenders' },
        { key: 'Includes', value: 'Safety Helmet & Heavy-Duty Harness' },
      ],
      images: [
        {
          url: '/images/categories/accessories.gif',
          altText: 'Forestry Safety Helmet & Mesh Visor Kit',
          isPrimary: true,
        },
      ],
      featuredImage: '/images/categories/accessories.gif',
      isFeatured: false,
      isAvailable: true,
      availabilityStatus: 'In Stock',
      status: 'active',
    },
  ];

  for (const item of starterProducts) {
    await Product.updateOne(
      { slug: item.slug },
      { $setOnInsert: item },
      { upsert: true }
    );
  }

  console.info(`[SeedProducts] Ensured ${starterProducts.length} starter products across all categories.`);
}

seedSampleProducts()
  .then(async () => {
    await disconnectDatabase();
    process.exit(0);
  })
  .catch(async (err) => {
    console.error('[SeedProducts] Error:', err instanceof Error ? err.message : err);
    await disconnectDatabase();
    process.exit(1);
  });
