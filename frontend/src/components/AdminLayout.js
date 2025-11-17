import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Package, ShoppingCart, Users, FileText, MessageSquare, RotateCcw, LogOut, List } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { toast } from 'sonner';

const AdminLayout = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();

  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', link: '/admin/dashboard' },
    { icon: Package, label: 'Products', link: '/admin/products' },
    { icon: List, label: 'Categories', link: '/admin/categories' },
    { icon: ShoppingCart, label: 'Orders', link: '/admin/orders' },
    { icon: Users, label: 'Customers', link: '/admin/customers' },
    { icon: MessageSquare, label: 'Reviews', link: '/admin/reviews' },
    { icon: RotateCcw, label: 'Returns', link: '/admin/returns' },
    { icon: FileText, label: 'CMS', link: '/admin/cms' }
  ];

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/admin');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black">
      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 min-h-screen bg-gray-900/50 backdrop-blur-md border-r border-gray-800">
          <div className="p-6">
            <Link to="/admin/dashboard" className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-teal-400 bg-clip-text text-transparent" data-testid="admin-logo">
              LUXE Admin
            </Link>
          </div>
          <nav className="px-4 space-y-2">
            {menuItems.map((item, index) => (
              <Link
                key={index}
                to={item.link}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  location.pathname === item.link
                    ? 'bg-cyan-500/20 text-cyan-400'
                    : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                }`}
                data-testid={`admin-nav-${item.label.toLowerCase()}`}
              >
                <item.icon className="w-5 h-5" />
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>
          <div className="absolute bottom-0 w-64 p-4">
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-400 hover:bg-gray-800 hover:text-white transition-colors w-full"
              data-testid="admin-logout-button"
            >
              <LogOut className="w-5 h-5" />
              <span>Logout</span>
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-8">
          {children}
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;