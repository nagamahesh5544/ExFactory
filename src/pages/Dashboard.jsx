import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FolderTree, Award, Package, TrendingUp } from 'lucide-react';
import { apiClient } from '../services/api';

export default function Dashboard() {
  const [stats, setStats] = useState({
    categories: 0,
    brands: 0,
    products: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const [categories, brands, products] = await Promise.all([
        apiClient.getCategories({ page: 1 }),
        apiClient.getBrands({ page: 1 }),
        apiClient.getProducts({ page: 1 })
      ]);

      setStats({
        categories: categories.meta?.total_count || 0,
        brands: brands.meta?.total_count || 0,
        products: products.meta?.total_count || 0
      });
    } catch (error) {
      console.error('Failed to load stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: 'Categories',
      value: stats.categories,
      icon: FolderTree,
      color: '#6366f1',
      link: '/categories'
    },
    {
      title: 'Brands',
      value: stats.brands,
      icon: Award,
      color: '#ec4899',
      link: '/brands'
    },
    {
      title: 'Products',
      value: stats.products,
      icon: Package,
      color: '#8b5cf6',
      link: '/products'
    }
  ];

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p>Welcome to ExFactory Admin</p>
        </div>
      </div>

      <div className="stats-grid">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link key={stat.title} to={stat.link} className="stat-card">
              <div className="stat-icon" style={{ backgroundColor: `${stat.color}15` }}>
                <Icon size={24} style={{ color: stat.color }} />
              </div>
              <div className="stat-content">
                <p className="stat-label">{stat.title}</p>
                <h3 className="stat-value">
                  {loading ? '...' : stat.value.toLocaleString()}
                </h3>
              </div>
              <div className="stat-trend">
                <TrendingUp size={16} />
              </div>
            </Link>
          );
        })}
      </div>

      <div className="dashboard-content">
        <div className="welcome-card">
          <h2>Getting Started with ExFactory Admin</h2>
          <p>
            Manage your inventory efficiently with our comprehensive admin panel. 
            Create and organize categories, manage brands, add products, and track SKUs all in one place.
          </p>
          <div className="feature-list">
            <div className="feature-item">
              <FolderTree size={20} />
              <div>
                <h4>Category Management</h4>
                <p>Organize products with hierarchical categories</p>
              </div>
            </div>
            <div className="feature-item">
              <Award size={20} />
              <div>
                <h4>Brand Management</h4>
                <p>Keep track of all your product brands</p>
              </div>
            </div>
            <div className="feature-item">
              <Package size={20} />
              <div>
                <h4>Product Management</h4>
                <p>Create and manage product listings with variants</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
