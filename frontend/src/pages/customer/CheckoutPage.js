import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import { toast } from 'sonner';

const CheckoutPage = () => {
  const { cart, getTotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    fullName: user?.full_name || '',
    email: user?.email || '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    country: '',
    paymentMethod: 'mock_payment'
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const orderData = {
        items: cart.map(item => ({
          product_id: item.product.id,
          product_name: item.product.name,
          quantity: item.quantity,
          price: item.product.sale_price || item.product.price
        })),
        total_amount: getTotal(),
        shipping_address: {
          full_name: formData.fullName,
          address: formData.address,
          city: formData.city,
          state: formData.state,
          zip_code: formData.zipCode,
          country: formData.country
        },
        payment_method: formData.paymentMethod
      };

      await api.post('/orders', orderData);
      clearCart();
      toast.success('Order placed successfully!');
      navigate('/account');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to place order');
    } finally {
      setLoading(false);
    }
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
        </div>
      </nav>

      {/* Content */}
      <div className="relative z-10 px-6 py-12">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl lg:text-5xl font-bold text-white mb-12" data-testid="page-title">Checkout</h1>

          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Shipping Information */}
            <div className="backdrop-blur-md bg-white/5 rounded-2xl border border-cyan-500/20 p-8">
              <h2 className="text-2xl font-bold text-white mb-6" data-testid="shipping-title">Shipping Information</h2>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="text-gray-300 text-sm mb-2 block">Full Name</label>
                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-black/30 border border-cyan-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500"
                    required
                    data-testid="fullname-input"
                  />
                </div>
                <div>
                  <label className="text-gray-300 text-sm mb-2 block">Email</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-black/30 border border-cyan-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500"
                    required
                    data-testid="email-input"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="text-gray-300 text-sm mb-2 block">Address</label>
                  <input
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-black/30 border border-cyan-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500"
                    required
                    data-testid="address-input"
                  />
                </div>
                <div>
                  <label className="text-gray-300 text-sm mb-2 block">City</label>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-black/30 border border-cyan-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500"
                    required
                    data-testid="city-input"
                  />
                </div>
                <div>
                  <label className="text-gray-300 text-sm mb-2 block">State</label>
                  <input
                    type="text"
                    name="state"
                    value={formData.state}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-black/30 border border-cyan-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500"
                    required
                    data-testid="state-input"
                  />
                </div>
                <div>
                  <label className="text-gray-300 text-sm mb-2 block">ZIP Code</label>
                  <input
                    type="text"
                    name="zipCode"
                    value={formData.zipCode}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-black/30 border border-cyan-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500"
                    required
                    data-testid="zip-input"
                  />
                </div>
                <div>
                  <label className="text-gray-300 text-sm mb-2 block">Country</label>
                  <input
                    type="text"
                    name="country"
                    value={formData.country}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-black/30 border border-cyan-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500"
                    required
                    data-testid="country-input"
                  />
                </div>
              </div>
            </div>

            {/* Payment Method */}
            <div className="backdrop-blur-md bg-white/5 rounded-2xl border border-cyan-500/20 p-8">
              <h2 className="text-2xl font-bold text-white mb-6" data-testid="payment-title">Payment Method</h2>
              <div className="bg-cyan-500/10 border border-cyan-500/30 rounded-lg p-4 text-cyan-400" data-testid="mock-payment-notice">
                Mock Payment (Test Mode)
              </div>
            </div>

            {/* Order Summary */}
            <div className="backdrop-blur-md bg-white/5 rounded-2xl border border-cyan-500/20 p-8">
              <h2 className="text-2xl font-bold text-white mb-6" data-testid="summary-title">Order Summary</h2>
              <div className="space-y-4">
                {cart.map((item) => (
                  <div key={item.product.id} className="flex justify-between text-gray-300" data-testid={`order-item-${item.product.id}`}>
                    <span>{item.product.name} x {item.quantity}</span>
                    <span>${((item.product.sale_price || item.product.price) * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
                <div className="border-t border-cyan-500/20 pt-4 flex justify-between text-white font-bold text-xl">
                  <span>Total</span>
                  <span data-testid="order-total">${getTotal().toFixed(2)}</span>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-gradient-to-r from-cyan-500 to-teal-500 rounded-lg text-white font-semibold hover:shadow-2xl hover:shadow-cyan-500/50 transition-all transform hover:-translate-y-1 disabled:opacity-50"
              data-testid="place-order-button"
            >
              {loading ? 'Processing...' : 'Place Order'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;