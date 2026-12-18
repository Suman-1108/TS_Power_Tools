import dotenv from 'dotenv';
import { connectDatabase, disconnectDatabase } from '../src/config/database';
import {
  Brand,
  Category,
  GalleryCategory,
  Service,
  Setting,
} from '../src/models';
import { toSlug } from '../src/utils/sanitize';

dotenv.config();

const INITIAL_BRANDS = [
  {
    name: 'Kisan Kraft',
    description:
      'Agricultural and farm machinery built for Indian field conditions.',
  },
  {
    name: 'Husqvarna',
    description:
      'Swedish forestry, park, and garden power equipment engineered for durability.',
  },
  {
    name: 'NIKKO',
    description: 'Reliable agricultural sprayers, cutters, and utility tools.',
  },
  {
    name: 'STIHL',
    description:
      'Precision German-engineered chain saws, brush cutters, and outdoor power tools.',
  },
  {
    name: 'EMAS',
    description: 'Heavy-duty agricultural equipment and compatible spare parts.',
  },
  {
    name: 'G45',
    description: 'High-performance brush cutters and multi-purpose engines.',
  },
];

const INITIAL_CATEGORIES = [
  { name: 'Chain Saw', image: '/images/categories/chain-saw.gif' },
  { name: 'Brush Cutter', image: '/images/categories/brush-cutter.gif' },
  { name: 'Earth Auger', image: '/images/categories/earth-auger.gif' },
  { name: 'Mini Tiller', image: '/images/categories/mini-tiller.gif' },
  { name: 'Hedge Trimmer', image: '/images/categories/hedge-trimmer.gif' },
  { name: 'Petrol Blower', image: '/images/categories/petrol-blower.gif' },
  { name: 'Sprayer', image: '/images/categories/sprayer.gif' },
  { name: 'Nylon Trimmer Line', image: '/images/categories/nylon-trimmer-line.gif' },
  { name: 'Spare Parts', image: '/images/categories/spare-parts.gif' },
  { name: 'Accessories', image: '/images/categories/accessories.gif' },
];

const INITIAL_SERVICES = [
  {
    title: 'Equipment Sales',
    shortDescription:
      'Authorized sales of agricultural, forestry, and gardening power tools.',
    description:
      'Expert guidance to help farmers, estates, and homeowners select the ideal Chain Saw, Brush Cutter, Mini Tiller, Earth Auger, or Sprayer with manufacturer warranty.',
    highlights: [
      'Genuine OEM machinery',
      'Live product demonstration',
      'Usage & safety orientation',
    ],
  },
  {
    title: 'Spare Parts',
    shortDescription:
      'Complete stock of genuine OEM and compatible replacement parts.',
    description:
      'Ready inventory of saw chains, guide bars, carburettors, recoil starters, air filters, spark plugs, gear heads, and nylon trimmer lines.',
    highlights: [
      'Original OEM components',
      'Fast counter availability',
      'Model-matched guidance',
    ],
  },
  {
    title: 'Grass Cutting Services',
    shortDescription:
      'Professional estate, farm, and residential grass & brush clearing.',
    description:
      'Trained field operators equipped with heavy-duty brush cutters for rubber estates, coconut groves, plots, and commercial grounds across Kanyakumari.',
    highlights: [
      'Trained field crew',
      'Commercial & farm clearing',
      'Flexible scheduling',
    ],
  },
  {
    title: 'Equipment Maintenance',
    shortDescription:
      'Preventive servicing to maximize engine life and fuel efficiency.',
    description:
      'Routine tune-ups including air filter cleaning, spark plug inspection, blade sharpening, gear head greasing, and 2-stroke / 4-stroke engine calibration.',
    highlights: [
      'Seasonal inspection',
      'Blade & chain sharpening',
      'Lubrication & tuning',
    ],
  },
  {
    title: 'Repair Services',
    shortDescription:
      'Certified workshop diagnostics and full mechanical repairs.',
    description:
      'Complete engine overhaul, ignition troubleshooting, carburettor rebuilds, and clutch/shaft repairs for all major agricultural power tool brands.',
    highlights: [
      'Experienced technicians',
      'Quick turnaround',
      'Tested under load',
    ],
  },
];

const INITIAL_GALLERY_CATEGORIES = [
  'Product Photographs',
  'Equipment Photographs',
  'Business Photographs',
];

async function seedInitialCatalog() {
  await connectDatabase();

  // Seed Brands
  for (const item of INITIAL_BRANDS) {
    const slug = toSlug(item.name);
    await Brand.updateOne(
      { slug },
      {
        $setOnInsert: {
          name: item.name,
          slug,
          description: item.description,
          status: 'active',
        },
      },
      { upsert: true }
    );
  }
  console.info(`[Seed] Ensured ${INITIAL_BRANDS.length} brands exist.`);

  // Seed Product Categories
  for (let i = 0; i < INITIAL_CATEGORIES.length; i += 1) {
    const item = INITIAL_CATEGORIES[i];
    const slug = toSlug(item.name);
    await Category.updateOne(
      { slug },
      {
        $setOnInsert: {
          name: item.name,
          slug,
          image: item.image,
          status: 'active',
          displayOrder: i + 1,
        },
      },
      { upsert: true }
    );
    await Category.updateOne(
      {
        slug,
        $or: [
          { image: null },
          { image: '/images/brush-cutter-showcase.png' },
          { image: '/images/earth-auger-showcase.png' },
        ],
      },
      { $set: { image: item.image } }
    );
  }
  console.info(`[Seed] Ensured ${INITIAL_CATEGORIES.length} categories exist.`);

  // Seed Services
  for (let i = 0; i < INITIAL_SERVICES.length; i += 1) {
    const svc = INITIAL_SERVICES[i];
    const slug = toSlug(svc.title);
    await Service.updateOne(
      { slug },
      {
        $setOnInsert: {
          title: svc.title,
          slug,
          shortDescription: svc.shortDescription,
          description: svc.description,
          highlights: svc.highlights,
          status: 'active',
          displayOrder: i + 1,
        },
      },
      { upsert: true }
    );
  }
  console.info(`[Seed] Ensured ${INITIAL_SERVICES.length} services exist.`);

  // Seed Gallery Categories
  for (const name of INITIAL_GALLERY_CATEGORIES) {
    const slug = toSlug(name);
    await GalleryCategory.updateOne(
      { slug },
      { $setOnInsert: { name, slug, isActive: true } },
      { upsert: true }
    );
  }
  console.info(
    `[Seed] Ensured ${INITIAL_GALLERY_CATEGORIES.length} gallery categories exist.`
  );

  // Ensure Default Settings Document
  const existingSettings = await Setting.findOne();
  if (!existingSettings) {
    await Setting.create({});
    console.info('[Seed] Created default Website Settings document.');
  }
}

seedInitialCatalog()
  .then(async () => {
    await disconnectDatabase();
    process.exit(0);
  })
  .catch(async (err) => {
    console.error('[Seed] Error:', err);
    await disconnectDatabase();
    process.exit(1);
  });
