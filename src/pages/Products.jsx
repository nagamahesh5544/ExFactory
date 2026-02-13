import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Edit, Trash2, Eye, Search, Filter } from 'lucide-react';
import { apiClient } from '../services/api';
import { usePagination } from '../hooks/useApi';
import Table from '../components/Table';
import Modal from '../components/Modal';
import FormField from '../components/FormField';
import Badge from '../components/Badge';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [meta, setMeta] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const { currentPage, goToPage } = usePagination(1);

  const [formData, setFormData] = useState({
    description: '',
    hsn_code: '',
    min_order_quantity: 1,
    max_order_quantity: 100,
    multiplication_order_quantity: 1,
    status: 'active',
    product_type: 'simple',
    category_id: '',
    brand_id: '',
    taxable: true,
    tax_type_id: 1,
    returnable: true,
    tracking_type: 'none',
    selection_type: 'fifo',
    requires_inventory: true,
    tags: '',
    products: [{
      name: '',
      display_name: '',
      product_properties: [{
        property_name: '',
        property_value: ''
      }]
    }],
    product_contents: [{
      content_type: '',
      content_value: ''
    }],
    product_media: [{
      media_url: '',
      media_type: 'image',
      active: true,
      sequence: 1
    }],
    // Options that will generate SKUs
    option_type_values: [{
      option_type: '',
      option_value: ''
    }],
    // Common SKU fields (applied to all generated SKUs)
    sku_template: {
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
      media_url: '',
      media_type: 'image',
      media_active: true,
      media_sequence: 1
    }
  });

  useEffect(() => {
    loadProducts();
  }, [currentPage, searchTerm, statusFilter]);

  useEffect(() => {
    loadCategoriesAndBrands();
  }, []);

  const loadCategoriesAndBrands = async () => {
    try {
      const [categoriesResponse, brandsResponse] = await Promise.all([
        apiClient.getCategories({ only_names: true }),
        apiClient.getBrands({ only_names: true })
      ]);
      setCategories(categoriesResponse.data || []);
      setBrands(brandsResponse.data || []);
    } catch (error) {
      console.error('Failed to load categories/brands:', error);
    }
  };

  const loadProducts = async () => {
    try {
      setLoading(true);
      
      // Check if searchTerm is a numeric ID
      const isIdSearch = searchTerm && /^\d+$/.test(searchTerm.trim());
      
      if (isIdSearch) {
        // Search by ID using getProductById
        try {
          const response = await apiClient.getProductById(searchTerm.trim());
          setProducts(response.data ? [response.data] : []);
          setMeta({ current_page: 1, total_pages: 1, total_count: 1 });
        } catch (error) {
          console.error('Product not found:', error);
          setProducts([]);
          setMeta({ current_page: 1, total_pages: 0, total_count: 0 });
        }
      } else {
        // Normal search by name or list all
        const params = {
          page: currentPage,
          ...(searchTerm && { starts_with: searchTerm }),
          ...(statusFilter && { status: statusFilter })
        };
        const response = await apiClient.getProducts(params);
        setProducts(response.data || []);
        setMeta(response.meta);
      }
    } catch (error) {
      console.error('Failed to load products:', error);
      setProducts([]);
      setMeta({ current_page: 1, total_pages: 0, total_count: 0 });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate unique product name
    const productName = formData.products[0].name.trim();
    if (!productName) {
      alert('Product name is required');
      return;
    }
    
    // Check if product name already exists (only for new products, not editing)
    if (!editingProduct) {
      const isDuplicate = products.some(
        p => p.name.toLowerCase() === productName.toLowerCase()
      );
      
      if (isDuplicate) {
        alert(`Product name "${productName}" already exists. Please use a unique name.`);
        return;
      }
    }
    
    // Validate category_id
    if (!formData.category_id) {
      alert('Please select a category');
      return;
    }
    
    // Validate brand_id
    if (!formData.brand_id) {
      alert('Please select a brand');
      return;
    }
    
    try {
      // Generate SKUs from options
      const generatedSkus = generateSkus();
      
      if (generatedSkus.length === 0) {
        alert('Please add at least one option to generate SKUs');
        return;
      }

      const payload = {
        product: {
          ...formData,
          tags: formData.tags ? formData.tags.split(',').map(t => t.trim()) : [],
          products: [{
            ...formData.products[0],
            product_skus: generatedSkus
          }],
          product_contents: formData.product_contents.filter(c => c.content_type && c.content_value),
          product_media: formData.product_media.filter(m => m.media_url)
        }
      };
      
      // Remove temporary fields
      delete payload.product.option_type_values;
      delete payload.product.sku_template;
      
      if (editingProduct) {
        await apiClient.updateProduct(editingProduct.id, payload);
      } else {
        await apiClient.createProduct(payload);
      }
      setIsModalOpen(false);
      resetForm();
      loadProducts();
    } catch (error) {
      console.error('Failed to save product:', error);
      alert('Failed to save product. Please check all required fields.');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await apiClient.deleteProduct(id);
        loadProducts();
      } catch (error) {
        console.error('Failed to delete product:', error);
      }
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData({
      description: product.description || '',
      hsn_code: product.hsn_code || '',
      min_order_quantity: product.min_order_quantity || 1,
      max_order_quantity: product.max_order_quantity || 100,
      multiplication_order_quantity: product.multiplication_order_quantity || 1,
      status: product.status || 'active',
      product_type: product.product_type || 'simple',
      category_id: product.category_id || '',
      brand_id: product.brand_id || '',
      taxable: product.taxable !== undefined ? product.taxable : true,
      tax_type_id: product.tax_type_id || 1,
      returnable: product.returnable !== undefined ? product.returnable : true,
      tracking_type: product.tracking_type || 'none',
      selection_type: product.selection_type || 'fifo',
      requires_inventory: product.requires_inventory !== undefined ? product.requires_inventory : true,
      tags: product.tags ? product.tags.join(', ') : '',
      products: [{
        name: product.name || '',
        display_name: product.display_name || '',
        product_properties: product.product_properties && product.product_properties.length > 0 
          ? [{
              property_name: product.product_properties[0].property_type?.name || '',
              property_value: product.product_properties[0].property_value?.name || ''
            }]
          : [{
              property_name: '',
              property_value: ''
            }],
        product_skus: [{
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
          master: true,
          option_type_values: [{
            option_type: '',
            option_value: ''
          }],
          sku_media: [{
            media_url: '',
            media_type: 'image',
            active: true,
            sequence: 1
          }]
        }]
      }]
    });
    setIsModalOpen(true);
  };

  const resetForm = () => {
    setFormData({
      description: '',
      hsn_code: '',
      min_order_quantity: 1,
      max_order_quantity: 100,
      multiplication_order_quantity: 1,
      status: 'active',
      product_type: 'simple',
      category_id: '',
      brand_id: '',
      taxable: true,
      tax_type_id: 1,
      returnable: true,
      tracking_type: 'none',
      selection_type: 'fifo',
      requires_inventory: true,
      tags: '',
      products: [{
        name: '',
        display_name: '',
        product_properties: [{
          property_name: '',
          property_value: ''
        }]
      }],
      product_contents: [{
        content_type: '',
        content_value: ''
      }],
      product_media: [{
        media_url: '',
        media_type: 'image',
        active: true,
        sequence: 1
      }],
      option_type_values: [{
        option_type: '',
        option_value: ''
      }],
      sku_template: {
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
        media_url: '',
        media_type: 'image',
        media_active: true,
        media_sequence: 1
      }
    });
    setEditingProduct(null);
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleProductChange = (e, field) => {
    const { value } = e.target;
    setFormData(prev => ({
      ...prev,
      products: [{
        ...prev.products[0],
        [field]: value
      }]
    }));
  };

  const handleSkuChange = (e, field) => {
    const { value } = e.target;
    setFormData(prev => ({
      ...prev,
      products: [{
        ...prev.products[0],
        product_skus: [{
          ...prev.products[0].product_skus[0],
          [field]: value
        }]
      }]
    }));
  };

  const handlePropertyChange = (e, field) => {
    const { value } = e.target;
    setFormData(prev => ({
      ...prev,
      products: [{
        ...prev.products[0],
        product_properties: [{
          ...prev.products[0].product_properties[0],
          [field]: value
        }]
      }]
    }));
  };

  const handleContentChange = (index, e, field) => {
    const { value } = e.target;
    setFormData(prev => {
      const newContents = [...prev.product_contents];
      newContents[index] = {
        ...newContents[index],
        [field]: value
      };
      return { ...prev, product_contents: newContents };
    });
  };

  const handleMediaChange = (index, e, field) => {
    const { value, type, checked } = e.target;
    setFormData(prev => {
      const newMedia = [...prev.product_media];
      newMedia[index] = {
        ...newMedia[index],
        [field]: type === 'checkbox' ? checked : value
      };
      return { ...prev, product_media: newMedia };
    });
  };

  const handleOptionChange = (index, e, field) => {
    const { value } = e.target;
    setFormData(prev => {
      const newOptions = [...prev.option_type_values];
      newOptions[index] = {
        ...newOptions[index],
        [field]: value
      };
      return { ...prev, option_type_values: newOptions };
    });
  };

  const addOption = () => {
    setFormData(prev => ({
      ...prev,
      option_type_values: [
        ...prev.option_type_values,
        { option_type: '', option_value: '' }
      ]
    }));
  };

  const removeOption = (index) => {
    if (formData.option_type_values.length === 1) {
      alert('At least one option is required');
      return;
    }
    setFormData(prev => ({
      ...prev,
      option_type_values: prev.option_type_values.filter((_, i) => i !== index)
    }));
  };

  const handleSkuTemplateChange = (e, field) => {
    const { value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      sku_template: {
        ...prev.sku_template,
        [field]: type === 'checkbox' ? checked : value
      }
    }));
  };

  // Generate SKUs based on option combinations
  const generateSkus = () => {
    const { option_type_values, sku_template, products } = formData;
    const baseName = products[0].name;
    const baseCode = baseName.replace(/\s+/g, '-').toUpperCase();

    // Group options by type
    const optionsByType = {};
    option_type_values.forEach(opt => {
      if (!opt.option_type || !opt.option_value) return;
      if (!optionsByType[opt.option_type]) {
        optionsByType[opt.option_type] = [];
      }
      optionsByType[opt.option_type].push(opt.option_value);
    });

    const optionTypes = Object.keys(optionsByType);
    
    // Generate all combinations
    const generateCombinations = (types, index = 0, current = {}) => {
      if (index === types.length) {
        return [current];
      }
      
      const type = types[index];
      const values = optionsByType[type];
      const combinations = [];
      
      values.forEach(value => {
        const newCurrent = { ...current, [type]: value };
        combinations.push(...generateCombinations(types, index + 1, newCurrent));
      });
      
      return combinations;
    };

    const combinations = generateCombinations(optionTypes);
    
    // Create SKU for each combination
    const skus = combinations.map((combo, idx) => {
      const optionValues = Object.values(combo);
      const optionStr = optionValues.join(' ');
      
      return {
        sku_name: `${baseName} ${optionStr}`,
        sku_code: `${baseCode}-${optionValues.join('-').toUpperCase()}`,
        display_name: `${baseName} ${optionStr} ${products[0].product_properties[0].property_value}`,
        mrp: sku_template.mrp,
        selling_price: sku_template.selling_price,
        unit_price: sku_template.unit_price,
        dimension: sku_template.dimension,
        weight: sku_template.weight,
        conversion_factor: sku_template.conversion_factor,
        multiplication_factor: sku_template.multiplication_factor,
        uom: sku_template.uom,
        threshold_quantity: sku_template.threshold_quantity,
        status: sku_template.status,
        master: idx === 0,
        option_type_values: Object.entries(combo).map(([type, value]) => ({
          option_type: type,
          option_value: value
        })),
        sku_media: [{
          media_url: sku_template.media_url,
          media_type: sku_template.media_type,
          active: sku_template.media_active,
          sequence: sku_template.media_sequence
        }]
      };
    });

    return skus;
  };

  const previewSkus = () => {
    try {
      const skus = generateSkus();
      return skus;
    } catch (error) {
      console.error('Error generating SKUs:', error);
      return [];
    }
  };

  const columns = [
    { key: 'id', label: 'ID', width: '80px' },
    { key: 'name', label: 'Name', width: '250px' },
    { 
      key: 'hsn_code', 
      label: 'HSN Code',
      width: '120px',
      render: (row) => row.hsn_code || '-'
    },
    { 
      key: 'product_type', 
      label: 'Type',
      width: '120px',
      render: (row) => (
        <Badge variant={row.product_type === 'configurable' ? 'primary' : 'default'}>
          {row.product_type}
        </Badge>
      )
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
      key: 'taxable', 
      label: 'Taxable',
      width: '100px',
      render: (row) => row.taxable ? 'Yes' : 'No'
    },
    {
      key: 'actions',
      label: 'Actions',
      width: '150px',
      render: (row) => (
        <div className="table-actions">
          <Link to={`/products/${row.id}`} className="action-btn">
            <Eye size={16} />
          </Link>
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
          <h1>Products</h1>
          <p>Manage your product catalog</p>
        </div>
        <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
          <Plus size={20} />
          New Product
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
        data={products}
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
        title={editingProduct ? 'Edit Product' : 'New Product'}
        size="large"
      >
        <form onSubmit={handleSubmit} className="form">
          <h4 style={{ marginBottom: '16px', color: 'var(--color-text-secondary)' }}>Basic Product Information</h4>
          
          <FormField
            label="Product Name"
            name="product_name"
            value={formData.products[0].name}
            onChange={(e) => handleProductChange(e, 'name')}
            required
          />

          <FormField
            label="Display Name"
            name="display_name"
            value={formData.products[0].display_name}
            onChange={(e) => handleProductChange(e, 'display_name')}
          />

          <FormField
            label="Description"
            name="description"
            type="textarea"
            value={formData.description}
            onChange={handleInputChange}
            rows={3}
          />

          <div className="form-row">
            <FormField
              label="HSN Code"
              name="hsn_code"
              value={formData.hsn_code}
              onChange={handleInputChange}
            />
            <FormField
              label="Product Type"
              name="product_type"
              type="select"
              value={formData.product_type}
              onChange={handleInputChange}
              options={[
                {value:'goods', label:'Goods'},
                { value: 'simple', label: 'Simple' },
                { value: 'configurable', label: 'Configurable' }
              ]}
            />
          </div>

          <div className="form-row">
            <FormField
              label="Category"
              name="category_id"
              type="select"
              value={formData.category_id}
              onChange={handleInputChange}
              required
              options={categories.map(cat => ({
                value: cat.id,
                label: cat.name
              }))}
            />
            <FormField
              label="Brand"
              name="brand_id"
              type="select"
              value={formData.brand_id}
              onChange={handleInputChange}
              required
              options={brands.map(brand => ({
                value: brand.id,
                label: brand.name
              }))}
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
              label="Tracking Type"
              name="tracking_type"
              type="select"
              value={formData.tracking_type}
              onChange={handleInputChange}
              options={[
                { value: 'none', label: 'None' },
                { value: 'serial', label: 'Serial Number' },
                { value: 'batch', label: 'Batch' }
              ]}
            />
          </div>

          <h4 style={{ marginTop: '24px', marginBottom: '16px', color: 'var(--color-text-secondary)' }}>Product Properties *</h4>

          <div className="form-row">
            <FormField
              label="Property Name"
              name="property_name"
              value={formData.products[0].product_properties[0].property_name}
              onChange={(e) => handlePropertyChange(e, 'property_name')}
              required
              placeholder="e.g., Color, Size, Material"
            />
            <FormField
              label="Property Value"
              name="property_value"
              value={formData.products[0].product_properties[0].property_value}
              onChange={(e) => handlePropertyChange(e, 'property_value')}
              required
              placeholder="e.g., Red, Large, Cotton"
            />
          </div>

          <h4 style={{ marginTop: '24px', marginBottom: '16px', color: 'var(--color-text-secondary)' }}>Product Options * (For SKU Generation)</h4>
          
          <p style={{ fontSize: '14px', color: 'var(--color-text-muted)', marginBottom: '16px' }}>
            Add options to automatically generate product SKUs. Each unique combination creates a separate SKU.
          </p>

          {formData.option_type_values.map((option, index) => (
            <div key={index} className="option-row">
              <div className="form-row" style={{ flex: 1 }}>
                <FormField
                  label={`Option Type ${index + 1}`}
                  name={`option_type_${index}`}
                  value={option.option_type}
                  onChange={(e) => handleOptionChange(index, e, 'option_type')}
                  required
                  placeholder="e.g., Storage, Color, Size, RAM"
                />
                <FormField
                  label={`Option Value ${index + 1}`}
                  name={`option_value_${index}`}
                  value={option.option_value}
                  onChange={(e) => handleOptionChange(index, e, 'option_value')}
                  required
                  placeholder="e.g., 128GB, Red, Large, 8GB"
                />
              </div>
              <div className="option-actions">
                <button 
                  type="button" 
                  className="btn-icon btn-add"
                  onClick={addOption}
                  title="Add option"
                >
                  <Plus size={18} />
                </button>
                {formData.option_type_values.length > 1 && (
                  <button 
                    type="button" 
                    className="btn-icon btn-remove"
                    onClick={() => removeOption(index)}
                    title="Remove option"
                  >
                    <Trash2 size={18} />
                  </button>
                )}
              </div>
            </div>
          ))}

          <div className="info-box" style={{ marginTop: '16px', marginBottom: '24px' }}>
            <h5 style={{ fontSize: '14px', marginBottom: '8px' }}>💡 How It Works:</h5>
            <ul style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginLeft: '20px' }}>
              <li>Same option type + different values = Multiple SKUs (e.g., Storage: 128GB, 256GB)</li>
              <li>Different option types = Combined in SKU name (e.g., 128GB + Red = "Product 128GB Red")</li>
              <li>SKUs will be auto-generated based on all combinations</li>
            </ul>
          </div>

          <h4 style={{ marginTop: '24px', marginBottom: '16px', color: 'var(--color-text-secondary)' }}>SKU Template (Applied to All Generated SKUs)</h4>

          <div className="form-row">
            <FormField
              label="MRP"
              name="mrp"
              type="number"
              value={formData.sku_template.mrp}
              onChange={(e) => handleSkuTemplateChange(e, 'mrp')}
              required
            />
            <FormField
              label="Selling Price"
              name="selling_price"
              type="number"
              value={formData.sku_template.selling_price}
              onChange={(e) => handleSkuTemplateChange(e, 'selling_price')}
              required
            />
          </div>

          <div className="form-row">
            <FormField
              label="Unit Price"
              name="unit_price"
              type="number"
              value={formData.sku_template.unit_price}
              onChange={(e) => handleSkuTemplateChange(e, 'unit_price')}
              required
            />
            <FormField
              label="UOM"
              name="uom"
              value={formData.sku_template.uom}
              onChange={(e) => handleSkuTemplateChange(e, 'uom')}
              required
            />
          </div>

          <div className="form-row">
            <FormField
              label="Dimension"
              name="dimension"
              value={formData.sku_template.dimension}
              onChange={(e) => handleSkuTemplateChange(e, 'dimension')}
              required
              placeholder="e.g., 151.7 x 71.2 x 7.9 mm"
            />
            <FormField
              label="Weight"
              name="weight"
              value={formData.sku_template.weight}
              onChange={(e) => handleSkuTemplateChange(e, 'weight')}
              required
              placeholder="e.g., 169g"
            />
          </div>

          <div className="form-row">
            <FormField
              label="Conversion Factor"
              name="conversion_factor"
              type="number"
              value={formData.sku_template.conversion_factor}
              onChange={(e) => handleSkuTemplateChange(e, 'conversion_factor')}
              required
            />
            <FormField
              label="Multiplication Factor"
              name="multiplication_factor"
              type="number"
              value={formData.sku_template.multiplication_factor}
              onChange={(e) => handleSkuTemplateChange(e, 'multiplication_factor')}
              required
            />
          </div>

          <FormField
            label="Threshold Quantity"
            name="threshold_quantity"
            type="number"
            value={formData.sku_template.threshold_quantity}
            onChange={(e) => handleSkuTemplateChange(e, 'threshold_quantity')}
            required
          />

          <h5 style={{ marginTop: '16px', marginBottom: '12px', fontSize: '14px' }}>SKU Media</h5>

          <FormField
            label="Media URL"
            name="media_url"
            value={formData.sku_template.media_url}
            onChange={(e) => handleSkuTemplateChange(e, 'media_url')}
            required
            placeholder="https://example.com/product-image.jpg"
          />

          <div className="form-row">
            <FormField
              label="Media Type"
              name="media_type"
              type="select"
              value={formData.sku_template.media_type}
              onChange={(e) => handleSkuTemplateChange(e, 'media_type')}
              required
              options={[
                { value: 'image', label: 'Image' },
                { value: 'video', label: 'Video' }
              ]}
            />
            <FormField
              label="Media Sequence"
              name="media_sequence"
              type="number"
              value={formData.sku_template.media_sequence}
              onChange={(e) => handleSkuTemplateChange(e, 'media_sequence')}
              required
            />
          </div>

          {formData.products[0].name && formData.option_type_values.some(o => o.option_type && o.option_value) && (
            <div className="sku-preview">
              <h5 style={{ marginBottom: '12px' }}>📦 SKUs to be Created ({previewSkus().length}):</h5>
              <div className="sku-preview-list">
                {previewSkus().map((sku, idx) => (
                  <div key={idx} className="sku-preview-item">
                    <strong>{sku.sku_name}</strong>
                    <span className="sku-code">{sku.sku_code}</span>
                    {sku.master && <span className="sku-badge">Master</span>}
                  </div>
                ))}
              </div>
            </div>
          )}

          <h4 style={{ marginTop: '24px', marginBottom: '16px', color: 'var(--color-text-secondary)' }}>Product Contents</h4>

          <FormField
            label="Content Type"
            name="content_type"
            value={formData.product_contents[0].content_type}
            onChange={(e) => handleContentChange(0, e, 'content_type')}
            placeholder="e.g., specifications, features"
          />

          <FormField
            label="Content Value"
            name="content_value"
            type="textarea"
            value={formData.product_contents[0].content_value}
            onChange={(e) => handleContentChange(0, e, 'content_value')}
            placeholder="6.2 inch display, Snapdragon 888"
            rows={3}
          />

          <h4 style={{ marginTop: '24px', marginBottom: '16px', color: 'var(--color-text-secondary)' }}>Product Media</h4>

          <FormField
            label="Media URL"
            name="product_media_url"
            value={formData.product_media[0].media_url}
            onChange={(e) => handleMediaChange(0, e, 'media_url')}
            placeholder="https://example.com/main-product.jpg"
          />

          <div className="form-row">
            <FormField
              label="Media Type"
              name="product_media_type"
              type="select"
              value={formData.product_media[0].media_type}
              onChange={(e) => handleMediaChange(0, e, 'media_type')}
              options={[
                { value: 'image', label: 'Image' },
                { value: 'video', label: 'Video' }
              ]}
            />
            <FormField
              label="Sequence"
              name="product_media_sequence"
              type="number"
              value={formData.product_media[0].sequence}
              onChange={(e) => handleMediaChange(0, e, 'sequence')}
            />
          </div>

          <FormField
            label="Media Active"
            name="product_media_active"
            type="checkbox"
            value={formData.product_media[0].active}
            onChange={(e) => handleMediaChange(0, e, 'active')}
          />

          <h4 style={{ marginTop: '24px', marginBottom: '16px', color: 'var(--color-text-secondary)' }}>Order & Inventory</h4>

          <div className="form-row">
            <FormField
              label="Min Order Quantity"
              name="min_order_quantity"
              type="number"
              value={formData.min_order_quantity}
              onChange={handleInputChange}
            />
            <FormField
              label="Max Order Quantity"
              name="max_order_quantity"
              type="number"
              value={formData.max_order_quantity}
              onChange={handleInputChange}
            />
          </div>

          <FormField
            label="Tags (comma separated)"
            name="tags"
            value={formData.tags}
            onChange={handleInputChange}
            placeholder="smartphone, 5g, flagship"
          />

          <div className="form-row">
            <FormField
              label="Taxable"
              name="taxable"
              type="checkbox"
              value={formData.taxable}
              onChange={handleInputChange}
            />
            <FormField
              label="Returnable"
              name="returnable"
              type="checkbox"
              value={formData.returnable}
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
              {editingProduct ? 'Update Product' : 'Create Product'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}