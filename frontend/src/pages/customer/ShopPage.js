import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Filter } from 'lucide-react';
import api from '../../utils/api';
import { useCart } from '../../context/CartContext';
import Lenis from 'lenis';

const ShopPage = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const { getItemCount } = useCart();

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
    fetchCategories();
    fetchProducts();
  }, [selectedCategory]);

  const fetchCategories = async () => {
    try {
      const response = await api.get('/categories');
      setCategories(response.data);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const fetchProducts = async () => {
    try {
      const url = selectedCategory ? `/products?category_id=${selectedCategory}` : '/products';
      const response = await api.get(url);
      setProducts(response.data);
    } catch (error) {
      console.error('Error fetching products:', error);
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
          <div className="flex items-center gap-6">
            <Link to="/shop" className="text-cyan-400 font-semibold" data-testid="shop-link">Shop</Link>
            <Link to="/cart" className="relative text-gray-300 hover:text-cyan-400 transition-colors" data-testid="cart-link">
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
        <div className="max-w-7xl mx-auto">
          <h1 className="text-4xl lg:text-5xl font-bold text-white mb-12" data-testid="page-title">Shop Collection</h1>

          {/* Filters */}
          <div className="mb-8 flex gap-4 flex-wrap">
            <button
              onClick={() => setSelectedCategory('')}
              className={`px-6 py-2 rounded-lg font-semibold transition-all ${
                !selectedCategory
                  ? 'bg-gradient-to-r from-cyan-500 to-teal-500 text-white'
                  : 'bg-white/5 text-gray-300 hover:text-white border border-cyan-500/20'
              }`}
              data-testid="filter-all"
            >
              All Products
            </button>
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`px-6 py-2 rounded-lg font-semibold transition-all ${
                  selectedCategory === category.id
                    ? 'bg-gradient-to-r from-cyan-500 to-teal-500 text-white'
                    : 'bg-white/5 text-gray-300 hover:text-white border border-cyan-500/20'
                }`}
                data-testid={`filter-${category.slug}`}
              >
                {category.name}
              </button>
            ))}
          </div>

          {/* Products Grid */}
          <div className="grid md:grid-cols-3 lg:grid-cols-4 gap-8">
            {products.map((product) => (
              <Link
                key={product.id}
                to={`/product/${product.id}`}
                className="group backdrop-blur-md bg-white/5 rounded-2xl border border-cyan-500/20 overflow-hidden hover:border-cyan-500/50 transition-all transform hover:-translate-y-2"
                data-testid={`product-${product.id}`}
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
                  <p className="text-gray-400 text-sm line-clamp-2">{product.description}</p>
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

          {products.length === 0 && (
            <div className="text-center py-24">
              <p className="text-gray-400 text-xl" data-testid="no-products">No products found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ShopPage;