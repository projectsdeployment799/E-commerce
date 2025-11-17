import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { toast } from 'sonner';

const CartPage = () => {
  const { cart, updateQuantity, removeFromCart, getTotal, getItemCount } = useCart();
  const navigate = useNavigate();

  const handleCheckout = () => {
    if (cart.length === 0) {
      toast.error('Your cart is empty');
      return;
    }
    navigate('/checkout');
  };

  return (
    <div className="min-h-screen w-full relative bg-black">
      <div
        className="absolute inset-0 z-0"
        style={{
          background: "radial-gradient(ellipse 80% 60% at 50% 0%, rgba(6, 182, 212, 0.25), transparent 70%), #000000",
        }}
      />

      {/* Navigation */}
      <nav className="relative z-50 px-6 py-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link to="/" className="text-3xl font-bold bg-gradient-to-r from-cyan-400 to-teal-400 bg-clip-text text-transparent" data-testid="logo-link">
            LUXE
          </Link>
          <div className="flex items-center gap-6">
            <Link to="/shop" className="text-gray-300 hover:text-cyan-400 transition-colors" data-testid="shop-link">Shop</Link>
            <Link to="/cart" className="relative text-cyan-400 font-semibold" data-testid="cart-link">
              <ShoppingBag className="w-6 h-6" />
              {getItemCount() > 0 && (
                <span className="absolute -top-2 -right-2 bg-cyan-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center" data-testid="cart-count">
                  {getItemCount()}
                </span>
              )}
            </Link>
          </div>
        </div>
      </nav>

      {/* Content */}
      <div className="relative z-10 px-6 py-12">
        <div className="max-w-5xl mx-auto">
          <h1 className="text-4xl lg:text-5xl font-bold text-white mb-12" data-testid="page-title">Shopping Cart</h1>

          {cart.length === 0 ? (
            <div className="text-center py-24">
              <ShoppingBag className="w-24 h-24 mx-auto text-gray-600 mb-6" />
              <p className="text-gray-400 text-xl mb-8" data-testid="empty-cart-message">Your cart is empty</p>
              <Link
                to="/shop"
                className="inline-block px-8 py-4 bg-gradient-to-r from-cyan-500 to-teal-500 rounded-lg text-white font-semibold hover:shadow-2xl hover:shadow-cyan-500/50 transition-all"
                data-testid="continue-shopping-button"
              >
                Continue Shopping
              </Link>
            </div>
          ) : (
            <div className="grid lg:grid-cols-3 gap-8">
              {/* Cart Items */}
              <div className="lg:col-span-2 space-y-4">
                {cart.map((item) => {
                  const price = item.product.sale_price || item.product.price;
                  return (
                    <div
                      key={item.product.id}
                      className="backdrop-blur-md bg-white/5 rounded-2xl border border-cyan-500/20 p-6"
                      data-testid={`cart-item-${item.product.id}`}
                    >
                      <div className="flex gap-6">
                        {item.product.images && item.product.images[0] && (
                          <div className="w-24 h-24 rounded-lg overflow-hidden flex-shrink-0">
                            <img
                              src={item.product.images[0]}
                              alt={item.product.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}
                        <div className="flex-1">
                          <h3 className="text-white font-semibold text-lg mb-2">{item.product.name}</h3>
                          <p className="text-cyan-400 font-bold text-xl mb-4">${price}</p>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3 backdrop-blur-md bg-white/5 rounded-lg border border-cyan-500/20 p-2">
                              <button
                                onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                                className="text-white hover:text-cyan-400 transition-colors"
                                data-testid={`decrease-quantity-${item.product.id}`}
                              >
                                <Minus className="w-4 h-4" />
                              </button>
                              <span className="text-white font-semibold w-8 text-center" data-testid={`quantity-${item.product.id}`}>{item.quantity}</span>
                              <button
                                onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                                className="text-white hover:text-cyan-400 transition-colors"
                                data-testid={`increase-quantity-${item.product.id}`}
                              >
                                <Plus className="w-4 h-4" />
                              </button>
                            </div>
                            <button
                              onClick={() => {
                                removeFromCart(item.product.id);
                                toast.success('Item removed from cart');
                              }}
                              className="text-red-400 hover:text-red-300 transition-colors"
                              data-testid={`remove-item-${item.product.id}`}
                            >
                              <Trash2 className="w-5 h-5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Order Summary */}
              <div className="lg:col-span-1">
                <div className="backdrop-blur-md bg-white/5 rounded-2xl border border-cyan-500/20 p-6 sticky top-6">
                  <h2 className="text-2xl font-bold text-white mb-6" data-testid="order-summary-title">Order Summary</h2>
                  <div className="space-y-4 mb-6">
                    <div className="flex justify-between text-gray-300">
                      <span>Subtotal</span>
                      <span data-testid="subtotal">${getTotal().toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-gray-300">
                      <span>Shipping</span>
                      <span className="text-green-400">Free</span>
                    </div>
                    <div className="border-t border-cyan-500/20 pt-4 flex justify-between text-white font-bold text-xl">
                      <span>Total</span>
                      <span data-testid="total">${getTotal().toFixed(2)}</span>
                    </div>
                  </div>
                  <button
                    onClick={handleCheckout}
                    className="w-full py-4 bg-gradient-to-r from-cyan-500 to-teal-500 rounded-lg text-white font-semibold hover:shadow-2xl hover:shadow-cyan-500/50 transition-all transform hover:-translate-y-1"
                    data-testid="checkout-button"
                  >
                    Proceed to Checkout
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CartPage;