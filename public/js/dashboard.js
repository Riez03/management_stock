function dashboardApp() {
    return {
        loading: false,
        user: null,
        dashboardStats: {
            totalProducts: 0,
            totalCategories: 0,
            totalSuppliers: 0,
            lowStockItems: 0
        },
        recentProducts: [],
        lowStockProducts: [],

        async init() {
            await this.checkAuth();
            this.loadUserData();
            await this.loadDashboardData();
        },

        async checkAuth() {
            const token = localStorage.getItem('token');
            if (!token) {
                window.location.href = '/views/login.html';
                return;
            }

            try {
                const response = await fetch('/api/auth/user', {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });

                if (!response.ok) {
                    localStorage.removeItem('token');
                    window.location.href = '/views/login.html';
                }
            } catch (error) {
                localStorage.removeItem('token');
                window.location.href = '/views/login.html';
            }
        },

        async loadDashboardData() {
            this.loading = true;
            const token = localStorage.getItem('token');

            try {
                console.log('Loading dashboard data...');

                // Load dashboard stats
                const statsResponse = await fetch('/api/reports/dashboard-stats', {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });

                if (statsResponse.ok) {
                    const statsData = await statsResponse.json();
                    console.log('Dashboard stats loaded:', statsData);
                    this.dashboardStats = statsData.data;
                } else {
                    console.error('Failed to load dashboard stats:', statsResponse.status);
                }

                // Load recent products (limit 5)
                const productsResponse = await fetch('/api/products?limit=5', {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });

                if (productsResponse.ok) {
                    const productsData = await productsResponse.json();
                    console.log('Recent products loaded:', productsData);
                    this.recentProducts = productsData.data.products || [];
                    
                    // Filter low stock products
                    this.lowStockProducts = this.recentProducts.filter(
                        product => product.stock_quantity < product.min_stock_level
                    );
                } else {
                    console.error('Failed to load products:', productsResponse.status);
                }

            } catch (error) {
                console.error('Error loading dashboard data:', error);
                if (error.message.includes('401')) {
                    localStorage.removeItem('token');
                    window.location.href = '/views/login.html';
                }
            } finally {
                this.loading = false;
            }
        },

        loadUserData() {
            const userData = localStorage.getItem('user');
            if (userData) {
                this.user = JSON.parse(userData);
            }
        },

        logout() {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/views/login.html';
        }
    };
}


