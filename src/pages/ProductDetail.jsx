import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Edit, Trash2 } from 'lucide-react';
import { apiClient } from '../services/api';
import Badge from '../components/Badge';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProduct();
  }, [id]);

  const loadProduct = async () => {
    try {
      const response = await apiClient.getProductById(id);
      setProduct(response.data);
    } catch (error) {
      console.error('Failed to load product:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await apiClient.deleteProduct(id);
        navigate('/products');
      } catch (error) {
        console.error('Failed to delete product:', error);
      }
    }
  };

  if (loading) {
    return <div className="page-loading"><div className="spinner"></div></div>;
  }

  if (!product) {
    return <div className="page-error">Product not found</div>;
  }

  return (
    <div className="page">
      <div className="page-header">
        <div className="header-with-back">
          <Link to="/products" className="back-btn">
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1>{product.name}</h1>
            <p>Product Details</p>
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
            <span className="detail-value">{product.id}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Name:</span>
            <span className="detail-value">{product.name}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Display Name:</span>
            <span className="detail-value">{product.display_name || '-'}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Code:</span>
            <span className="detail-value">{product.code || '-'}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">HSN Code:</span>
            <span className="detail-value">{product.hsn_code || '-'}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Status:</span>
            <Badge variant={product.status === 'active' ? 'success' : 'default'}>
              {product.status}
            </Badge>
          </div>
        </div>

        <div className="detail-card">
          <h3>Pricing & Category</h3>
          <div className="detail-row">
            <span className="detail-label">MRP:</span>
            <span className="detail-value">₹{product.mrp?.toLocaleString() || 0}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Selling Price:</span>
            <span className="detail-value">₹{product.selling_price?.toLocaleString() || 0}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Category:</span>
            <span className="detail-value">{product.category?.name || '-'}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Brand:</span>
            <span className="detail-value">{product.brand?.name || '-'}</span>
          </div>
        </div>

        <div className="detail-card full-width">
          <h3>Description</h3>
          <p>{product.description || 'No description available'}</p>
        </div>

        {product.all_variants && product.all_variants.length > 0 && (
          <div className="detail-card full-width">
            <h3>Variants ({product.all_variants.length})</h3>
            <div className="variants-list">
              {product.all_variants.map((variant) => (
                <div key={variant.id} className="variant-card">
                  <h4>{variant.display_name}</h4>
                  <p className="variant-sku">{variant.sku_code}</p>
                  <div className="variant-price">
                    <span>₹{variant.selling_price?.toLocaleString()}</span>
                    <Badge variant={variant.status === 'active' ? 'success' : 'default'}>
                      {variant.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
