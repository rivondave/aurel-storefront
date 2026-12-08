import { motion } from 'framer-motion'
import CheckoutPage from './components/checkout/CheckoutPage'
import {
  ArrowRight,
  ArrowUpRight,
  ShoppingBag,
  Menu,
  Plus,
  CheckCircle2,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import ProductShowcase from './components/sections/ProductShowcase'
import Features from './components/sections/Features'
import TechnicalSpecifications from './components/sections/TechnicalSpecifications'
import CartDrawer from './components/cart/CartDrawer'
import type { CartItem } from './types/cart'

interface ProductVariant {
  id: number
  finish: string
  stock_quantity: number
  is_active: boolean
}

function App() {
  const [checkoutOpen, setCheckoutOpen] = useState(false)

  const [variants, setVariants] = useState<ProductVariant[]>([])
const [productError, setProductError] = useState('')

const [orderConfirmation, setOrderConfirmation] = useState<{
  reference: string
  customerName: string
} | null>(null)


const [cartItems, setCartItems] = useState<CartItem[]>(() => {
  try {
    const savedCart = localStorage.getItem('aurel-cart')
    return savedCart ? (JSON.parse(savedCart) as CartItem[]) : []
  } catch {
    return []
  }
})
const [cartOpen, setCartOpen] = useState(false)


const handlePlaceOrder = (details: {
  name: string
  reference: string
}) => {
  setOrderConfirmation({
    reference: details.reference,
    customerName: details.name,
  })

  setCartItems([])
  setCheckoutOpen(false)
  setCartOpen(false)
  localStorage.removeItem('aurel-cart')
}


useEffect(() => {
  localStorage.setItem('aurel-cart', JSON.stringify(cartItems))
}, [cartItems])

useEffect(() => {
  const fetchProducts = async () => {
    try {
      const response = await fetch('http://127.0.0.1:8000/products/')

      if (!response.ok) {
        throw new Error('Unable to load products.')
      }

      const products = await response.json()

      if (!products.length) {
        throw new Error('No products are currently available.')
      }

      setVariants(products[0].variants)
    } catch (error) {
      console.error('Product fetch failed:', error)
      setProductError('Unable to load product availability.')
    }
  }

  fetchProducts()
}, [])

const cartCount = cartItems.reduce(
  (total, item) => total + item.quantity,
  0,
)


const handleAddToCart = (product: {
  finish: string
  variantId: number
  quantity: number
}) => {
  setCartItems((currentItems) => {
    const existingItem = currentItems.find(
      (item) => item.variantId === product.variantId,
    )

    if (existingItem) {
      return currentItems.map((item) =>
        item.variantId === product.variantId
          ? { ...item, quantity: item.quantity + product.quantity }
          : item,
      )
    }

    return [
      ...currentItems,
      {
        id: String(product.variantId),
        variantId: product.variantId,
        name: 'AUREL ONE',
        finish: product.finish,
        price: 249,
        quantity: product.quantity,
      },
    ]
  })
}


const updateCartQuantity = (id: string, quantity: number) => {
  setCartItems((items) =>
    items.map((item) =>
      item.id === id ? { ...item, quantity } : item,
    ),
  )
}

const removeCartItem = (id: string) => {
  setCartItems((items) => items.filter((item) => item.id !== id))
}
  return (
    <main className="min-h-screen bg-[#f8f8f6] text-[#242424]">


{checkoutOpen ? (
  <CheckoutPage
    items={cartItems}
    onBack={() => setCheckoutOpen(false)}
    onOrderPlaced={handlePlaceOrder}
  />
) : orderConfirmation ? (
  
<section className="flex min-h-screen flex-col items-center justify-center bg-[#f8f8f6] px-6 py-20 text-center">
  <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[#deddd8]">
    <CheckCircle2 size={28} strokeWidth={1} />
  </div>

  <p className="mt-10 text-[10px] uppercase tracking-[0.3em] text-[#888]">
    AUREL / Order confirmation
  </p>

  <h1 className="mt-6 max-w-2xl text-4xl font-light leading-tight tracking-[-0.04em] sm:text-6xl">
    Thank you, {orderConfirmation.customerName}.
  </h1>

  <p className="mt-6 max-w-md text-sm leading-7 text-[#777]">
    Your order has been successfully received and recorded.
    We appreciate you choosing AUREL.
  </p>

  <div className="mt-12 w-full max-w-md border-y border-[#deddd8] py-7">
    <p className="text-[9px] uppercase tracking-[0.25em] text-[#888]">
      Order reference
    </p>

    <p className="mt-3 text-lg tracking-widest">
      {orderConfirmation.reference}
    </p>

    <p className="mt-5 text-[10px] uppercase tracking-[0.2em] text-[#888]">
      Payment status: Paid
    </p>
  </div>

  <p className="mt-8 max-w-sm text-xs leading-6 text-[#888]">
    Your payment has been successfully verified and your order is confirmed. Thank you for choosing AUREL.
  </p>

  <button
    onClick={() => setOrderConfirmation(null)}
    className="mt-10 bg-[#242424] px-9 py-5 text-[10px] uppercase tracking-[0.2em] text-white transition hover:bg-[#444]"
  >
    Return to storefront
  </button>

  <p className="mt-16 text-xs font-semibold tracking-[0.35em]">
    AUREL
  </p>
</section>

) : (
  <>
      {/* Announcement bar */}
      <div className="bg-[#242424] px-4 py-2.5 text-center text-[10px] tracking-[0.18em] text-white sm:text-xs">
        INTRODUCING AUREL ONE — A NEW WAY TO LISTEN.
        <span className="ml-2 underline underline-offset-4">
          DISCOVER MORE
        </span>
      </div>

      {/* Navigation */}
      <header className="mx-auto flex max-w-[1440px] items-center justify-between px-6 py-6 md:px-12">
        <button className="md:hidden" aria-label="Open menu">
          <Menu size={22} strokeWidth={1.5} />
        </button>

        <nav className="hidden items-center gap-8 text-xs tracking-wide md:flex">
          <a href="#product" className="hover:opacity-50">Shop</a>
          <a href="#story" className="hover:opacity-50">Our story</a>
          <a href="#features" className="hover:opacity-50">Technology</a>
        </nav>

        <a
          href="#top"
          className="absolute left-1/2 -translate-x-1/2 text-2xl font-semibold tracking-[0.28em]"
        >
          AUREL
        </a>

        <div className="flex items-center gap-5">
          <span className="hidden text-xs md:block">EN / USD</span>
          <button
  aria-label="Open shopping bag"
  onClick={() => setCartOpen(true)}
  className="flex items-center gap-2"
>
            <ShoppingBag size={19} strokeWidth={1.5} />
            <span className="text-xs">{cartCount}</span>
          </button>
        </div>
      </header>

      {/* Hero */}
      <section
        id="top"
        className="mx-auto grid max-w-[1440px] items-center gap-10 px-6 pb-16 pt-10 md:grid-cols-2 md:px-12 md:pb-28 md:pt-16"
      >
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="order-2 md:order-1"
        >
          <p className="mb-8 text-[10px] uppercase tracking-[0.25em] text-[#888]">
            Sound, reimagined. &nbsp; / &nbsp; 001
          </p>

          <h1 className="max-w-xl text-5xl font-light leading-[1.08] tracking-[-0.055em] sm:text-6xl lg:text-[76px]">
            Hear more.
            <br />
            Feel everything.
          </h1>

          <p className="mt-7 max-w-sm text-sm leading-7 text-[#777]">
            A considered approach to sound. Meet AUREL ONE,
            where thoughtful design meets an extraordinary
            listening experience.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-5">
            <a
  href="#product"
  className="group inline-flex items-center justify-center gap-5 bg-[#242424] px-7 py-4 text-xs font-medium text-white transition-colors duration-300 hover:bg-[#444]"
>
  <span className="text-white">
    Discover AUREL ONE
  </span>

  <ArrowRight
    size={15}
    className="text-white transition-transform group-hover:translate-x-1"
  />
</a>

            <a
              href="#story"
              className="flex items-center gap-2 text-xs underline underline-offset-4"
            >
              Our philosophy
              <ArrowUpRight size={13} />
            </a>
          </div>

          <div className="mt-16 flex gap-12 border-t border-[#e6e5e1] pt-7">
            <div>
              <p className="text-lg font-light">01</p>
              <p className="mt-1 text-[9px] uppercase tracking-widest text-[#888]">
                Pure sound
              </p>
            </div>
            <div>
              <p className="text-lg font-light">02</p>
              <p className="mt-1 text-[9px] uppercase tracking-widest text-[#888]">
                Timeless form
              </p>
            </div>
            <div>
              <p className="text-lg font-light">03</p>
              <p className="mt-1 text-[9px] uppercase tracking-widest text-[#888]">
                Made to last
              </p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1 }}
          className="order-1 relative md:order-2"
        >
          <div className="relative overflow-hidden bg-[#eeede9]">
            <img
              src="https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=1200&q=85"
              alt="Premium wireless headphones"
              className="h-[390px] w-full object-cover sm:h-[520px] md:h-[620px]"
            />

            <div className="absolute bottom-6 left-6 text-white">
              <p className="text-[9px] uppercase tracking-[0.2em]">
                The collection / 2026
              </p>
              <p className="mt-2 text-xl font-light tracking-wide">
                AUREL ONE
              </p>
            </div>
          </div>

          <div className="absolute -bottom-5 -right-3 flex items-center gap-3 bg-white px-5 py-4 shadow-sm md:-right-6">
            <div>
              <p className="text-[9px] uppercase tracking-widest text-[#888]">
                Discover
              </p>
              <p className="mt-1 text-xs">A different perspective</p>
            </div>
            <Plus size={17} strokeWidth={1} />
          </div>
        </motion.div>
      </section>

      {/* Intro strip */}
      <section
        id="story"
        className="border-y border-[#e6e5e1] px-6 py-8 md:px-12"
      >
        <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <p className="text-[10px] uppercase tracking-[0.2em] text-[#888]">
            Designed with intention. Experienced without limits.
          </p>
          <a
            href="#features"
            className="flex items-center gap-3 text-xs"
          >
            Explore the AUREL experience
            <ArrowRight size={14} />
          </a>
        </div>
      </section>

      {/* Temporary product section anchor */}
      {productError && (
  <p className="px-6 py-4 text-center text-sm text-red-600">
    {productError}
  </p>
)}
<ProductShowcase
  variants={variants}
  onAddToCart={handleAddToCart}
/>
<Features />
<TechnicalSpecifications />
<CartDrawer
  isOpen={cartOpen}
  items={cartItems}
  onClose={() => setCartOpen(false)}
  onUpdateQuantity={updateCartQuantity}
  onRemoveItem={removeCartItem}
  onCheckout={() => {
  setCartOpen(false)
  setCheckoutOpen(true)
}}
/>
  </>
)}
    </main>
  )
}

export default App