import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Edit, Trash2, Eye, Search, Filter } from 'lucide-react';
import { apiClient } from '../services/api';
import { usePagination } from '../hooks/useApi';
import Table from '../components/Table';
import Modal from '../components/Modal';
import FormField from '../components/FormField';
import Badge from '../components/Badge';

export default function Brands() {
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [meta, setMeta] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBrand, setEditingBrand] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const { currentPage, goToPage } = usePagination(1);

  const [formData, setFormData] = useState({
    name: '',
    code: '',
    description: '',
    slug: '',
    priority: 1,
    status: 'active',
    image_url: '',
    meta: {
      country: '',
      founded: '',
      website: ''
    }
  });

  useEffect(() => {
    loadBrands();
  }, [currentPage, searchTerm, statusFilter]);

  const loadBrands = async () => {
    try {
      setLoading(true);
      
      // Check if searchTerm is a numeric ID
      const isIdSearch = searchTerm && /^\d+$/.test(searchTerm.trim());
      
      if (isIdSearch) {
        // Search by ID using getBrandById
        try {
          const response = await apiClient.getBrandById(searchTerm.trim());
          setBrands(response.data ? [response.data] : []);
          setMeta({ current_page: 1, total_pages: 1, total_count: 1 });
        } catch (error) {
          console.error('Brand not found:', error);
          setBrands([]);
          setMeta({ current_page: 1, total_pages: 0, total_count: 0 });
        }
      } else {
        // Normal search by name or list all
        const params = {
          page: currentPage,
          ...(searchTerm && { starts_with: searchTerm }),
          ...(statusFilter && { by_status: statusFilter })
        };
        const response = await apiClient.getBrands(params);
        setBrands(response.data || []);
        setMeta(response.meta);
      }
    } catch (error) {
      console.error('Failed to load brands:', error);
      setBrands([]);
      setMeta({ current_page: 1, total_pages: 0, total_count: 0 });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingBrand) {
        await apiClient.updateBrand(editingBrand.id, formData);
      } else {
        await apiClient.createBrand(formData);
      }
      setIsModalOpen(false);
      resetForm();
      loadBrands();
    } catch (error) {
      console.error('Failed to save brand:', error);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this brand?')) {
      try {
        await apiClient.deleteBrand(id);
        loadBrands();
      } catch (error) {
        console.error('Failed to delete brand:', error);
      }
    }
  };

  const handleEdit = (brand) => {
    setEditingBrand(brand);
    setFormData({
      name: brand.name || '',
      code: brand.code || '',
      description: brand.description || '',
      slug: brand.slug || '',
      priority: brand.priority || 1,
      status: brand.status || 'active',
      image_url: brand.image_url || '',
      meta: {
        country: brand.meta?.country || '',
        founded: brand.meta?.founded || '',
        website: brand.meta?.website || ''
      }
    });
    setIsModalOpen(true);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      code: '',
      description: '',
      slug: '',
      priority: 1,
      status: 'active',
      image_url: '',
      meta: {
        country: '',
        founded: '',
        website: ''
      }
    });
    setEditingBrand(null);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleMetaChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      meta: {
        ...prev.meta,
        [name]: value
      }
    }));
  };

  const columns = [
    { key: 'id', label: 'ID', width: '80px' },
    { 
      key: 'image', 
      label: 'Logo',
      width: '80px',
      render: (row) => row.image_url ? (
        <img src={row.image_url} alt={row.name} className="brand-logo" />
      ) : (
        <div className="brand-logo-placeholder">{row.name?.charAt(0)}</div>
      )
    },
    { key: 'name', label: 'Name', width: '200px' },
    { key: 'code', label: 'Code', width: '120px' },
    { 
      key: 'description', 
      label: 'Description',
      render: (row) => row.description || '-'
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
      width: '150px',
      render: (row) => (
        <div className="table-actions">
          <Link to={`/brands/${row.id}`} className="action-btn">
            <Eye size={16} />
          </Link>
          <button onClick={() => handleEdit(row)} className="action-btn">
            <Edit size={16} />
          </button>
          <button onClick={() => handleDelete(row.id)} className="action-btn danger">
            <Trash2 size={16} />
          </button>
        </div>
      )
    }
  ];

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Brands</h1>
          <p>Manage product brands</p>
        </div>
        <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
          <Plus size={20} />
          New Brand
        </button>
      </div>

      <div className="page-filters">
        <div className="search-box">
          <Search size={20} />
          <input
            type="text"
            placeholder="Search by name or ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="filter-group">
          <Filter size={20} />
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>

      <Table
        columns={columns}
        data={brands}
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
        title={editingBrand ? 'Edit Brand' : 'New Brand'}
      >
        <form onSubmit={handleSubmit} className="form">
          <FormField
            label="Name"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            required
          />
          <FormField
            label="Code"
            name="code"
            value={formData.code}
            onChange={handleInputChange}
            required
          />
          <FormField
            label="Slug"
            name="slug"
            value={formData.slug}
            onChange={handleInputChange}
          />
          <FormField
            label="Description"
            name="description"
            type="textarea"
            value={formData.description}
            onChange={handleInputChange}
          />
          <FormField
            label="Image URL"
            name="image_url"
            value={formData.image_url}
            onChange={handleInputChange}
            placeholder="https://example.com/logo.png"
          />

          <h4 style={{ marginTop: '24px', marginBottom: '16px', color: 'var(--color-text-secondary)' }}>Brand Metadata</h4>

          <div className="form-row">
            <FormField
              label="Country"
              name="country"
              value={formData.meta.country}
              onChange={handleMetaChange}
              placeholder="South Korea"
            />
            <FormField
              label="Founded Year"
              name="founded"
              value={formData.meta.founded}
              onChange={handleMetaChange}
              placeholder="1938"
            />
          </div>

          <FormField
            label="Website"
            name="website"
            value={formData.meta.website}
            onChange={handleMetaChange}
            placeholder="www.samsung.com"
          />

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
              label="Priority"
              name="priority"
              type="number"
              value={formData.priority}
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
              {editingBrand ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}