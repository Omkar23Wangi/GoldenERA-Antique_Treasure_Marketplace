"use client";

import { formatCurrency } from '@/lib/utils';
import { useState, useEffect } from 'react';
import { usePopup } from '@/lib/PopupContext';

interface Product {
  id: string;
  name: string;
  description: string;
  image: string;
  price: number;
  discount?: number;
  history: string;
  ownedBy: string;
  whenCreated: string;
  era: string;
  category: string;
  material: string;
  dimensions: string;
  condition: string;
  authenticity: string;
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortOption, setSortOption] = useState('name');
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [imageUploading, setImageUploading] = useState(false);
  const [soldOutItems, setSoldOutItems] = useState<Set<string>>(new Set());
  const { showAlert, showConfirm } = usePopup();

  useEffect(() => {
    document.title = "Products Management | Golden ERA";
  }, []);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    image: '/images/placeholder.jpg',
    price: 0,
    discount: 0,
    history: '',
    ownedBy: '',
    whenCreated: '',
    era: '',
    category: '',
    material: '',
    dimensions: '',
    condition: '',
    authenticity: ''
  });

  // Load products from database
  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/products');
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

      const data = await response.json();

      if (data.success) {
        if (data.products && data.products.length > 0) {
          setProducts(data.products);
          await loadSoldOutStatus(data.products);
        } else {
          // Sync check: only seed if the library is truly empty
          console.log('No products found in database, triggering seeding...');
          await seedProducts();
        }
      }
    } catch (error) {
      console.error('Error loading products:', error);
      showAlert('Error', 'Failed to load products from database. Please check your connection.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const loadSoldOutStatus = async (productsList: Product[]) => {
    try {
      const res = await fetch('/api/purchased-items', { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const purchasedSet = new Set<string>(data?.purchasedItemIds || []);
      setSoldOutItems(purchasedSet);
    } catch (error) {
      console.error('Failed to fetch purchased items:', error);
      setSoldOutItems(new Set());
    }
  };

  const seedProducts = async () => {
    try {
      const { antiqueItems } = await import('../../../dashboard/all-items/itemsData');

      // Add each product to database
      for (const item of antiqueItems) {
        await fetch('/api/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(item)
        });
      }

      setProducts(antiqueItems);
      showAlert('Success', `Database synchronized! All ${antiqueItems.length} products are now up to date in Atlas.`, 'success');
    } catch (error) {
      console.error('Error seeding products:', error);
    }
  };

  // Filter and sort items
  const filteredItems = products
    .filter(item => {
      const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = categoryFilter === 'all' || item.category === categoryFilter;
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      switch (sortOption) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'price-low':
          return a.price - b.price;
        case 'price-high':
          return b.price - a.price;
        case 'date-new':
          return new Date(b.id).getTime() - new Date(a.id).getTime();
        case 'date-old':
          return new Date(a.id).getTime() - new Date(b.id).getTime();
        default:
          return 0;
      }
    });

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description,
      image: product.image,
      price: product.price,
      discount: product.discount || 0,
      history: product.history,
      ownedBy: product.ownedBy,
      whenCreated: product.whenCreated,
      era: product.era,
      category: product.category,
      material: product.material,
      dimensions: product.dimensions,
      condition: product.condition,
      authenticity: product.authenticity
    });
    setShowModal(true);
  };

  const handleDeleteProduct = async (productId: string) => {
    showConfirm(
      'Delete Product',
      'Are you sure you want to delete this product? This action cannot be undone.',
      async () => {
        try {
          const response = await fetch('/api/products', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: productId })
          });

          const data = await response.json();

          if (data.success) {
            const updatedProducts = products.filter(p => p.id !== productId);
            setProducts(updatedProducts);
            showAlert('Success', 'Product deleted successfully!', 'success');
          } else {
            showAlert('Error', 'Failed to delete product: ' + (data.error || 'Unknown error'), 'error');
          }
        } catch (error) {
          console.error('Error deleting product:', error);
          showAlert('Error', 'Failed to delete product. Please try again.', 'error');
        }
      },
      'confirm'
    );
  };

  const handleAddNewProduct = () => {
    setEditingProduct(null);
    setFormData({
      name: '',
      description: '',
      image: '/images/placeholder.jpg',
      price: 0,
      discount: 0,
      history: '',
      ownedBy: '',
      whenCreated: '',
      era: '',
      category: '',
      material: '',
      dimensions: '',
      condition: '',
      authenticity: ''
    });
    setShowModal(true);
  };

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'price' || name === 'discount' ? parseFloat(value) || 0 : value
    }));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImageUploading(true);

    try {
      const formData = new FormData();
      formData.append('image', file);

      const response = await fetch('/api/upload-image', {
        method: 'POST',
        body: formData
      });

      const data = await response.json();

      if (data.success) {
        setFormData(prev => ({
          ...prev,
          image: data.imageUrl
        }));
        showAlert('Success', 'Image uploaded successfully!', 'success');
      } else {
        showAlert('Error', 'Failed to upload image: ' + (data.error || 'Unknown error'), 'error');
      }
    } catch (error) {
      console.error('Error uploading image:', error);
      showAlert('Error', 'Failed to upload image. Please try again.', 'error');
    } finally {
      setImageUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (editingProduct) {
        // Update existing product via API
        const response = await fetch('/api/products', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: editingProduct.id,
            ...formData
          })
        });

        const data = await response.json();

        if (data.success) {
          // Reload products from database
          await loadProducts();
          showAlert('Success', 'Product updated successfully!', 'success');
          setShowModal(false);
        } else {
          showAlert('Error', 'Failed to update product: ' + (data.error || 'Unknown error'), 'error');
        }
      } else {
        // Add new product via API
        const newProduct = {
          ...formData,
          id: Date.now().toString()
        };

        const response = await fetch('/api/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newProduct)
        });

        const data = await response.json();

        if (data.success) {
          // Reload products from database
          await loadProducts();
          showAlert('Success', 'Product added successfully!', 'success');
          setShowModal(false);
        } else {
          showAlert('Error', 'Failed to add product: ' + (data.error || 'Unknown error'), 'error');
        }
      }
    } catch (error) {
      console.error('Error saving product:', error);
      showAlert('Error', 'Failed to save product. Please try again.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingProduct(null);
  };

  // Get unique categories
  const categories = ['all', ...new Set(products.map(item => item.category))];

  return (
    <div className="bg-gray-50 min-h-full">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-amber-900">Product Management</h1>
        <p className="text-gray-600 mt-2">Manage your antique collection</p>
      </div>

      {/* Filters and Search */}
      <div className="bg-white rounded-xl shadow p-6 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Search */}
          <div>
            <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-1">
              Search Products
            </label>
            <div className="relative">
              <input
                type="text"
                id="search"
                placeholder="Search by name or description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-gray-900"
              />
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </div>
          </div>

          {/* Category Filter */}
          <div>
            <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">
              Filter by Category
            </label>
            <select
              id="category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-gray-900"
            >
              {categories.map(category => (
                <option key={category} value={category}>
                  {category === 'all' ? 'All Categories' : category}
                </option>
              ))}
            </select>
          </div>

          {/* Sort By */}
          <div>
            <label htmlFor="sort" className="block text-sm font-medium text-gray-700 mb-1">
              Sort By
            </label>
            <select
              id="sort"
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-gray-900"
            >
              <option value="name">Name</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="date-new">Date: Newest First</option>
              <option value="date-old">Date: Oldest First</option>
            </select>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-between items-center mb-6">
        <p className="text-gray-600">
          Showing {filteredItems.length} of {products.length} products
        </p>
        <div className="flex gap-3">

          <button
            onClick={handleAddNewProduct}
            className="bg-amber-600 hover:bg-amber-700 text-white font-medium py-2 px-4 rounded-lg transition-colors flex items-center"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add New Product
          </button>
        </div>
      </div>

      {/* Products Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-amber-600 mx-auto"></div>
            <p className="mt-4 text-lg text-gray-600">Loading products...</p>
          </div>
        </div>
      ) : filteredItems.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredItems.map((item) => (
            <div key={item.id} className="bg-white rounded-xl shadow overflow-hidden hover:shadow-xl transition-shadow flex flex-col h-full">
              <div className="relative aspect-video overflow-hidden">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = "/images/placeholder.jpg";
                  }}
                />
                {item.discount && (
                  <span className="absolute top-2 right-2 bg-red-100 text-red-800 text-xs font-bold px-2 py-1 rounded">
                    {item.discount}% OFF
                  </span>
                )}
              </div>

              <div className="p-4 flex flex-col flex-1">
                <div className="flex flex-col flex-1">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h3 className="font-bold text-lg text-amber-900 line-clamp-1">{item.name}</h3>
                      <p className="text-gray-600 text-sm mt-1 line-clamp-2">{item.era}</p>
                    </div>
                    {item.discount && (
                      <span className="inline-block bg-red-100 text-red-800 text-xs font-bold px-2 py-1 rounded ml-2">
                        {item.discount}% OFF
                      </span>
                    )}
                  </div>

                  <p className="text-gray-700 mt-3 text-sm line-clamp-2">
                    {item.description}
                  </p>

                  <div className="mt-4 flex items-center justify-between">
                    <div>
                      <span className="text-lg font-bold text-amber-700">{formatCurrency(item.price)}</span>
                      {soldOutItems.has(item.id) && (
                        <span className="ml-3 text-red-600 font-bold">Sold Out</span>
                      )}
                      {item.discount && (
                        <span className="block text-sm text-gray-500 line-through">
                          {formatCurrency(item.price * 100 / (100 - item.discount))}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex space-x-2">
                  <button
                    onClick={() => handleEditProduct(item)}
                    className="flex-1 bg-amber-600 hover:bg-amber-700 text-white font-medium py-2 px-3 rounded-lg text-sm transition-colors flex items-center justify-center"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                    Edit
                  </button>
                  <button
                    onClick={() => handleDeleteProduct(item.id)}
                    className="flex-1 bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-3 rounded-lg text-sm transition-colors flex items-center justify-center"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow p-12 text-center">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
          </svg>
          <h3 className="mt-4 text-lg font-medium text-gray-900">No products found</h3>
          <p className="mt-2 text-gray-500">
            Try adjusting your search or filter to find what you're looking for.
          </p>
          <button
            onClick={() => {
              setSearchTerm('');
              setCategoryFilter('all');
            }}
            className="mt-6 bg-amber-600 hover:bg-amber-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
          >
            Clear Filters
          </button>
        </div>
      )}

      {/* Modal for Add/Edit Product */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b p-6 flex justify-between items-center">
              <h2 className="text-2xl font-bold text-amber-900">
                {editingProduct ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button
                onClick={closeModal}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Product Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Product Name *</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleFormChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-gray-900"
                    placeholder="Enter product name"
                  />
                </div>

                {/* Price */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Price (₹) *</label>
                  <input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleFormChange}
                    required
                    min="0"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-gray-900"
                    placeholder="0"
                  />
                </div>

                {/* Image URL */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Product Image</label>
                  <div className="space-y-3">
                    {formData.image && formData.image !== '/images/placeholder.jpg' && (
                      <div className="relative">
                        <img
                          src={formData.image}
                          alt="Preview"
                          className="w-full h-40 object-cover rounded-lg border"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.src = '/images/placeholder.jpg';
                          }}
                        />
                      </div>
                    )}
                    <div className="flex items-center space-x-3">
                      <label className="flex-1 cursor-pointer bg-white border border-gray-300 rounded-lg px-4 py-2 hover:bg-gray-50 transition-colors flex items-center justify-center">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        {imageUploading ? 'Uploading...' : 'Choose Image'}
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                          disabled={imageUploading}
                          className="hidden"
                        />
                      </label>
                    </div>
                    <input
                      type="text"
                      name="image"
                      value={formData.image}
                      onChange={handleFormChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-gray-900 text-sm"
                      placeholder="/images/placeholder.jpg"
                    />
                    <p className="text-xs text-gray-500">Upload an image or enter URL</p>
                  </div>
                </div>

                {/* Discount */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Discount (%)</label>
                  <input
                    type="number"
                    name="discount"
                    value={formData.discount}
                    onChange={handleFormChange}
                    min="0"
                    max="100"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-gray-900"
                    placeholder="0"
                  />
                </div>

                {/* Category */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Category *</label>
                  <input
                    type="text"
                    name="category"
                    value={formData.category}
                    onChange={handleFormChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-gray-900"
                    placeholder="e.g., Jewelry, Furniture"
                  />
                </div>

                {/* Era */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Era *</label>
                  <input
                    type="text"
                    name="era"
                    value={formData.era}
                    onChange={handleFormChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-gray-900"
                    placeholder="e.g., Victorian Era"
                  />
                </div>

                {/* When Created */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Year Created</label>
                  <input
                    type="text"
                    name="whenCreated"
                    value={formData.whenCreated}
                    onChange={handleFormChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-gray-900"
                    placeholder="e.g., 1850"
                  />
                </div>

                {/* Owned By */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Previously Owned By</label>
                  <input
                    type="text"
                    name="ownedBy"
                    value={formData.ownedBy}
                    onChange={handleFormChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-gray-900"
                    placeholder="e.g., Royal Family"
                  />
                </div>

                {/* Material */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Material</label>
                  <input
                    type="text"
                    name="material"
                    value={formData.material}
                    onChange={handleFormChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-gray-900"
                    placeholder="e.g., Gold, Silver"
                  />
                </div>

                {/* Dimensions */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Dimensions</label>
                  <input
                    type="text"
                    name="dimensions"
                    value={formData.dimensions}
                    onChange={handleFormChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-gray-900"
                    placeholder="e.g., 30cm x 20cm"
                  />
                </div>

                {/* Condition */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Condition</label>
                  <input
                    type="text"
                    name="condition"
                    value={formData.condition}
                    onChange={handleFormChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-gray-900"
                    placeholder="e.g., Excellent"
                  />
                </div>

                {/* Authenticity */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Authenticity</label>
                  <input
                    type="text"
                    name="authenticity"
                    value={formData.authenticity}
                    onChange={handleFormChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-gray-900"
                    placeholder="e.g., Verified by expert"
                  />
                </div>
              </div>

              {/* Description - Full Width */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description *</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleFormChange}
                  required
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-gray-900 resize-none"
                  placeholder="Enter product description"
                />
              </div>

              {/* History - Full Width */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">History</label>
                <textarea
                  name="history"
                  value={formData.history}
                  onChange={handleFormChange}
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-gray-900 resize-none"
                  placeholder="Enter product history"
                />
              </div>

              {/* Form Buttons */}
              <div className="flex gap-4 pt-4 border-t">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white font-bold py-3 px-6 rounded-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                >
                  {isSubmitting ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      {editingProduct ? 'Updating...' : 'Adding...'}
                    </>
                  ) : (
                    editingProduct ? 'Update Product' : 'Add Product'
                  )}
                </button>
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-6 py-3 border border-gray-300 rounded-lg bg-red-400 hover:bg-red-500 transition-colors font-medium"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}