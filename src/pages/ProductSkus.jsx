import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Eye, Search } from 'lucide-react';
import { apiClient } from '../services/api';
import { usePagination } from '../hooks/useApi';
import Table from '../components/Table';
import Modal from '../components/Modal';
import FormField from '../components/FormField';
import Badge from '../components/Badge';

export default function ProductSkus() {
  const [skus, setSkus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [meta, setMeta] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSku, setEditingSku] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const { currentPage, goToPage } = usePagination(1);

  const [formData, setFormData] = useState({
    product_id: '',
    sku_name: '',
    sku_code: '',
    display_name: '',
    mrp: 0,
    selling_price: 0,
    unit_price: 0,
    dimension: '',
    weight: '',
    conversion_factor: 1,
    multiplication_factor: 1,
    uom: 'piece',
    threshold_quantity: 10,
    status: 'active',
    master: false
  });

  useEffect(() => {
    loadSkus();
  }, [currentPage, searchTerm]);

  const loadSkus = async () => {
    try {
      setLoading(true);
      const params = {
        page: currentPage,
        ...(searchTerm && { starts_with: searchTerm })
      };
      const response = await apiClient.getProductSkus(params);
      setSkus(response.data || []);
      setMeta(response.meta);
    } catch (error) {
      console.error('Failed to load SKUs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        product_sku: formData
      };
      
      if (editingSku) {
        await apiClient.updateProductSku(editingSku.id, payload);
      } else {
        await apiClient.createProductSku(payload);
      }
      setIsModalOpen(false);
      resetForm();
      loadSkus();
    } catch (error) {
      console.error('Failed to save SKU:', error);
      alert('Failed to save SKU. Please check all required fields.');
    }
  };

  const handleEdit = (sku) => {
    setEditingSku(sku);
    setFormData({
      product_id: sku.product?.id || '',
      sku_name: sku.sku_name || '',
      sku_code: sku.sku_code || '',
      display_name: sku.display_name || '',
      mrp: sku.mrp || 0,
      selling_price: sku.selling_price || 0,
      unit_price: sku.unit_price || 0,
      dimension: sku.dimension || '',
      weight: sku.weight || '',
      conversion_factor: sku.conversion_factor || 1,
      multiplication_factor: sku.multiplication_factor || 1,
      uom: sku.uom || 'piece',
      threshold_quantity: sku.threshold_quantity || 10,
      status: sku.status || 'active',
      master: sku.master || false
    });
    setIsModalOpen(true);
  };

  const resetForm = () => {
    setFormData({
      product_id: '',
      sku_name: '',
      sku_code: '',
      display_name: '',
      mrp: 0,
      selling_price: 0,
      unit_price: 0,
      dimension: '',
      weight: '',
      conversion_factor: 1,
      multiplication_factor: 1,
      uom: 'piece',
      threshold_quantity: 10,
      status: 'active',
      master: false
    });
    setEditingSku(null);
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const columns = [
    { key: 'id', label: 'ID', width: '80px' },
    { key: 'sku_code', label: 'SKU Code', width: '150px' },
    { key: 'sku_name', label: 'Name', width: '250px' },
    { key: 'display_name', label: 'Display Name', width: '250px' },
    { 
      key: 'mrp', 
      label: 'MRP',
      width: '120px',
      render: (row) => `₹${row.mrp?.toLocaleString() || 0}`
    },
    { 
      key: 'selling_price', 
      label: 'Selling Price',
      width: '120px',
      render: (row) => `₹${row.selling_price?.toLocaleString() || 0}`
    },
    { 
      key: 'status', 
      label: 'Status',
      width: '120px',
      render: (row) => (
        <Badge variant={row.status === 'active' ? 'success' : 'default'}>
          {row.status}
        </Badge>
      )
    },
    {
      key: 'actions',
      label: 'Actions',
      width: '100px',
      render: (row) => (
        <div className="table-actions">
          <Link to={`/product-skus/${row.id}`} className="action-btn">
            <Eye size={16} />
          </Link>
        </div>
      )
    }
  ];

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Product SKUs</h1>
          <p>Manage product variants and stock</p>
        </div>
        <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
          <Plus size={20} />
          New SKU
        </button>
      </div>

      <div className="page-filters">
        <div className="search-box">
          <Search size={20} />
          <input
            type="text"
            placeholder="Search SKUs..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <Table
        columns={columns}
        data={skus}
        loading={loading}
        pagination={meta}
        onPageChange={goToPage}
      />

      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          resetForm();
        }}
        title={editingSku ? 'Edit Product SKU' : 'New Product SKU'}
        size="large"
      >
        <form onSubmit={handleSubmit} className="form">
          <h4 style={{ marginBottom: '16px', color: 'var(--color-text-secondary)' }}>Basic Information</h4>
          
          <FormField
            label="Product ID"
            name="product_id"
            type="number"
            value={formData.product_id}
            onChange={handleInputChange}
            required
            placeholder="Enter product ID"
          />

          <FormField
            label="SKU Name"
            name="sku_name"
            value={formData.sku_name}
            onChange={handleInputChange}
            required
          />

          <FormField
            label="SKU Code"
            name="sku_code"
            value={formData.sku_code}
            onChange={handleInputChange}
            required
          />

          <FormField
            label="Display Name"
            name="display_name"
            value={formData.display_name}
            onChange={handleInputChange}
          />

          <h4 style={{ marginTop: '24px', marginBottom: '16px', color: 'var(--color-text-secondary)' }}>Pricing</h4>

          <div className="form-row">
            <FormField
              label="MRP"
              name="mrp"
              type="number"
              value={formData.mrp}
              onChange={handleInputChange}
              required
            />
            <FormField
              label="Selling Price"
              name="selling_price"
              type="number"
              value={formData.selling_price}
              onChange={handleInputChange}
              required
            />
          </div>

          <FormField
            label="Unit Price"
            name="unit_price"
            type="number"
            value={formData.unit_price}
            onChange={handleInputChange}
          />

          <h4 style={{ marginTop: '24px', marginBottom: '16px', color: 'var(--color-text-secondary)' }}>Physical Details</h4>

          <div className="form-row">
            <FormField
              label="Dimension"
              name="dimension"
              value={formData.dimension}
              onChange={handleInputChange}
              placeholder="e.g., 10x5x3 cm"
            />
            <FormField
              label="Weight"
              name="weight"
              value={formData.weight}
              onChange={handleInputChange}
              placeholder="e.g., 500g"
            />
          </div>

          <div className="form-row">
            <FormField
              label="UOM"
              name="uom"
              value={formData.uom}
              onChange={handleInputChange}
              placeholder="piece, kg, liter, etc."
            />
            <FormField
              label="Threshold Quantity"
              name="threshold_quantity"
              type="number"
              value={formData.threshold_quantity}
              onChange={handleInputChange}
            />
          </div>

          <div className="form-row">
            <FormField
              label="Conversion Factor"
              name="conversion_factor"
              type="number"
              value={formData.conversion_factor}
              onChange={handleInputChange}
            />
            <FormField
              label="Multiplication Factor"
              name="multiplication_factor"
              type="number"
              value={formData.multiplication_factor}
              onChange={handleInputChange}
            />
          </div>

          <div className="form-row">
            <FormField
              label="Status"
              name="status"
              type="select"
              value={formData.status}
              onChange={handleInputChange}
              options={[
                { value: 'active', label: 'Active' },
                { value: 'inactive', label: 'Inactive' }
              ]}
            />
            <FormField
              label="Master SKU"
              name="master"
              type="checkbox"
              value={formData.master}
              onChange={handleInputChange}
            />
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={() => {
              setIsModalOpen(false);
              resetForm();
            }}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {editingSku ? 'Update SKU' : 'Create SKU'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
