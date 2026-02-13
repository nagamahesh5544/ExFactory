import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Edit, Trash2 } from 'lucide-react';
import { apiClient } from '../services/api';
import Badge from '../components/Badge';

export default function CategoryDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [category, setCategory] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCategory();
  }, [id]);

  const loadCategory = async () => {
    try {
      const response = await apiClient.getCategoryById(id, { subcategories: true });
      setCategory(response.data);
    } catch (error) {
      console.error('Failed to load category:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this category?')) {
      try {
        await apiClient.deleteCategory(id);
        navigate('/categories');
      } catch (error) {
        console.error('Failed to delete category:', error);
      }
    }
  };

  if (loading) {
    return <div className="page-loading"><div className="spinner"></div></div>;
  }

  if (!category) {
    return <div className="page-error">Category not found</div>;
  }

  return (
    <div className="page">
      <div className="page-header">
        <div className="header-with-back">
          <Link to="/categories" className="back-btn">
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1>{category.name}</h1>
            <p>Category Details</p>
          </div>
        </div>
        <div className="header-actions">
          <button className="btn btn-secondary">
            <Edit size={20} />
            Edit
          </button>
          <button className="btn btn-danger" onClick={handleDelete}>
            <Trash2 size={20} />
            Delete
          </button>
        </div>
      </div>

      <div className="detail-grid">
        <div className="detail-card">
          <h3>Basic Information</h3>
          <div className="detail-row">
            <span className="detail-label">ID:</span>
            <span className="detail-value">{category.id}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Name:</span>
            <span className="detail-value">{category.name}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Code:</span>
            <span className="detail-value">{category.code || '-'}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Slug:</span>
            <span className="detail-value">{category.slug}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Status:</span>
            <Badge variant={category.status === 'active' ? 'success' : 'default'}>
              {category.status}
            </Badge>
          </div>
          <div className="detail-row">
            <span className="detail-label">Priority:</span>
            <span className="detail-value">{category.priority}</span>
          </div>
        </div>

        <div className="detail-card">
          <h3>Description</h3>
          <p>{category.description || 'No description available'}</p>
        </div>

        {category.parent && (
          <div className="detail-card">
            <h3>Parent Category</h3>
            <p>{category.parent.name || 'None'}</p>
          </div>
        )}
      </div>
    </div>
  );
}
