import { Star } from 'lucide-react';
import { motion } from 'framer-motion';

interface ReviewItem {
  id: string;
  name: string;
  roleOrPlace: string;
  rating: number;
  quote: string;
  initials: string;
  avatarBg: string;
  avatarText: string;
}

const RATING_BREAKDOWN = [
  { stars: 5, percent: 88 },
  { stars: 4, percent: 10 },
  { stars: 3, percent: 2 },
  { stars: 2, percent: 0 },
  { stars: 1, percent: 0 },
];

const CUSTOMER_REVIEWS: ReviewItem[] = [
  {
    id: 'rev-1',
    name: 'Selvamani N.',
    roleOrPlace: 'Rubber Estate · Kulasekharam',
    rating: 5,
    quote:
      'Picked up a G45 52cc brush cutter and genuine nylon spools here. Starts on the first pull and the team explained fuel mixing clearly.',
    initials: 'SN',
    avatarBg: 'bg-[#E6F4EA]',
    avatarText: 'text-[#073B28]',
  },
  {
    id: 'rev-2',
    name: 'Antony Raj M.',
    roleOrPlace: 'Coconut Farm · Marthandam',
    rating: 5,
    quote:
      'Their NIKKO 63cc earth auger cut our pit-digging work for 80 saplings down to a single morning. Solid build and dependable spare parts support.',
    initials: 'AR',
    avatarBg: 'bg-[#FEF3C7]',
    avatarText: 'text-[#92400E]',
  },
  {
    id: 'rev-3',
    name: 'Murugan P.',
    roleOrPlace: 'Landscaping Crew · Nagercoil',
    rating: 5,
    quote:
      'Always find original carburettors, spark plugs, and saw chains ready at the counter. Zero waiting when our crews are mid-project.',
    initials: 'MP',
    avatarBg: 'bg-[#E0F2FE]',
    avatarText: 'text-[#075985]',
  },
  {
    id: 'rev-4',
    name: 'Jeyakumar S.',
    roleOrPlace: 'Banana Plantation · Edikodu',
    rating: 4,
    quote:
      'Booked their workshop team to overhaul two older brush cutters before monsoon season. Both engines came back tuned and running smoothly.',
    initials: 'JS',
    avatarBg: 'bg-[#FCE7F3]',
    avatarText: 'text-[#9D174D]',
  },
  {
    id: 'rev-5',
    name: 'Vincent K.',
    roleOrPlace: 'Timber & Clearing · Pechiparai',
    rating: 5,
    quote:
      'Bought a STIHL MS 250 chain saw with safety helmet and visor kit. Honest pricing, genuine warranty, and helpful demonstration before delivery.',
    initials: 'VK',
    avatarBg: 'bg-[#EDE9FE]',
    avatarText: 'text-[#5B21B6]',
  },
  {
    id: 'rev-6',
    name: 'Ramesh Babu T.',
    roleOrPlace: 'Farm Owner · Melpalai',
    rating: 5,
    quote:
      'Hired T.S Power Tools for clearing three acres of overgrown brush. Punctual crew, clean finishing, and great follow-up service.',
    initials: 'RB',
    avatarBg: 'bg-[#ECFCCB]',
    avatarText: 'text-[#3F6212]',
  },
];

function StarRow({
  count,
  sizeClass = 'h-4 w-4',
}: {
  count: number;
  sizeClass?: string;
}) {
  return (
    <div
      className="flex items-center justify-center gap-1"
      aria-label={`${count} out of 5 stars`}
    >
      {Array.from({ length: 5 }, (_, idx) => {
        const filled = idx < count;
        return (
          <Star
            key={idx}
            className={`${sizeClass} ${
              filled
                ? 'fill-[#F5B916] text-[#F5B916]'
                : 'fill-transparent text-[#F5B916]/60'
            }`}
          />
        );
      })}
    </div>
  );
}

export function CustomerReviewsSection() {
  return (
    <section className="border-t border-[#073B28]/8 bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="text-center"
        >
          <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#168A3D]">
            Customer Reviews
          </span>
          <h2 className="mt-1.5 font-display text-3xl font-extrabold tracking-tight text-[#073B28] sm:text-4xl">
            Trusted by Growers &amp; Operators Across Kanyakumari
          </h2>
        </motion.div>

        {/* Top 3-Column Rating Summary Strip */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, delay: 0.08 }}
          className="mt-12 grid items-center gap-8 border-b border-[#073B28]/8 pb-10 md:grid-cols-3 md:gap-0"
        >
          {/* Left: Star breakdown bars */}
          <div className="space-y-2 md:pr-8">
            {RATING_BREAKDOWN.map((item) => (
              <div
                key={item.stars}
                className="flex items-center gap-3 text-xs font-semibold text-[#073B28]"
              >
                <span className="flex w-7 items-center gap-1 tabular-nums">
                  {item.stars}
                  <Star className="h-3 w-3 fill-[#F5B916] text-[#F5B916]" />
                </span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#073B28]/8">
                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: `${item.percent}%` }}
                    viewport={{ once: true, amount: 0.5 }}
                    transition={{ duration: 0.7, ease: 'easeOut' }}
                    className="h-full rounded-full bg-[#F5B916]"
                  />
                </div>
                <span className="w-9 text-right text-[11px] font-medium tabular-nums text-[#05271D]/55">
                  {item.percent}%
                </span>
              </div>
            ))}
          </div>

          {/* Center: Overall Rating */}
          <div className="flex flex-col items-center justify-center py-2 text-center md:border-x md:border-[#073B28]/10 md:px-6">
            <span className="font-display text-4xl font-extrabold tracking-tight text-[#073B28] sm:text-5xl">
              4.8
            </span>
            <div className="mt-2">
              <StarRow count={5} sizeClass="h-5 w-5" />
            </div>
            <p className="mt-2 text-xs font-medium text-[#05271D]/55">
              48 Verified Reviews
            </p>
          </div>

          {/* Right: Recent Month Score */}
          <div className="flex flex-col items-center justify-center py-2 text-center md:pl-6">
            <span className="font-display text-4xl font-extrabold tracking-tight text-[#073B28] sm:text-5xl">
              4.9
            </span>
            <div className="mt-2">
              <StarRow count={5} sizeClass="h-5 w-5" />
            </div>
            <p className="mt-2 text-xs font-medium text-[#05271D]/55">
              Sales &amp; Workshop Score
            </p>
          </div>
        </motion.div>

        {/* Bottom 3x2 Review Cards Grid */}
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {CUSTOMER_REVIEWS.map((review, idx) => (
            <motion.article
              key={review.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: idx * 0.05 }}
              className="flex flex-col items-center justify-between rounded-2xl border border-[#073B28]/10 bg-white px-6 py-7 text-center shadow-[0_6px_22px_-12px_rgba(7,59,40,0.12)] transition duration-300 hover:-translate-y-1 hover:border-[#43B02A]/45 hover:shadow-md"
            >
              <div className="flex flex-col items-center">
                <div
                  aria-hidden="true"
                  className={`flex h-14 w-14 items-center justify-center rounded-full border border-[#073B28]/10 font-display text-base font-extrabold shadow-2xs ${review.avatarBg} ${review.avatarText}`}
                >
                  {review.initials}
                </div>

                <div className="mt-4">
                  <StarRow count={review.rating} sizeClass="h-3.5 w-3.5" />
                </div>

                <p className="mt-4 text-xs leading-relaxed text-[#05271D]/70 sm:text-[13px]">
                  &ldquo;{review.quote}&rdquo;
                </p>
              </div>

              <div className="mt-5">
                <h3 className="font-display text-sm font-bold text-[#073B28]">
                  {review.name}
                </h3>
                <p className="mt-0.5 text-[11px] font-medium text-[#05271D]/50">
                  {review.roleOrPlace}
                </p>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
