import 'dotenv/config'
import bcrypt from 'bcryptjs'
import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import { Pool } from 'pg'

const prisma = new PrismaClient({ adapter: new PrismaPg(new Pool({ connectionString: process.env.DATABASE_URL })) })

// ── Data ─────────────────────────────────────────────────────────────────────

const categories = [
  { id: 'cat-1', slug: 'vitamins-minerals',  name: 'Vitamins & Minerals',    icon: 'Pill'      },
  { id: 'cat-2', slug: 'protein-fitness',    name: 'Protein & Fitness',       icon: 'Dumbbell'  },
  { id: 'cat-3', slug: 'weight-management',  name: 'Weight Management',       icon: 'Scale'     },
  { id: 'cat-4', slug: 'gut-digestive',      name: 'Gut & Digestive Health',  icon: 'Heart'     },
  { id: 'cat-5', slug: 'energy-focus',       name: 'Energy & Focus',          icon: 'Zap'       },
  { id: 'cat-6', slug: 'sleep-recovery',     name: 'Sleep & Recovery',        icon: 'Moon'      },
  { id: 'cat-7', slug: 'immunity',           name: 'Immunity Support',        icon: 'Shield'    },
  { id: 'cat-8', slug: 'beauty-collagen',    name: 'Beauty & Collagen',       icon: 'Sparkles'  },
]

const brands = [
  { id: 'brand-1', slug: 'thorne-research',  name: 'Thorne Research',   logoUrl: 'https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=200&q=80', tagline: 'Clinician-trusted supplements with NSF certification.' },
  { id: 'brand-2', slug: 'garden-of-life',   name: 'Garden of Life',    logoUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200&q=80', tagline: 'USDA Organic certified, whole-food based nutrition.' },
  { id: 'brand-3', slug: 'momentous',        name: 'Momentous',         logoUrl: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?w=200&q=80', tagline: 'Elite-level performance nutrition trusted by pro athletes.' },
  { id: 'brand-4', slug: 'ritual',           name: 'Ritual',            logoUrl: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=200&q=80', tagline: 'Traceable, science-backed essential vitamins.' },
  { id: 'brand-5', slug: 'legion-athletics', name: 'Legion Athletics',  logoUrl: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=200&q=80', tagline: 'Clinically dosed sports nutrition with zero proprietary blends.' },
  { id: 'brand-6', slug: 'seed-health',      name: 'Seed Health',       logoUrl: 'https://images.unsplash.com/photo-1553361371-9b22f78e8b1d?w=200&q=80', tagline: 'Microbiome science pioneers with clinically-studied probiotics.' },
]

const products = [
  {
    id: 'prod-1', slug: 'momentous-whey-protein-chocolate',
    name: 'Whey Protein Isolate — Chocolate Fudge',
    description: 'Sourced from pasture-raised cows and cold-processed to preserve native protein fractions. Each scoop delivers 24g of fast-absorbing whey isolate with zero artificial sweeteners.',
    price: 9500, compareAt: 11500, stock: 148, rating: 4.9, reviewCount: 2847,
    images: ['https://images.unsplash.com/photo-1593095948071-474c5cc2989d?w=800&q=80', 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&q=80', 'https://images.unsplash.com/photo-1532384748853-8f54a8f476e2?w=800&q=80'],
    badge: 'best-seller', flavors: ['Chocolate Fudge', 'Vanilla Bean', 'Unflavored'],
    benefits: ['Supports muscle protein synthesis', 'Rapid absorption post-workout', 'NSF Certified for Sport®', 'Zero artificial sweeteners', '24g protein per serving'],
    servingSize: '35g', servings: 30, categoryId: 'cat-2', brandId: 'brand-3',
  },
  {
    id: 'prod-2', slug: 'thorne-omega-3-ultra-pure',
    name: 'Omega-3 Fish Oil — Ultra Pure',
    description: 'Sustainably sourced from deep-ocean anchovies and processed at ultra-low temperatures. Pharmaceutical-grade purity without the fishy aftertaste.',
    price: 7500, compareAt: null, stock: 312, rating: 4.8, reviewCount: 1923,
    images: ['https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=800&q=80', 'https://images.unsplash.com/photo-1616671276441-2f2c277b8bf6?w=800&q=80'],
    badge: 'staff-pick', flavors: [],
    benefits: ['2000mg EPA+DHA per serving', 'Supports cardiovascular health', 'Reduces inflammation markers', 'Promotes cognitive function', 'No fishy aftertaste'],
    servingSize: '2 softgels', servings: 60, categoryId: 'cat-1', brandId: 'brand-1',
  },
  {
    id: 'prod-3', slug: 'seed-ds01-daily-synbiotic',
    name: 'Daily Synbiotic — DS-01',
    description: "Seed's DS-01® Daily Synbiotic is formulated with 53.6 billion AFU of 24 clinically studied strains in a patent-pending 2-in-1 capsule system.",
    price: 6800, compareAt: null, stock: 89, rating: 4.7, reviewCount: 3241,
    images: ['https://images.unsplash.com/photo-1547592180-85f173990554?w=800&q=80', 'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&q=80'],
    badge: 'new', flavors: [],
    benefits: ['24 clinically studied strains', 'Supports digestive health', 'Promotes skin clarity', 'Strengthens gut barrier', 'Refrigeration-free stability'],
    servingSize: '2 capsules', servings: 30, categoryId: 'cat-4', brandId: 'brand-6',
  },
  {
    id: 'prod-4', slug: 'thorne-magnesium-l-threonate',
    name: 'Magnesium L-Threonate',
    description: 'Magtein® (Magnesium L-Threonate) is the patented form developed at MIT. Uniquely raises brain magnesium levels, supporting synaptic density and sleep quality.',
    price: 5800, compareAt: 6800, stock: 204, rating: 4.8, reviewCount: 1456,
    images: ['https://images.unsplash.com/photo-1520206183501-b80df61043c2?w=800&q=80', 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=800&q=80'],
    badge: 'sale', flavors: [],
    benefits: ['Crosses blood-brain barrier', 'Improves sleep quality', 'Supports memory & learning', 'Reduces stress response', 'MIT-patented Magtein® form'],
    servingSize: '3 capsules', servings: 60, categoryId: 'cat-6', brandId: 'brand-1',
  },
  {
    id: 'prod-5', slug: 'ritual-essential-protein-vanilla',
    name: 'Essential Protein — Vanilla',
    description: 'Pea protein isolate from a single US farm. No synthetic dyes — 20g of protein with a complete amino acid profile, third-party tested for heavy metals.',
    price: 6200, compareAt: null, stock: 167, rating: 4.6, reviewCount: 892,
    images: ['https://images.unsplash.com/photo-1532384748853-8f54a8f476e2?w=800&q=80', 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&q=80'],
    badge: 'new', flavors: ['Vanilla', 'Chocolate'],
    benefits: ['20g clean pea protein', 'Fully traceable ingredients', 'Third-party tested', 'Vegan & non-GMO', 'Complete amino acid profile'],
    servingSize: '28g', servings: 28, categoryId: 'cat-2', brandId: 'brand-4',
  },
  {
    id: 'prod-6', slug: 'legion-fat-burner-thermogenic',
    name: 'Fat Burner — Thermogenic Complex',
    description: 'Phoenix® uses five research-backed, clinically dosed ingredients to increase metabolic rate and reduce fat storage — without crash, jitters, or heart palpitations.',
    price: 6800, compareAt: null, stock: 76, rating: 4.5, reviewCount: 2104,
    images: ['https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=800&q=80', 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=800&q=80'],
    badge: 'best-seller', flavors: [],
    benefits: ['Increases metabolic rate by 5–10%', 'Clinically dosed ingredients', 'No proprietary blends', 'Reduces fat cell formation', 'Improves exercise performance'],
    servingSize: '4 capsules', servings: 30, categoryId: 'cat-3', brandId: 'brand-5',
  },
  {
    id: 'prod-7', slug: 'garden-of-life-d3k2-5000iu',
    name: 'Vitamin D3+K2 — 5000 IU',
    description: 'Organic whole-food D3 derived from lichen paired with MK-7 form of K2. Directs calcium to your bones while supporting robust immune defense.',
    price: 3999, compareAt: null, stock: 425, rating: 4.7, reviewCount: 1678,
    images: ['https://images.unsplash.com/photo-1618015359417-58f01e41bb00?w=800&q=80', 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=800&q=80'],
    badge: null, flavors: [],
    benefits: ['5000 IU Vitamin D3', 'MK-7 form of Vitamin K2', 'USDA Organic certified', 'Supports bone density', 'Optimizes immune response'],
    servingSize: '1 capsule', servings: 30, categoryId: 'cat-1', brandId: 'brand-2',
  },
  {
    id: 'prod-8', slug: 'momentous-creatine-monohydrate',
    name: 'Creatine Monohydrate — Unflavored',
    description: 'Made with Creapure®, the gold standard for creatine purity manufactured in Germany. Supported by 500+ peer-reviewed studies for strength, power, and recovery.',
    price: 5400, compareAt: null, stock: 532, rating: 4.9, reviewCount: 3892,
    images: ['https://images.unsplash.com/photo-1532384748853-8f54a8f476e2?w=800&q=80', 'https://images.unsplash.com/photo-1593095948071-474c5cc2989d?w=800&q=80'],
    badge: 'best-seller', flavors: [],
    benefits: ['5g Creapure® per serving', 'Increases strength & power', 'Improves cognitive function', 'Accelerates muscle recovery', '500+ supporting studies'],
    servingSize: '5g', servings: 90, categoryId: 'cat-2', brandId: 'brand-3',
  },
  {
    id: 'prod-9', slug: 'garden-of-life-collagen-peptides',
    name: 'Collagen Peptides — Unflavored',
    description: '100% grass-fed, pasture-raised bovine collagen. Types I and III work together to improve skin texture, strengthen hair and nails, and support joint mobility.',
    price: 4700, compareAt: null, stock: 218, rating: 4.6, reviewCount: 1203,
    images: ['https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=800&q=80', 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800&q=80'],
    badge: null, flavors: [],
    benefits: ['Types I & III collagen', 'Improves skin elasticity', 'Supports joint health', 'Strengthens hair & nails', 'Grass-fed & pasture-raised'],
    servingSize: '20g', servings: 20, categoryId: 'cat-8', brandId: 'brand-2',
  },
  {
    id: 'prod-10', slug: 'garden-of-life-greens-powder',
    name: 'Greens Powder — Daily Essentials',
    description: '75+ organic whole-food ingredients in one scoop — greens, fruits, vegetables, probiotics, enzymes, and adaptogens. USDA Organic, non-GMO, NSF Certified.',
    price: 8100, compareAt: 9500, stock: 143, rating: 4.5, reviewCount: 987,
    images: ['https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=800&q=80', 'https://images.unsplash.com/photo-1547592180-85f173990554?w=800&q=80'],
    badge: 'sale', flavors: ['Original', 'Mixed Berry', 'Tropical'],
    benefits: ['75+ organic ingredients', 'USDA Organic certified', 'Includes probiotics & enzymes', 'NSF Certified', 'Alkalizes body pH'],
    servingSize: '12g', servings: 30, categoryId: 'cat-1', brandId: 'brand-2',
  },
  {
    id: 'prod-11', slug: 'thorne-ashwagandha-ksm66',
    name: 'Ashwagandha KSM-66 — 600mg',
    description: 'KSM-66® — the most clinically studied ashwagandha extract. 22 trials confirm efficacy for stress reduction, testosterone support, endurance, and cognitive function.',
    price: 5200, compareAt: null, stock: 298, rating: 4.8, reviewCount: 2456,
    images: ['https://images.unsplash.com/photo-1489549132488-d00b7eee80f1?w=800&q=80', 'https://images.unsplash.com/photo-1618015359417-58f01e41bb00?w=800&q=80'],
    badge: 'best-seller', flavors: [],
    benefits: ['KSM-66® full-spectrum extract', 'Reduces cortisol by 27%', 'Supports testosterone levels', 'Improves VO2 max', 'Enhances memory & reaction time'],
    servingSize: '1 capsule', servings: 60, categoryId: 'cat-5', brandId: 'brand-1',
  },
  {
    id: 'prod-12', slug: 'legion-pulse-stim-free',
    name: 'Pre-Workout — Pulse Stim-Free',
    description: 'Clinical doses of citrulline, beta-alanine, betaine, and alpha-GPC without caffeine or stimulants. Perfect for evening training or stimulant-sensitive individuals.',
    price: 6100, compareAt: null, stock: 0, rating: 4.6, reviewCount: 1345,
    images: ['https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=800&q=80'],
    badge: null, flavors: ['Fruit Punch', 'Watermelon', 'Blue Razz', 'Tropical'],
    benefits: ['Clinically dosed formula', 'Stimulant-free', 'Increases blood flow & pump', 'Improves endurance', 'Transparent labeling'],
    servingSize: '22g', servings: 21, categoryId: 'cat-5', brandId: 'brand-5',
  },
]

// ── Seed ─────────────────────────────────────────────────────────────────────

async function main() {
  // Super admin
  const adminEmail = 'velora@velora.co.ke'
  await prisma.user.upsert({
    where:  { email: adminEmail },
    update: {},
    create: {
      name:         'Velora Admin',
      email:        adminEmail,
      passwordHash: await bcrypt.hash('Password@123', 12),
      role:         'SUPER_ADMIN',
    },
  })
  console.log(`✓ super admin (${adminEmail})`)

  for (const { id, ...data } of categories) {
    await prisma.category.upsert({ where: { id }, update: data, create: { id, ...data } })
  }
  console.log(`✓ ${categories.length} categories`)

  for (const { id, ...data } of brands) {
    await prisma.brand.upsert({ where: { id }, update: data, create: { id, ...data } })
  }
  console.log(`✓ ${brands.length} brands`)

  for (const { id, ...data } of products) {
    await prisma.product.upsert({ where: { id }, update: data, create: { id, ...data } })
  }
  console.log(`✓ ${products.length} products`)
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
