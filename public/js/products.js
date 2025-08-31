function productsApp() {
    return {
        loading: false,
        products: [],
        filteredProducts: [],
        categories: [],
        suppliers: [],
        showProductModal: false,
        editingProduct: null,
        searchTerm: '',
        selectedCategory: '',
        stockFilter: '',
        productForm: {
            name: '',
            description: '',
            category_id: '',
            supplier_id: '',
            price: '',
            stock_quantity: '',
            min_stock_level: 10
        },

        async init() {
            console.log('Initializing products app...');
            
            // Check auth first
            const isAuthenticated = await this.checkAuth();
            if (!isAuthenticated) {
                return; // Stop initialization if not authenticated
            }
            
            // Load data
            await this.loadData();
            console.log('Products app initialized successfully');
        },

        async checkAuth() {
            const token = localStorage.getItem('token');
            if (!token) {
                console.log('No token found, redirecting to login');
                window.location.href = '/views/login.html';
                return false;
            }

            try {
                // For demo purposes, check if token exists and is valid format
                if (token.startsWith('demo-token-')) {
                    console.log('Demo token valid');
                    return true;
                }
                
                // If using real API, uncomment below:
                /*
                const response = await fetch('/api/auth/user', {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });

                if (!response.ok) {
                    localStorage.removeItem('token');
                    localStorage.removeItem('user');
                    window.location.href = '/views/login.html';
                    return false;
                }
                */
                
                return true;
            } catch (error) {
                console.error('Auth check error:', error);
                // Don't redirect on network errors, just log
                return true; // Allow access for demo
            }
        },

        async loadData() {
            this.loading = true;
            const token = localStorage.getItem('token');

            try {
                // Load products from API
                const productsResponse = await fetch('/api/products', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (productsResponse.ok) {
                    const productsData = await productsResponse.json();
                    this.products = productsData.data.products || [];
                    this.filteredProducts = [...this.products];
                }

                // Load categories from API
                const categoriesResponse = await fetch('/api/categories', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (categoriesResponse.ok) {
                    const categoriesData = await categoriesResponse.json();
                    console.log('Categories response:', categoriesData); // Debug
                    this.categories = categoriesData.data || []; // Perbaiki struktur
                }

                // Load suppliers from API
                const suppliersResponse = await fetch('/api/suppliers', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (suppliersResponse.ok) {
                    const suppliersData = await suppliersResponse.json();
                    console.log('Suppliers response:', suppliersData); // Debug
                    this.suppliers = suppliersData.data.suppliers || []; // Perbaiki struktur
                }

            } catch (error) {
                console.error('Error loading data:', error);
                if (error.message.includes('401')) {
                    localStorage.removeItem('token');
                    window.location.href = '/views/login.html';
                }
            } finally {
                this.loading = false;
            }
        },

        filterProducts() {
            this.filteredProducts = this.products.filter(product => {
                const matchesSearch = product.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
                                    product.description.toLowerCase().includes(this.searchTerm.toLowerCase());
                
                const matchesCategory = !this.selectedCategory || product.category_id == this.selectedCategory;
                
                let matchesStock = true;
                if (this.stockFilter === 'in-stock') {
                    matchesStock = product.stock_quantity >= product.min_stock_level;
                } else if (this.stockFilter === 'low-stock') {
                    matchesStock = product.stock_quantity < product.min_stock_level && product.stock_quantity > 0;
                } else if (this.stockFilter === 'out-of-stock') {
                    matchesStock = product.stock_quantity === 0;
                }

                return matchesSearch && matchesCategory && matchesStock;
            });
        },

        resetFilters() {
            this.searchTerm = '';
            this.selectedCategory = '';
            this.stockFilter = '';
            this.filteredProducts = [...this.products];
        },

        getStockStatusClass(product) {
            if (product.stock_quantity === 0) {
                return 'text-red-600 bg-red-100';
            } else if (product.stock_quantity < product.min_stock_level) {
                return 'text-yellow-600 bg-yellow-100';
            } else {
                return 'text-green-600 bg-green-100';
            }
        },

        openProductModal() {
            this.showProductModal = true;
            this.resetProductForm();
            // Auto-generate SKU untuk product baru
            if (!this.editingProduct) {
                this.productForm.sku = 'PROD-' + Date.now();
            }
        },

        closeProductModal() {
            this.showProductModal = false;
            this.editingProduct = null;
            this.resetProductForm();
        },

        resetProductForm() {
            this.productForm = {
                name: '',
                description: '',
                category_id: '',
                supplier_id: '',
                price: '',
                stock_quantity: '',
                min_stock_level: 10
            };
        },

        editProduct(product) {
            this.editingProduct = product;
            this.productForm = { ...product };
            this.showProductModal = true;
        },

        async saveProduct() {
            this.loading = true;
            const token = localStorage.getItem('token');

            try {
                // Validate required fields
                if (!this.productForm.name || !this.productForm.category_id || !this.productForm.supplier_id) {
                    alert('Please fill all required fields');
                    this.loading = false;
                    return;
                }

                const url = this.editingProduct 
                    ? `/api/products/${this.editingProduct.id}`
                    : '/api/products';
                
                const method = this.editingProduct ? 'PUT' : 'POST';

                // Prepare data tanpa SKU
                const productData = {
                    name: this.productForm.name.trim(),
                    description: this.productForm.description || '',
                    category_id: parseInt(this.productForm.category_id),
                    supplier_id: parseInt(this.productForm.supplier_id),
                    price: parseFloat(this.productForm.price) || 0,
                    stock_quantity: parseInt(this.productForm.stock_quantity) || 0,
                    min_stock_level: parseInt(this.productForm.min_stock_level) || 10
                };

                console.log('Sending product data:', productData);

                const response = await fetch(url, {
                    method: method,
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify(productData)
                });

                const data = await response.json();
                console.log('Server response:', data);

                if (response.ok && data.success) {
                    await this.loadData();
                    this.closeProductModal();
                    alert(data.message || 'Product saved successfully');
                } else {
                    if (data.errors && Array.isArray(data.errors)) {
                        const errorMessages = data.errors.map(err => err.msg).join('\n');
                        alert('Validation errors:\n' + errorMessages);
                    } else {
                        alert(data.message || 'Error saving product');
                    }
                }
            } catch (error) {
                console.error('Error saving product:', error);
                alert('Error saving product: ' + error.message);
            } finally {
                this.loading = false;
            }
        },

        async deleteProduct(productId) {
            if (!confirm('Are you sure you want to delete this product?')) {
                return;
            }

            const token = localStorage.getItem('token');

            try {
                const response = await fetch(`/api/products/${productId}`, {
                    method: 'DELETE',
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });

                const data = await response.json();

                if (data.success) {
                    await this.loadData();
                } else {
                    alert(data.message || 'Error deleting product');
                }
            } catch (error) {
                console.error('Error deleting product:', error);
                alert('Error deleting product');
            }
        }
    };
}










