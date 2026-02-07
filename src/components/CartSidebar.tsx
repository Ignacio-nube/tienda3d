import { useState } from 'react'
import { useCart } from '../hooks/useCart'

export default function CartSidebar() {
  const {
    items,
    isOpen,
    totalPrice,
    removeItem,
    updateQuantity,
    toggleCart,
    checkout,
  } = useCart()

  const [checkoutMode, setCheckoutMode] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)

  const handleCheckout = async () => {
    if (!name.trim() || !email.trim()) return
    setSubmitting(true)
    const ok = await checkout(name, email)
    setSubmitting(false)
    if (ok) {
      setSuccess(true)
      setCheckoutMode(false)
      setName('')
      setEmail('')
      setTimeout(() => setSuccess(false), 3000)
    }
  }

  return (
    <>
      {isOpen && <div className="cart-overlay" onClick={toggleCart} />}
      <div className={`cart-sidebar ${isOpen ? 'cart-sidebar--open' : ''}`}>
        <div className="cart-sidebar__header">
          <h2>Carrito</h2>
          <button className="cart-sidebar__close" onClick={toggleCart} aria-label="Cerrar carrito">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        {success && (
          <div className="cart-sidebar__success">
            Pedido realizado con exito
          </div>
        )}

        {items.length === 0 ? (
          <div className="cart-sidebar__empty">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.3">
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6" />
            </svg>
            <p>Tu carrito esta vacio</p>
          </div>
        ) : (
          <>
            <div className="cart-sidebar__items">
              {items.map((item) => (
                <div key={item.product_id} className="cart-item">
                  <img
                    src={item.image_url}
                    alt={item.name}
                    className="cart-item__image"
                  />
                  <div className="cart-item__info">
                    <span className="cart-item__name">{item.name}</span>
                    <span className="cart-item__price">
                      ${(item.price * item.quantity).toLocaleString('es-AR')}
                    </span>
                  </div>
                  <div className="cart-item__controls">
                    <button
                      onClick={() => updateQuantity(item.product_id, item.quantity - 1)}
                      className="cart-item__qty-btn"
                    >
                      -
                    </button>
                    <span className="cart-item__qty">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.product_id, item.quantity + 1)}
                      className="cart-item__qty-btn"
                    >
                      +
                    </button>
                    <button
                      onClick={() => removeItem(item.product_id)}
                      className="cart-item__remove"
                      aria-label="Eliminar"
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M18 6L6 18M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="cart-sidebar__footer">
              <div className="cart-sidebar__total">
                <span>Total</span>
                <span className="cart-sidebar__total-price">
                  ${totalPrice.toLocaleString('es-AR')}
                </span>
              </div>

              {checkoutMode ? (
                <div className="cart-sidebar__checkout-form">
                  <input
                    type="text"
                    placeholder="Tu nombre"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="cart-sidebar__input"
                  />
                  <input
                    type="email"
                    placeholder="Tu email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="cart-sidebar__input"
                  />
                  <button
                    className="cart-sidebar__confirm-btn"
                    onClick={handleCheckout}
                    disabled={submitting || !name.trim() || !email.trim()}
                  >
                    {submitting ? 'Procesando...' : 'Confirmar pedido'}
                  </button>
                  <button
                    className="cart-sidebar__cancel-btn"
                    onClick={() => setCheckoutMode(false)}
                  >
                    Cancelar
                  </button>
                </div>
              ) : (
                <button
                  className="cart-sidebar__checkout-btn"
                  onClick={() => setCheckoutMode(true)}
                >
                  Finalizar compra
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </>
  )
}
