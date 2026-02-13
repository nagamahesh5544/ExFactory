const BASE_URL = 'https://api.staging.exfactoryprice.com/admin/api/v1';

class ApiClient {
  constructor() {
    this.baseURL = BASE_URL;
    this.token = localStorage.getItem('authToken') || '';
  }

  setToken(token) {
    this.token = token;
    localStorage.setItem('authToken', token);
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const headers = {
      'Content-Type': 'application/json',
      ...(this.token && { 'Authorization': `Bearer ${this.token}` }),
      ...options.headers,
    };

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.errors || 'Something went wrong');
      }

      return data;
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

  // Categories
  async getCategories(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.request(`/categories${queryString ? `?${queryString}` : ''}`);
  }

  async getCategoryById(id, params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.request(`/categories/${id}${queryString ? `?${queryString}` : ''}`);
  }

  async createCategory(data) {
    return this.request('/categories', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateCategory(id, data) {
    return this.request(`/categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteCategory(id) {
    return this.request(`/categories/${id}`, {
      method: 'DELETE',
    });
  }

  // Brands
  async getBrands(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.request(`/brands${queryString ? `?${queryString}` : ''}`);
  }

  async getBrandById(id) {
    return this.request(`/brands/${id}`);
  }

  async createBrand(data) {
    return this.request('/brands', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateBrand(id, data) {
    return this.request(`/brands/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteBrand(id) {
    return this.request(`/brands/${id}`, {
      method: 'DELETE',
    });
  }

  // Products
  async getProducts(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.request(`/products${queryString ? `?${queryString}` : ''}`);
  }

  async getProductById(id) {
    return this.request(`/products/${id}`);
  }

  async createProduct(data) {
    return this.request('/products', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateProduct(id, data) {
    return this.request(`/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteProduct(id) {
    return this.request(`/products/${id}`, {
      method: 'DELETE',
    });
  }

  async uploadProductMedia(file, mediaFor) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('media_for', mediaFor);

    return this.request('/products/upload_media', {
      method: 'POST',
      headers: {
        ...(this.token && { 'Authorization': `Bearer ${this.token}` }),
      },
      body: formData,
    });
  }

  async getPropertyNames() {
    return this.request('/products/get_property_names');
  }

  // Product SKUs
  async getProductSkus(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.request(`/product_skus${queryString ? `?${queryString}` : ''}`);
  }

  async getProductSkuById(id) {
    return this.request(`/product_skus/${id}`);
  }

  async createProductSku(data) {
    return this.request('/product_skus', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateProductSku(id, data) {
    return this.request(`/product_skus/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }
}

export const apiClient = new ApiClient();
