
import { useState } from 'react'
import { ArrowRight, Minus, Plus, ShoppingBag } from 'lucide-react'


interface ProductVariant {
  id: number
  finish: string
  stock_quantity: number
  is_active: boolean
}

interface ProductShowcaseProps {
  variants: ProductVariant[]
  onAddToCart: (item: {
    finish: string
    variantId: number
    quantity: number
  }) => void
}


const finishes = [
  { name: 'Midnight', color: '#292929' },
  { name: 'Silver', color: '#C5C5C2' },
  { name: 'Sand', color: '#C9BCA8' },
]

export default function ProductShowcase({
  variants,
  onAddToCart,
}: ProductShowcaseProps) {
  const [finish, setFinish] = useState('Midnight')
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)

const handleAdd = () => {
  const selectedVariant = variants.find(
    (variant) => variant.finish === finish,
  )

  if (!selectedVariant || !selectedVariant.is_active) {
    return
  }

  if (selectedVariant.stock_quantity < quantity) {
    return
  }

  onAddToCart({
    finish,
    variantId: selectedVariant.id,
    quantity,
  })

  setAdded(true)
  setTimeout(() => setAdded(false), 1800)
}

  return (
    <section
      id="product"
      className="mx-auto max-w-[1440px] px-6 py-24 md:px-12 md:py-36"
    >
      <div className="mb-14 flex items-end justify-between">
        <div>
          <p className="mb-4 text-[10px] uppercase tracking-[0.25em] text-[#888]">
            The collection / 001
          </p>
          <h2 className="text-4xl font-light tracking-[-0.04em] md:text-6xl">
            Meet your new
            <br /> everyday essential.
          </h2>
        </div>

        <span className="hidden text-xs text-[#888] md:block">
          01 — 01
        </span>
      </div>

      <div className="grid gap-12 md:grid-cols-2 md:gap-20">
        {/* Product image */}
        <div className="relative bg-[#eeede9]">
          <img
            src="https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=1200&q=85"
            alt="AUREL ONE premium headphones"
            className="h-[430px] w-full object-cover md:h-[600px]"
          />

          <span className="absolute left-6 top-6 bg-white px-4 py-2 text-[9px] uppercase tracking-[0.18em]">
            Introducing AUREL ONE
          </span>
        </div>

        {/* Product details */}
        <div className="flex flex-col justify-center">
          <div className="flex items-start justify-between border-b border-[#e5e4e0] pb-6">
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#888]">
                Wireless audio / 001
              </p>
              <h3 className="mt-4 text-3xl font-light tracking-tight md:text-4xl">
                AUREL ONE
              </h3>
            </div>

            <p className="text-lg font-medium">$249</p>
          </div>

          <p className="mt-7 max-w-md text-sm leading-7 text-[#777]">
            Designed for the moments that matter.
            AUREL ONE brings thoughtful design and
            an immersive listening experience into
            one considered form.
          </p>

          {/* Finish selection */}
          <div className="mt-10">
            <div className="mb-5 flex justify-between">
              <span className="text-xs">Choose your finish</span>
              <span className="text-xs text-[#888]">{finish}</span>
            </div>

            <div className="flex gap-4">
              {finishes.map((item) => (
                <button
                  key={item.name}
                  onClick={() => setFinish(item.name)}
                  aria-label={item.name}
                  aria-pressed={finish === item.name}
                  className={`h-9 w-9 rounded-full border-2 transition ${
                    finish === item.name
                      ? 'border-[#242424] p-1'
                      : 'border-transparent'
                  }`}
                >
                  <span
                    className="block h-full w-full rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Quantity */}
          <div className="mt-10 flex items-center justify-between border-y border-[#e5e4e0] py-5">
            <span className="text-xs">Quantity</span>

            <div className="flex items-center gap-6">
              <button
                aria-label="Decrease quantity"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
              >
                <Minus size={14} />
              </button>

              <span className="text-sm">{quantity}</span>

              <button
                aria-label="Increase quantity"
                onClick={() => setQuantity(quantity + 1)}
              >
                <Plus size={14} />
              </button>
            </div>
          </div>

          {/* Add to bag */}
          <button
            onClick={handleAdd}
            className="mt-7 flex w-full items-center justify-between bg-[#242424] px-7 py-5 text-white transition hover:bg-[#444]"
          >
            <span className="flex items-center gap-3 text-xs">
              <ShoppingBag size={16} />
              {added ? 'Added to bag' : 'Add to bag'}
            </span>

            <ArrowRight size={17} />
          </button>

          <div className="mt-6 grid grid-cols-2 gap-5">
            <div>
              <p className="text-[10px] uppercase tracking-widest text-[#888]">
                Shipping
              </p>
              <p className="mt-2 text-xs">Calculated at checkout</p>
            </div>

            <div>
              <p className="text-[10px] uppercase tracking-widest text-[#888]">
                Availability
              </p>
              <p className="mt-2 text-xs">Available to order</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
