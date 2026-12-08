
import { motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'

const features = [
  {
    number: '01',
    title: 'Sound without distraction.',
    description:
      'Lose yourself in the details. Every note, every pause, every moment — experienced with greater intention.',
    tag: 'THE LISTENING EXPERIENCE',
  },
  {
    number: '02',
    title: 'Designed around you.',
    description:
      'A considered silhouette, thoughtful proportions and a form designed to feel at home in your everyday.',
    tag: 'THE ART OF COMFORT',
  },
  {
    number: '03',
    title: 'Made for everyday life.',
    description:
      'From quiet mornings to journeys across the city, a companion designed to move with you.',
    tag: 'EVERYDAY BY DESIGN',
  },
]

export default function Features() {
  return (
    <section
      id="features"
      className="bg-[#efeee9] px-6 py-24 md:px-12 md:py-36"
    >
      <div className="mx-auto max-w-[1440px]">

        {/* Section introduction */}
        <div className="grid gap-10 md:grid-cols-2 md:items-end">
          <div>
            <p className="mb-6 text-[10px] uppercase tracking-[0.25em] text-[#888]">
              The AUREL philosophy / 002
            </p>

            <motion.h2
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
              className="max-w-2xl text-5xl font-light leading-[1.08] tracking-[-0.055em] md:text-7xl"
            >
              Technology that
              <br />
              feels <span className="text-[#99978f]">natural.</span>
            </motion.h2>
          </div>

          <p className="max-w-sm pb-2 text-sm leading-7 text-[#777] md:justify-self-end">
            We believe the best technology doesn't demand
            your attention. It simply becomes part of your
            world, making everyday moments feel different.
          </p>
        </div>

        {/* Editorial image */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="relative mt-16 overflow-hidden bg-[#e5e2db]"
        >
          <img
            src="https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=1800&q=85"
            alt="Premium headphones in an editorial studio setting"
            loading="lazy"
            className="h-[350px] w-full object-cover object-center md:h-[580px]"
          />

          <div className="absolute bottom-7 left-7 text-white md:bottom-12 md:left-12">
            <p className="text-[9px] uppercase tracking-[0.25em]">
              A study in simplicity
            </p>
            <p className="mt-3 text-2xl font-light tracking-wide md:text-4xl">
              Less noise. More meaning.
            </p>
          </div>
        </motion.div>

        {/* Feature list */}
        <div className="mt-20 grid gap-0 md:grid-cols-3 md:gap-10">
          {features.map((feature, index) => (
            <motion.article
              key={feature.number}
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.12 }}
              className="border-t border-[#d6d4ce] py-8 md:py-10"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-light">
                  {feature.number}
                </span>

                <ArrowUpRight
                  size={17}
                  strokeWidth={1}
                  className="text-[#888]"
                />
              </div>

              <p className="mt-10 text-[9px] uppercase tracking-[0.2em] text-[#999]">
                {feature.tag}
              </p>

              <h3 className="mt-4 max-w-xs text-2xl font-light leading-tight tracking-[-0.04em] md:text-3xl">
                {feature.title}
              </h3>

              <p className="mt-5 max-w-xs text-sm leading-7 text-[#777]">
                {feature.description}
              </p>
            </motion.article>
          ))}
        </div>

      </div>
    </section>
  )
}
