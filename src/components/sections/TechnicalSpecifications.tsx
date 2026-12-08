import { motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'

const confirmedDetails = [
  { label: 'Product name', value: 'AUREL ONE' },
  { label: 'Category', value: 'Wireless audio' },
  { label: 'Available finishes', value: 'Midnight · Silver · Sand' },
  { label: 'Retail price', value: '$249' },
]

const pendingSpecifications = [
  'Audio drivers',
  'Frequency response',
  'Wireless connectivity',
  'Battery life',
  'Charging',
  'Product weight',
]

export default function TechnicalSpecifications() {
  return (
    <section
      id="specifications"
      className="bg-[#f8f8f6] px-6 py-24 md:px-12 md:py-36"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="grid gap-10 border-b border-[#deddd8] pb-14 md:grid-cols-2 md:items-end md:pb-20">
          <div>
            <p className="mb-6 text-[10px] uppercase tracking-[0.25em] text-[#888]">
              AUREL ONE / 003
            </p>
            <motion.h2
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
              className="max-w-2xl text-5xl font-light leading-[1.08] tracking-[-0.055em] md:text-7xl"
            >
              The details
              <br />
              <span className="text-[#99978f]">matter.</span>
            </motion.h2>
          </div>

          <p className="max-w-sm text-sm leading-7 text-[#777] md:justify-self-end">
            Thoughtful design begins with the details. Explore the
            product information for AUREL ONE, presented with the
            same clarity as the listening experience.
          </p>
        </div>

        <div className="grid gap-16 pt-12 md:grid-cols-[0.8fr_1.2fr] md:gap-24 md:pt-16">
          <div>
            <p className="text-[10px] uppercase tracking-[0.22em] text-[#888]">
              Product overview
            </p>
            <h3 className="mt-5 text-3xl font-light tracking-[-0.045em] md:text-4xl">
              AUREL ONE
            </h3>
            <p className="mt-4 max-w-sm text-sm leading-7 text-[#777]">
              Wireless audio / Collection 001
            </p>

            <a
              href="#product"
              className="group mt-9 inline-flex items-center gap-3 border-b border-[#242424] pb-2 text-xs transition-opacity hover:opacity-60"
            >
              Explore the product
              <ArrowUpRight
                size={14}
                strokeWidth={1.4}
                className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </a>
          </div>

          <div>
            <div className="mb-5 flex items-center justify-between">
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#888]">
                Product information
              </p>
              <span className="text-[10px] text-[#999]">001 — 004</span>
            </div>

            <div className="border-t border-[#deddd8]">
              {confirmedDetails.map((detail, index) => (
                <motion.div
                  key={detail.label}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.45, delay: index * 0.07 }}
                  className="grid grid-cols-2 gap-4 border-b border-[#deddd8] py-5"
                >
                  <span className="text-xs text-[#888]">{detail.label}</span>
                  <span className="text-right text-sm">{detail.value}</span>
                </motion.div>
              ))}
            </div>

            <div className="mt-14">
              <div className="mb-5 flex items-center justify-between">
                <p className="text-[10px] uppercase tracking-[0.22em] text-[#888]">
                  Technical specifications
                </p>
                <span className="text-[10px] text-[#999]">To be confirmed</span>
              </div>

              <div className="border-t border-[#deddd8]">
                {pendingSpecifications.map((specification) => (
                  <div
                    key={specification}
                    className="grid grid-cols-2 gap-4 border-b border-[#deddd8] py-5"
                  >
                    <span className="text-xs text-[#888]">{specification}</span>
                    <span className="text-right text-xs text-[#aaa]">
                      Details coming soon
                    </span>
                  </div>
                ))}
              </div>
              <p className="mt-5 text-[11px] leading-6 text-[#999]">
                Engineering specifications have not yet been provided.
                We have left these fields unfilled rather than publish
                unverified product claims.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
