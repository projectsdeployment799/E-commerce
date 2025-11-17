import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Package, CreditCard, Truck, Star } from 'lucide-react';
import Lenis from 'lenis';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

const LandingPage = () => {
  const { user } = useAuth();
  const { getItemCount } = useCart();
  const [featuredProducts, setFeaturedProducts] = useState([]);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }

    requestAnimationFrame(raf);

    return () => {
      lenis.destroy();
    };
  }, []);

  useEffect(() => {
    fetchFeaturedProducts();
  }, []);

  const fetchFeaturedProducts = async () => {
    try {
      const response = await api.get('/products?is_featured=true');
      setFeaturedProducts(response.data.slice(0, 4));
    } catch (error) {
      console.error('Error fetching featured products:', error);
    }
  };

  return (
    <div className="min-h-screen w-full relative bg-black">
      {/* Ocean Abyss Background */}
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
            <Link to="/cart" className="relative text-gray-300 hover:text-cyan-400 transition-colors" data-testid="cart-link">
              <ShoppingBag className="w-6 h-6" />
              {getItemCount() > 0 && (
                <span className="absolute -top-2 -right-2 bg-cyan-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center" data-testid="cart-count">
                  {getItemCount()}
                </span>
              )}
            </Link>
            {user ? (
              <Link to="/account" className="text-gray-300 hover:text-cyan-400 transition-colors" data-testid="account-link">Account</Link>
            ) : (
              <Link to="/auth" className="px-6 py-2 bg-gradient-to-r from-cyan-500 to-teal-500 rounded-lg text-white font-semibold hover:shadow-lg hover:shadow-cyan-500/50 transition-all" data-testid="signin-link">
                Sign In
              </Link>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative z-10 px-6 py-24">
        <div className="max-w-7xl mx-auto">
          <div className="text-center space-y-8">
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-white leading-tight" data-testid="hero-title">
              Discover Premium
              <span className="block bg-gradient-to-r from-cyan-400 to-teal-400 bg-clip-text text-transparent">
                Fashion & Style
              </span>
            </h1>
            <p className="text-lg sm:text-xl text-gray-300 max-w-2xl mx-auto" data-testid="hero-subtitle">
              Elevate your wardrobe with our curated collection of luxury fashion pieces
            </p>
            <div className="flex gap-4 justify-center pt-8">
              <Link
                to="/shop"
                className="px-8 py-4 bg-gradient-to-r from-cyan-500 to-teal-500 rounded-lg text-white font-semibold hover:shadow-2xl hover:shadow-cyan-500/50 transition-all transform hover:-translate-y-1"
                data-testid="explore-button"
              >
                Explore Collection
              </Link>
            </div>
          </div>

          {/* Glass Card */}
          <div className="mt-24 backdrop-blur-md bg-white/5 rounded-3xl border border-cyan-500/20 p-8 shadow-2xl" data-testid="hero-card">
            <div className="grid md:grid-cols-4 gap-8">
              <div className="text-center space-y-2">
                <Package className="w-12 h-12 mx-auto text-cyan-400" />
                <h3 className="text-white font-semibold">Free Shipping</h3>
                <p className="text-gray-400 text-sm">On orders over $100</p>
              </div>
              <div className="text-center space-y-2">
                <CreditCard className="w-12 h-12 mx-auto text-cyan-400" />
                <h3 className="text-white font-semibold">Secure Payment</h3>
                <p className="text-gray-400 text-sm">100% secure transactions</p>
              </div>
              <div className="text-center space-y-2">
                <Truck className="w-12 h-12 mx-auto text-cyan-400" />
                <h3 className="text-white font-semibold">Fast Delivery</h3>
                <p className="text-gray-400 text-sm">Express shipping available</p>
              </div>
              <div className="text-center space-y-2">
                <Star className="w-12 h-12 mx-auto text-cyan-400" />
                <h3 className="text-white font-semibold">Premium Quality</h3>
                <p className="text-gray-400 text-sm">Handpicked products</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      {featuredProducts.length > 0 && (
        <section className="relative z-10 px-6 py-24">
          <div className="max-w-7xl mx-auto">
            <h2 className="text-4xl lg:text-5xl font-bold text-white text-center mb-16" data-testid="featured-title">
              Featured Collection
            </h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              {featuredProducts.map((product) => (
                <Link
                  key={product.id}
                  to={`/product/${product.id}`}
                  className="group backdrop-blur-md bg-white/5 rounded-2xl border border-cyan-500/20 overflow-hidden hover:border-cyan-500/50 transition-all transform hover:-translate-y-2"
                  data-testid={`featured-product-${product.id}`}
                >
                  {product.images && product.images[0] && (
                    <div className="aspect-square overflow-hidden">
                      <img
                        src={product.images[0]}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                    </div>
                  )}
                  <div className="p-6 space-y-2">
                    <h3 className="text-white font-semibold text-lg">{product.name}</h3>
                    <div className="flex items-center gap-2">
                      {product.sale_price ? (
                        <>
                          <span className="text-cyan-400 font-bold text-xl">${product.sale_price}</span>
                          <span className="text-gray-500 line-through text-sm">${product.price}</span>
                        </>
                      ) : (
                        <span className="text-cyan-400 font-bold text-xl">${product.price}</span>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="relative z-10 px-6 py-12 border-t border-cyan-500/20">
        <div className="max-w-7xl mx-auto text-center text-gray-400">
          <p>&copy; 2024 LUXE. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;