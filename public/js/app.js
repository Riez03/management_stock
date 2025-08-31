function app() {
    return {
        // State
        isAuthenticated: false,
        currentPage: 'dashboard',
        loading: false,
        user: null,
        token: null,

        // Forms
        loginForm: {
            email: '',
            password: ''
        },

        // Data
        products: [],
        categories: [],
        suppliers: [],
        dashboardStats: {
            totalProducts: 0,
            totalCategories: 0,
            totalSuppliers: 0,
            lowStockItems: 0
        },

        // Modals
        showProductModal: false,
        editingProduct: null,
        productForm: {
            name: '',
            description: '',
            category_id: '',
            supplier_id: '',
            price: '',
            stock_quantity: '',
            min_stock_level: 10
        },

        // Initialize
        async init() {
            this.token = localStorage.getItem('token');
            if (this.token) {
                await this.checkAuth();
            }
        },

        // Authentication
        async login() {
            this.loading = true;
            try {
                const response = await fetch('/api/auth/login', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(this.loginForm)
                });

                const data = await response.json();
                
                if (data.success) {
                    this.token = data.data.token;
                    this.user = data.data.user;
                    this.isAuthenticated = true;
                    localStorage.setItem('token', this.token);
                    await this.loadDashboardData();
                } else {
                    alert(data.message);
                }
            } catch (error) {
                alert('Login failed: ' + error.message);
            } finally {
                this.loading = false;
            }
        },

        async checkAuth() {
            try {
                const response = await fetch('/api/auth/user', {
                    headers: {
                        'Authorization': `Bearer ${this.token}`
                    }
                });

                if (response.ok) {
                    const data = await response.json();
                    this.user = data.data.user;
                    this.isAuthenticated = true;
                    await this.loadDashboardData();
                } else {
                    this.logout();
                }
            } catch (error) {
                this.logout();
            }
        },

        logout() {
            this.isAuthenticated = false;
            this.user = null;
            this.token = null;
            localStorage.removeItem('token');
            this.loginForm = { email: '', password: '' };
        },

        // API calls
        async apiCall(url, options = {}) {
            const defaultOptions = {
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.token}`
                }
            };

            const response = await fetch(url, { ...defaultOptions, ...options });
            return await response.json();
        },

        // Dashboard
        async loadDashboardData() {
            try {
                const [statsResponse, productsResponse, categoriesResponse, suppliersResponse] = await Promise.all([
                    this.apiCall('/api/reports/dashboard-stats'),
                    this.apiCall('/api/products'),
                    this.apiCall('/api/categories'),
                    this.apiCall('/api/suppliers')
                ]);

                if (statsResponse.success) {
                    this.dashboardStats = statsResponse.data;
                }
                if (productsResponse.success) {
                    this.products = productsResponse.data.products;
                }
                if (categoriesResponse.success) {
                    this.categories = categoriesResponse.data.categories;
                }
                if (suppliersResponse.success) {
                    this.suppliers = suppliersResponse.data.suppliers;
                }
            } catch (error) {
                console.error('Failed to load dashboard data:', error);
            }
        },

        // Products
        async loadProducts() {
            try {
                const response = await this.apiCall('/api/products');
                if (response.success) {
                    this.products = response.data.products;
                }
            } catch (error) {
                console.error('Failed to load products:', error);
            }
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
            try {
                const url = this.editingProduct 
                    ? `/api/products/${this.editingProduct.id}`
                    : '/api/products';
                
                const method = this.editingProduct ? 'PUT' : 'POST';
                
                const response = await this.apiCall(url, {
                    method,
                    body: JSON.stringify(this.productForm)
                });

                if (response.success) {
                    this.showProductModal = false;
                    await this.loadProducts();
                    await this.loadDashboardData();
                } else {
                    alert(response.message);
                }
            } catch (error) {
                alert('Failed to save product: ' + error.message);
            } finally {
                this.loading = false;
            }
        },

        async deleteProduct(id) {
            if (!confirm('Are you sure you want to delete this product?')) return;

            try {
                const response = await this.apiCall(`/api/products/${id}`, {
                    method: 'DELETE'
                });

                if (response.success) {
                    await this.loadProducts();
                    await this.loadDashboardData();
                } else {
                    alert(response.message);
                }
            } catch (error) {
                alert('Failed to delete product: ' + error.message);
            }
        }
    };
}