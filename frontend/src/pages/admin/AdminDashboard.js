import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { LayoutDashboard, Package, ShoppingCart, Users, FileText, MessageSquare, RotateCcw } from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import api from '../../utils/api';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalOrders: 0,
    totalCustomers: 0,
    pendingReviews: 0
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [products, orders, customers, reviews] = await Promise.all([
        api.get('/products'),
        api.get('/orders'),
        api.get('/customers'),
        api.get('/reviews?is_approved=false')
      ]);

      setStats({
        totalProducts: products.data.length,
        totalOrders: orders.data.length,
        totalCustomers: customers.data.length,
        pendingReviews: reviews.data.length
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const menuItems = [
    { icon: Package, label: 'Products', link: '/admin/products', count: stats.totalProducts },
    { icon: ShoppingCart, label: 'Orders', link: '/admin/orders', count: stats.totalOrders },
    { icon: Users, label: 'Customers', link: '/admin/customers', count: stats.totalCustomers },
    { icon: LayoutDashboard, label: 'Categories', link: '/admin/categories' },
    { icon: MessageSquare, label: 'Reviews', link: '/admin/reviews', count: stats.pendingReviews },
    { icon: RotateCcw, label: 'Returns', link: '/admin/returns' },
    { icon: FileText, label: 'CMS', link: '/admin/cms' }
  ];

  return (
    <AdminLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2" data-testid="dashboard-title">Dashboard</h1>
          <p className="text-gray-400">Manage your e-commerce store</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {menuItems.map((item, index) => (
            <Link
              key={index}
              to={item.link}
              className="bg-gray-800/50 backdrop-blur-md rounded-xl border border-gray-700 p-6 hover:border-cyan-500/50 transition-all transform hover:-translate-y-1"
              data-testid={`dashboard-${item.label.toLowerCase()}-card`}
            >
              <item.icon className="w-8 h-8 text-cyan-400 mb-4" />
              <h3 className="text-white font-semibold text-lg mb-1">{item.label}</h3>
              {item.count !== undefined && (
                <p className="text-gray-400 text-2xl font-bold">{item.count}</p>
              )}
            </Link>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;