import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Edit, Trash2, Eye, Search, Filter } from 'lucide-react';
import { apiClient } from '../services/api';
import { usePagination } from '../hooks/useApi';
import Table from '../components/Table';
import Modal from '../components/Modal';
import FormField from '../components/FormField';
import Badge from '../components/Badge';

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [meta, setMeta] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const { currentPage, goToPage } = usePagination(1);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    status: 'active',
    parent_id: null,
    title: '',
    priority: 1,
    meta: {
      seo_title: '',
      seo_description: '',
      banner_color: ''
    }
  });

  useEffect(() => {
    loadCategories();
  }, [currentPage, searchTerm, statusFilter]);

  const loadCategories = async () => {
    try {
      setLoading(true);
      
      // Check if searchTerm is a numeric ID
      const isIdSearch = searchTerm && /^\d+$/.test(searchTerm.trim());
      
      if (isIdSearch) {
        // Search by ID using getCategoryById
        try {
          const response = await apiClient.getCategoryById(searchTerm.trim());
          setCategories(response.data ? [response.data] : []);
          setMeta({ current_page: 1, total_pages: 1, total_count: 1 });
        } catch (error) {
          console.error('Category not found:', error);
          setCategories([]);
          setMeta({ current_page: 1, total_pages: 0, total_count: 0 });
        }
      } else {
        // Normal search by name or list all
        const params = {
          page: currentPage,
          ...(searchTerm && { starts_with: searchTerm }),
          ...(statusFilter && { by_status: statusFilter })
        };
        const response = await apiClient.getCategories(params);
        setCategories(response.data || []);
        setMeta(response.meta);
      }
    } catch (error) {
      console.error('Failed to load categories:', error);
      setCategories([]);
      setMeta({ current_page: 1, total_pages: 0, total_count: 0 });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingCategory) {
        await apiClient.updateCategory(editingCategory.id, formData);
      } else {
        await apiClient.createCategory(formData);
      }
      setIsModalOpen(false);
      resetForm();
      loadCategories();
    } catch (error) {
      console.error('Failed to save category:', error);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this category?')) {
      try {
        await apiClient.deleteCategory(id);
        loadCategories();
      } catch (error) {
        console.error('Failed to delete category:', error);
      }
    }
  };

  const handleEdit = (category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name || '',
      description: category.description || '',
      status: category.status || 'active',
      parent_id: category.parent_id || null,
      title: category.title || '',
      priority: category.priority || 1,
      meta: {
        seo_title: category.meta?.seo_title || '',
        seo_description: category.meta?.seo_description || '',
        banner_color: category.meta?.banner_color || ''
      }
    });
    setIsModalOpen(true);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      status: 'active',
      parent_id: null,
      title: '',
      priority: 1,
      meta: {
        seo_title: '',
        seo_description: '',
        banner_color: ''
      }
    });
    setEditingCategory(null);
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
    { key: 'name', label: 'Name', width: '200px' },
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
      key: 'priority', 
      label: 'Priority',
      width: '100px'
    },
    {
      key: 'actions',
      label: 'Actions',
      width: '150px',
      render: (row) => (
        <div className="table-actions">
          <Link to={`/categories/${row.id}`} className="action-btn">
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
          <h1>Categories</h1>
          <p>Manage product categories</p>
        </div>
        <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
          <Plus size={20} />
          New Category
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
        data={categories}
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
        title={editingCategory ? 'Edit Category' : 'New Category'}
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
            label="Description"
            name="description"
            type="textarea"
            value={formData.description}
            onChange={handleInputChange}
          />
          <FormField
            label="Title"
            name="title"
            value={formData.title}
            onChange={handleInputChange}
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

          <h4 style={{ marginTop: '24px', marginBottom: '16px', color: 'var(--color-text-secondary)' }}>SEO & Metadata *</h4>

          <FormField
            label="SEO Title"
            name="seo_title"
            value={formData.meta.seo_title}
            onChange={handleMetaChange}
            required
            placeholder="Buy Mobile Phones Online"
          />

          <FormField
            label="SEO Description"
            name="seo_description"
            type="textarea"
            value={formData.meta.seo_description}
            onChange={handleMetaChange}
            required
            rows={3}
            placeholder="Best mobile phones at great prices"
          />

          <FormField
            label="Banner Color"
            name="banner_color"
            value={formData.meta.banner_color}
            onChange={handleMetaChange}
            placeholder="#FF5722"
          />

          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={() => {
              setIsModalOpen(false);
              resetForm();
            }}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {editingCategory ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}