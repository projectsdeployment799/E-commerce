import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Minus, Plus, Star } from 'lucide-react';
import api from '../../utils/api';
import { useCart } from '../../context/CartContext';
import { toast } from 'sonner';
import Lenis from 'lenis';

const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [reviews, setReviews] = useState([]);
  const { addToCart, getItemCount } = useCart();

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
    fetchProduct();
    fetchReviews();
  }, [id]);

  const fetchProduct = async () => {
    try {
      const response = await api.get(`/products/${id}`);
      setProduct(response.data);
    } catch (error) {
      console.error('Error fetching product:', error);
      toast.error('Product not found');
      navigate('/shop');
    }
  };

  const fetchReviews = async () => {
    try {
      const response = await api.get(`/reviews?product_id=${id}&is_approved=true`);
      setReviews(response.data);
    } catch (error) {
      console.error('Error fetching reviews:', error);
    }
  };

  const handleAddToCart = () => {
    if (product) {
      addToCart(product, quantity);
      toast.success('Added to cart!');
    }
  };

  if (!product) {
    return (
      <div className="min-h-screen w-full bg-black flex items-center justify-center">
        <p className="text-white">Loading...</p>
      </div>
    );
  }

  const currentPrice = product.sale_price || product.price;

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
          <div className="grid md:grid-cols-2 gap-12">
            {/* Images */}
            <div className="space-y-4">
              <div className="backdrop-blur-md bg-white/5 rounded-2xl border border-cyan-500/20 overflow-hidden aspect-square">
                {product.images && product.images[selectedImage] && (
                  <img
                    src={product.images[selectedImage]}
                    alt={product.name}
                    className="w-full h-full object-cover"
                    data-testid="product-main-image"
                  />
                )}
              </div>
              {product.images && product.images.length > 1 && (
                <div className="grid grid-cols-4 gap-4">
                  {product.images.map((image, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedImage(index)}
                      className={`backdrop-blur-md bg-white/5 rounded-lg border overflow-hidden aspect-square ${
                        selectedImage === index ? 'border-cyan-500' : 'border-cyan-500/20'
                      }`}
                      data-testid={`product-thumbnail-${index}`}
                    >
                      <img src={image} alt={`${product.name} ${index + 1}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Details */}
            <div className="space-y-6">
              <h1 className="text-4xl font-bold text-white" data-testid="product-name">{product.name}</h1>
              
              <div className="flex items-center gap-4">
                {product.sale_price ? (
                  <>
                    <span className="text-4xl font-bold text-cyan-400" data-testid="product-sale-price">${product.sale_price}</span>
                    <span className="text-2xl text-gray-500 line-through" data-testid="product-original-price">${product.price}</span>
                  </>
                ) : (
                  <span className="text-4xl font-bold text-cyan-400" data-testid="product-price">${product.price}</span>
                )}
              </div>

              <p className="text-gray-300 text-lg" data-testid="product-description">{product.description}</p>

              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <span className="text-gray-300">Quantity:</span>
                  <div className="flex items-center gap-3 backdrop-blur-md bg-white/5 rounded-lg border border-cyan-500/20 p-2">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="text-white hover:text-cyan-400 transition-colors"
                      data-testid="decrease-quantity"
                    >
                      <Minus className="w-5 h-5" />
                    </button>
                    <span className="text-white font-semibold w-12 text-center" data-testid="quantity-display">{quantity}</span>
                    <button
                      onClick={() => setQuantity(quantity + 1)}
                      className="text-white hover:text-cyan-400 transition-colors"
                      data-testid="increase-quantity"
                    >
                      <Plus className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                <button
                  onClick={handleAddToCart}
                  className="w-full py-4 bg-gradient-to-r from-cyan-500 to-teal-500 rounded-lg text-white font-semibold hover:shadow-2xl hover:shadow-cyan-500/50 transition-all transform hover:-translate-y-1"
                  data-testid="add-to-cart-button"
                >
                  Add to Cart
                </button>
              </div>

              {product.stock > 0 ? (
                <p className="text-green-400" data-testid="stock-status">In Stock ({product.stock} available)</p>
              ) : (
                <p className="text-red-400" data-testid="stock-status">Out of Stock</p>
              )}
            </div>
          </div>

          {/* Reviews */}
          {reviews.length > 0 && (
            <div className="mt-24">
              <h2 className="text-3xl font-bold text-white mb-8" data-testid="reviews-title">Customer Reviews</h2>
              <div className="space-y-6">
                {reviews.map((review) => (
                  <div key={review.id} className="backdrop-blur-md bg-white/5 rounded-2xl border border-cyan-500/20 p-6" data-testid={`review-${review.id}`}>
                    <div className="flex items-center gap-2 mb-2">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-5 h-5 ${
                            i < review.rating ? 'text-cyan-400 fill-cyan-400' : 'text-gray-600'
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-gray-300">{review.comment}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductDetailPage;