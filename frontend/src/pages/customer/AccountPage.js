import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Package, LogOut } from 'lucide-react';
import api from '../../utils/api';
import { toast } from 'sonner';

const AccountPage = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await api.get('/orders');
      setOrders(response.data);
    } catch (error) {
      console.error('Error fetching orders:', error);
    }
  };

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/');
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'text-yellow-400',
      processing: 'text-blue-400',
      shipped: 'text-cyan-400',
      delivered: 'text-green-400',
      cancelled: 'text-red-400'
    };
    return colors[status] || 'text-gray-400';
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
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 text-gray-300 hover:text-cyan-400 transition-colors"
              data-testid="logout-button"
            >
              <LogOut className="w-5 h-5" />
              Logout
            </button>
          </div>
        </div>
      </nav>

      {/* Content */}
      <div className="relative z-10 px-6 py-12">
        <div className="max-w-5xl mx-auto">
          <div className="backdrop-blur-md bg-white/5 rounded-2xl border border-cyan-500/20 p-8 mb-12">
            <h1 className="text-3xl font-bold text-white mb-4" data-testid="user-name">Welcome, {user?.full_name}</h1>
            <p className="text-gray-300" data-testid="user-email">{user?.email}</p>
          </div>

          <h2 className="text-2xl font-bold text-white mb-6" data-testid="orders-title">Your Orders</h2>

          {orders.length === 0 ? (
            <div className="text-center py-24 backdrop-blur-md bg-white/5 rounded-2xl border border-cyan-500/20">
              <Package className="w-24 h-24 mx-auto text-gray-600 mb-6" />
              <p className="text-gray-400 text-xl mb-8" data-testid="no-orders-message">You haven't placed any orders yet</p>
              <Link
                to="/shop"
                className="inline-block px-8 py-4 bg-gradient-to-r from-cyan-500 to-teal-500 rounded-lg text-white font-semibold hover:shadow-2xl hover:shadow-cyan-500/50 transition-all"
                data-testid="start-shopping-button"
              >
                Start Shopping
              </Link>
            </div>
          ) : (
            <div className="space-y-6">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="backdrop-blur-md bg-white/5 rounded-2xl border border-cyan-500/20 p-6"
                  data-testid={`order-${order.id}`}
                >
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <p className="text-gray-400 text-sm">Order #{order.id.slice(0, 8)}</p>
                      <p className="text-white font-semibold text-lg">${order.total_amount.toFixed(2)}</p>
                    </div>
                    <span className={`font-semibold uppercase ${getStatusColor(order.status)}`} data-testid={`order-status-${order.id}`}>
                      {order.status}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {order.items.map((item, index) => (
                      <div key={index} className="flex justify-between text-gray-300" data-testid={`order-item-${order.id}-${index}`}>
                        <span>{item.product_name} x {item.quantity}</span>
                        <span>${(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 pt-4 border-t border-cyan-500/20 text-sm text-gray-400">
                    Ordered on {new Date(order.created_at).toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AccountPage;