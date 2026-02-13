import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Edit, Trash2 } from 'lucide-react';
import { apiClient } from '../services/api';
import Badge from '../components/Badge';

export default function BrandDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [brand, setBrand] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBrand();
  }, [id]);

  const loadBrand = async () => {
    try {
      const response = await apiClient.getBrandById(id);
      setBrand(response.data);
    } catch (error) {
      console.error('Failed to load brand:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this brand?')) {
      try {
        await apiClient.deleteBrand(id);
        navigate('/brands');
      } catch (error) {
        console.error('Failed to delete brand:', error);
      }
    }
  };

  if (loading) {
    return <div className="page-loading"><div className="spinner"></div></div>;
  }

  if (!brand) {
    return <div className="page-error">Brand not found</div>;
  }

  return (
    <div className="page">
      <div className="page-header">
        <div className="header-with-back">
          <Link to="/brands" className="back-btn">
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1>{brand.name}</h1>
            <p>Brand Details</p>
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
          {brand.image_url && (
            <div className="brand-detail-image">
              <img src={brand.image_url} alt={brand.name} />
            </div>
          )}
          <h3>Basic Information</h3>
          <div className="detail-row">
            <span className="detail-label">ID:</span>
            <span className="detail-value">{brand.id}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Name:</span>
            <span className="detail-value">{brand.name}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Code:</span>
            <span className="detail-value">{brand.code}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Slug:</span>
            <span className="detail-value">{brand.slug}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Status:</span>
            <Badge variant={brand.status === 'active' ? 'success' : 'default'}>
              {brand.status}
            </Badge>
          </div>
          <div className="detail-row">
            <span className="detail-label">Priority:</span>
            <span className="detail-value">{brand.priority}</span>
          </div>
        </div>

        <div className="detail-card">
          <h3>Description</h3>
          <p>{brand.description || 'No description available'}</p>
        </div>
      </div>
    </div>
  );
}
