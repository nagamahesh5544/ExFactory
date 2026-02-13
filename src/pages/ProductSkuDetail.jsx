import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Edit } from 'lucide-react';
import { apiClient } from '../services/api';
import Badge from '../components/Badge';

export default function ProductSkuDetail() {
  const { id } = useParams();
  const [sku, setSku] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSku();
  }, [id]);

  const loadSku = async () => {
    try {
      const response = await apiClient.getProductSkuById(id);
      setSku(response.data);
    } catch (error) {
      console.error('Failed to load SKU:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="page-loading"><div className="spinner"></div></div>;
  }

  if (!sku) {
    return <div className="page-error">SKU not found</div>;
  }

  return (
    <div className="page">
      <div className="page-header">
        <div className="header-with-back">
          <Link to="/product-skus" className="back-btn">
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1>{sku.sku_name}</h1>
            <p>SKU Details</p>
          </div>
        </div>
        <div className="header-actions">
          <button className="btn btn-secondary">
            <Edit size={20} />
            Edit
          </button>
        </div>
      </div>

      <div className="detail-grid">
        <div className="detail-card">
          <h3>Basic Information</h3>
          <div className="detail-row">
            <span className="detail-label">ID:</span>
            <span className="detail-value">{sku.id}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">SKU Code:</span>
            <span className="detail-value">{sku.sku_code}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">SKU Name:</span>
            <span className="detail-value">{sku.sku_name}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Display Name:</span>
            <span className="detail-value">{sku.display_name}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Status:</span>
            <Badge variant={sku.status === 'active' ? 'success' : 'default'}>
              {sku.status}
            </Badge>
          </div>
          <div className="detail-row">
            <span className="detail-label">Master:</span>
            <span className="detail-value">{sku.master ? 'Yes' : 'No'}</span>
          </div>
        </div>

        <div className="detail-card">
          <h3>Pricing</h3>
          <div className="detail-row">
            <span className="detail-label">MRP:</span>
            <span className="detail-value">₹{sku.mrp?.toLocaleString() || 0}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Selling Price:</span>
            <span className="detail-value">₹{sku.selling_price?.toLocaleString() || 0}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Unit Price:</span>
            <span className="detail-value">₹{sku.unit_price?.toLocaleString() || 0}</span>
          </div>
        </div>

        <div className="detail-card">
          <h3>Physical Details</h3>
          <div className="detail-row">
            <span className="detail-label">Dimension:</span>
            <span className="detail-value">{sku.dimension || '-'}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Weight:</span>
            <span className="detail-value">{sku.weight || '-'}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">UOM:</span>
            <span className="detail-value">{sku.uom || '-'}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Threshold Quantity:</span>
            <span className="detail-value">{sku.threshold_quantity || '-'}</span>
          </div>
        </div>

        {sku.option_type_values && sku.option_type_values.length > 0 && (
          <div className="detail-card full-width">
            <h3>Options</h3>
            <div className="options-list">
              {sku.option_type_values.map((option, index) => (
                <div key={index} className="option-item">
                  <span className="option-type">{option.option_type?.presentation}:</span>
                  <Badge>{option.option_value?.presentation}</Badge>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
