import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react'
import type { CartItem } from '../../types/cart'

interface CartDrawerProps {
  isOpen: boolean
  items: CartItem[]
  onClose: () => void
  onUpdateQuantity: (id: string, quantity: number) => void
  onRemoveItem: (id: string) => void
  onCheckout: () => void
}

const formatPrice = (amount: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(amount)

export default function CartDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onCheckout,
}: CartDrawerProps) {
  const subtotal = items.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  )

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50">
      <button
        aria-label="Close shopping bag"
        onClick={onClose}
        className="absolute inset-0 h-full w-full bg-black/40"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-title"
        className="absolute right-0 top-0 flex h-full w-full max-w-[480px] flex-col bg-[#f8f8f6] shadow-2xl"
      >
        <header className="flex items-center justify-between border-b border-[#e5e4e0] px-7 py-6">
          <div>
            <p className="text-[9px] uppercase tracking-[0.2em] text-[#888]">
              Your selection
            </p>
            <h2 id="cart-title" className="mt-2 text-xl font-light">
              Shopping bag ({items.reduce((sum, item) => sum + item.quantity, 0)})
            </h2>
          </div>

          <button
            onClick={onClose}
            aria-label="Close shopping bag"
            className="p-2 transition hover:opacity-50"
          >
            <X size={20} strokeWidth={1.5} />
          </button>
        </header>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <ShoppingBag size={30} strokeWidth={1} />
            <h3 className="mt-6 text-xl font-light">Your bag is empty.</h3>
            <p className="mt-3 max-w-xs text-sm leading-6 text-[#888]">
              Discover AUREL ONE and find your perfect listening experience.
            </p>
            <button
              onClick={onClose}
              className="mt-8 bg-[#242424] px-7 py-4 text-xs text-white transition hover:bg-[#444]"
            >
              Continue shopping
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-7 py-7">
              {items.map((item) => (
                <article
                  key={item.id}
                  className="flex gap-5 border-b border-[#e5e4e0] pb-7"
                >
                  <img
                    src="https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=500&q=85"
                    alt="AUREL ONE headphones"
                    className="h-32 w-28 bg-[#eeede9] object-cover"
                  />

                  <div className="flex flex-1 flex-col justify-between">
                    <div>
                      <div className="flex justify-between gap-3">
                        <div>
                          <h3 className="text-sm">AUREL ONE</h3>
                          <p className="mt-1 text-xs text-[#888]">
                            {item.finish}
                          </p>
                        </div>
                        <p className="text-sm">
                          {formatPrice(item.price * item.quantity)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4 border border-[#e5e4e0] px-3 py-2">
                        <button
                          aria-label={`Decrease ${item.finish} quantity`}
                          disabled={item.quantity <= 1}
                          onClick={() =>
                            onUpdateQuantity(item.id, item.quantity - 1)
                          }
                          className="disabled:opacity-30"
                        >
                          <Minus size={12} />
                        </button>

                        <span className="text-xs">{item.quantity}</span>

                        <button
                          aria-label={`Increase ${item.finish} quantity`}
                          onClick={() =>
                            onUpdateQuantity(item.id, item.quantity + 1)
                          }
                        >
                          <Plus size={12} />
                        </button>
                      </div>

                      <button
                        onClick={() => onRemoveItem(item.id)}
                        aria-label={`Remove ${item.finish} AUREL ONE`}
                        className="text-[#888] transition hover:text-black"
                      >
                        <Trash2 size={16} strokeWidth={1.5} />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <footer className="border-t border-[#e5e4e0] px-7 py-7">
              <div className="flex justify-between text-sm">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>

              <p className="mt-3 text-xs leading-5 text-[#888]">
                Shipping and applicable taxes will be calculated at checkout.
              </p>

              <button
                onClick={onCheckout}
                className="mt-7 w-full bg-[#242424] px-6 py-5 text-xs text-white transition hover:bg-[#444]"
                >
                Proceed to checkout
              </button>

              <button
                onClick={onClose}
                className="mt-4 w-full py-2 text-xs underline underline-offset-4"
              >
                Continue shopping
              </button>
            </footer>
          </>
        )}
      </aside>
    </div>
  )
}
