
import { useState, type FormEvent } from 'react'
import { ArrowLeft, LockKeyhole } from 'lucide-react'
import type { CartItem } from '../../types/cart'

const API_URL = import.meta.env.VITE_API_URL

interface CheckoutPageProps {
  items: CartItem[]
  onBack: () => void
  onOrderPlaced: (details: {
    name: string
    reference: string
  }) => void
}


const formatPrice = (amount: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount)

export default function CheckoutPage({
  items,
  onBack,
  onOrderPlaced,
}: CheckoutPageProps) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
const [city, setCity] = useState('')
const [state, setState] = useState('')
const [postalCode, setPostalCode] = useState('')
const [country, setCountry] = useState('')
const [shipping, setShipping] = useState('standard')

const [submitting, setSubmitting] = useState(false)
const [submitError, setSubmitError] = useState('')

const [paymentAttemptId, setPaymentAttemptId] = useState<number | null>(null)
const [orderDetails, setOrderDetails] = useState<{
  name: string
  reference: string
} | null>(null)

const [paymentProcessing, setPaymentProcessing] = useState(false)

  const subtotal = items.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  )

  const shippingCost = shipping === 'express' ? 25 : 12
  const total = subtotal + shippingCost

  

const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
  event.preventDefault()

  setSubmitting(true)
  setSubmitError('')

  try {
    // 1. Create the order.
    const orderResponse = await fetch('${API_URL}/orders/', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        customer_name: name,
        customer_email: email,
        customer_phone: phone,
        address_line1: address,
        address_line2: null,
        city,
        state,
        postal_code: postalCode,
        country,
        shipping_method: shipping,
        items: items.map((item) => ({
          variant_id: item.variantId,
          quantity: item.quantity,
        })),
      }),
    })

    const orderData = await orderResponse.json()

    if (!orderResponse.ok) {
      throw new Error(
        typeof orderData.detail === 'string'
          ? orderData.detail
          : 'Unable to place your order.',
      )
    }

    // 2. Initialize payment for the new order.
    const paymentResponse = await fetch(
      `${API_URL}/payments/orders/${orderData.id}`,
      {
        method: 'POST',
      },
    )

    const paymentData = await paymentResponse.json()

    if (!paymentResponse.ok) {
      throw new Error(
        typeof paymentData.detail === 'string'
          ? paymentData.detail
          : 'Unable to initialize payment.',
      )
    }

    // 3. Save the order and payment attempt.
    setOrderDetails({
      name,
      reference: orderData.order_number,
    })

    setPaymentAttemptId(paymentData.id)
  } catch (error) {
    setSubmitError(
      error instanceof Error
        ? error.message
        : 'Something went wrong. Please try again.',
    )
  } finally {
    setSubmitting(false)
  }
}


const handlePayment = async () => {
  if (!paymentAttemptId || !orderDetails) return

  setPaymentProcessing(true)
  setSubmitError('')

  try {
    const response = await fetch(
      `${API_URL}/payments/${paymentAttemptId}/simulate-success`,
      {
        method: 'POST',
      },
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(
        typeof data.detail === 'string'
          ? data.detail
          : 'Payment could not be completed.',
      )
    }

    if (data.status !== 'successful') {
      throw new Error('Payment has not been confirmed.')
    }

    onOrderPlaced(orderDetails)
  } catch (error) {
    setSubmitError(
      error instanceof Error
        ? error.message
        : 'Payment failed. Please try again.',
    )
  } finally {
    setPaymentProcessing(false)
  }
}



if (paymentAttemptId && orderDetails) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f8f8f6] px-6 py-16">
      <div className="w-full max-w-lg bg-white p-8 text-center shadow-sm md:p-12">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#efeee9]">
          <LockKeyhole size={25} className="text-[#242424]" />
        </div>

        <p className="mt-8 text-[10px] uppercase tracking-[0.25em] text-[#888]">
          AUREL / Secure payment
        </p>

        <h1 className="mt-4 text-3xl font-light tracking-tight">
          Your order is ready.
        </h1>

        <p className="mt-4 text-sm leading-7 text-[#777]">
          Thank you, {orderDetails.name}. Your order has been reserved.
          Complete the demo payment below to confirm your purchase.
        </p>

        <div className="mt-8 border-y border-[#e5e4e0] py-6 text-left">
          <div className="flex justify-between text-xs">
            <span className="text-[#888]">Order reference</span>
            <span>{orderDetails.reference}</span>
          </div>

          <div className="mt-4 flex justify-between text-xs">
            <span className="text-[#888]">Payment attempt</span>
            <span>#{paymentAttemptId}</span>
          </div>

          <div className="mt-4 flex justify-between text-sm">
            <span>Total</span>
            <span>{formatPrice(total)}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={handlePayment}
          disabled={paymentProcessing}
          className="mt-8 w-full bg-[#242424] px-6 py-5 text-xs text-white transition hover:bg-[#444] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {paymentProcessing
            ? 'Verifying payment...'
            : `Complete demo payment · ${formatPrice(total)}`}
        </button>

        {submitError && (
          <p className="mt-4 text-center text-xs text-red-600">
            {submitError}
          </p>
        )}

        <p className="mt-5 text-[10px] leading-5 text-[#888]">
          Demonstration payment only. No real money will be collected.
        </p>
      </div>
    </main>
  )
}




  if (items.length === 0) {
    return (
      <main className="min-h-screen bg-[#f8f8f6] px-6 py-24 text-center">
        <h1 className="text-3xl font-light">Your bag is empty.</h1>
        <button
          onClick={onBack}
          className="mt-8 bg-[#242424] px-7 py-4 text-xs text-white"
        >
          Return to shopping
        </button>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-[#f8f8f6] px-6 py-12 md:px-12 md:py-20">
      <div className="mx-auto max-w-[1200px]">
        <button
          onClick={onBack}
          className="mb-12 flex items-center gap-3 text-xs text-[#777] hover:text-black"
        >
          <ArrowLeft size={15} />
          Back to shopping bag
        </button>

        <div className="mb-12 flex items-center justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-[0.25em] text-[#888]">
              AUREL / Checkout
            </p>
            <h1 className="mt-4 text-4xl font-light tracking-tight md:text-5xl">
              Complete your order.
            </h1>
          </div>

          <div className="hidden items-center gap-2 text-xs text-[#888] sm:flex">
            <LockKeyhole size={14} />
            Secure checkout
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid gap-16 lg:grid-cols-[1.3fr_0.7fr]">
            <div>
              <section>
                <h2 className="text-xl font-light">Contact information</h2>

                <div className="mt-7 grid gap-5">
                  <label className="text-xs">
                    Full name
                    <input
                      required
                      autoComplete="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your full name"
                      className="mt-2 w-full border border-[#deddd8] bg-transparent px-4 py-4 text-sm outline-none focus:border-[#242424]"
                    />
                  </label>

                  <label className="text-xs">
                    Email address
                    <input
                      required
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="mt-2 w-full border border-[#deddd8] bg-transparent px-4 py-4 text-sm outline-none focus:border-[#242424]"
                    />
                  </label>

                  <label className="text-xs">
                    Phone number
                    <input
                      required
                      type="tel"
                      autoComplete="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+1 000 000 0000"
                      className="mt-2 w-full border border-[#deddd8] bg-transparent px-4 py-4 text-sm outline-none focus:border-[#242424]"
                    />
                  </label>
                </div>
              </section>

              <section className="mt-14 border-t border-[#e5e4e0] pt-10">
                <h2 className="text-xl font-light">Delivery address</h2>

                <div className="mt-7 grid gap-5">
                  <label className="text-xs">
                    Street address
                    <input
                      required
                      autoComplete="street-address"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Street and house number"
                      className="mt-2 w-full border border-[#deddd8] bg-transparent px-4 py-4 text-sm outline-none focus:border-[#242424]"
                    />
                  </label>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <label className="text-xs">
                      City
                      <input
                        required
                        autoComplete="address-level2"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="City"
                        className="mt-2 w-full border border-[#deddd8] bg-transparent px-4 py-4 text-sm outline-none focus:border-[#242424]"
                      />
                    </label>

                    <label className="text-xs">
                      Postal code
                      <input
                        required
                        autoComplete="postal-code"
                        value={postalCode}
                        onChange={(e) => setPostalCode(e.target.value)}
                        placeholder="Postal code"
                        className="mt-2 w-full border border-[#deddd8] bg-transparent px-4 py-4 text-sm outline-none focus:border-[#242424]"
                      />
                    </label>
                  </div>


                <label className="text-xs">
                State / Region
                <input
                    required
                    autoComplete="address-level1"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    placeholder="State or region"
                    className="mt-2 w-full border border-[#deddd8] bg-transparent px-4 py-4 text-sm outline-none focus:border-[#242424]"
                />
                </label>


                  <label className="text-xs">
                    Country
                    <input
                      required
                      autoComplete="country-name"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      placeholder="Country"
                      className="mt-2 w-full border border-[#deddd8] bg-transparent px-4 py-4 text-sm outline-none focus:border-[#242424]"
                    />
                  </label>
                </div>
              </section>

              <section className="mt-14 border-t border-[#e5e4e0] pt-10">
                <h2 className="text-xl font-light">Shipping method</h2>

                <div className="mt-7 grid gap-3">
                  <label className="flex cursor-pointer items-center justify-between border border-[#deddd8] p-5">
                    <span className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="shipping"
                        value="standard"
                        checked={shipping === 'standard'}
                        onChange={(e) => setShipping(e.target.value)}
                      />
                      <span>
                        <span className="block text-sm">Standard delivery</span>
                        <span className="mt-1 block text-xs text-[#888]">
                          Estimated 5–7 business days
                        </span>
                      </span>
                    </span>
                    <span className="text-sm">$12.00</span>
                  </label>

                  <label className="flex cursor-pointer items-center justify-between border border-[#deddd8] p-5">
                    <span className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="shipping"
                        value="express"
                        checked={shipping === 'express'}
                        onChange={(e) => setShipping(e.target.value)}
                      />
                      <span>
                        <span className="block text-sm">Express delivery</span>
                        <span className="mt-1 block text-xs text-[#888]">
                          Estimated 2–3 business days
                        </span>
                      </span>
                    </span>
                    <span className="text-sm">$25.00</span>
                  </label>
                </div>
              </section>
            </div>

            <aside className="h-fit bg-[#efeee9] p-7 md:p-9">
              <h2 className="text-xl font-light">Order summary</h2>

              <div className="mt-8 space-y-6">
                {items.map((item) => (
                  <div key={item.id} className="flex justify-between gap-4">
                    <div>
                      <p className="text-sm">{item.name}</p>
                      <p className="mt-1 text-xs text-[#888]">
                        {item.finish} / Qty {item.quantity}
                      </p>
                    </div>
                    <p className="text-sm">
                      {formatPrice(item.price * item.quantity)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-8 space-y-4 border-t border-[#d9d8d2] pt-6 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#777]">Subtotal</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>

                <div className="flex justify-between">
                  <span className="text-[#777]">Shipping</span>
                  <span>{formatPrice(shippingCost)}</span>
                </div>

                <div className="flex justify-between border-t border-[#d9d8d2] pt-5 text-base">
                  <span>Total</span>
                  <span>{formatPrice(total)}</span>
                </div>
              </div>

             
<button
  type="submit"
  disabled={submitting}
  className="mt-9 w-full bg-[#242424] px-6 py-5 text-xs text-white transition hover:bg-[#444] disabled:cursor-not-allowed disabled:opacity-60"
>
  {submitting
    ? 'Processing order...'
    : `Continue to payment · ${formatPrice(total)}`}
</button>

{submitError && (
  <p className="mt-4 text-center text-xs text-red-600">
    {submitError}
  </p>
)}


              <p className="mt-5 text-center text-[10px] leading-5 text-[#888]">
                This checkout uses a simulated payment provider.
                No real money will be collected.
              </p>
            </aside>
          </div>
        </form>
      </div>
    </main>
  )
}
