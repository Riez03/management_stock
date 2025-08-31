function loginApp() {
    return {
        loading: false,
        showPassword: false,
        errorMessage: '',
        loginForm: {
            email: '',
            password: ''
        },

        init() {
            // Check if already authenticated
            const token = localStorage.getItem('token');
            if (token) {
                this.checkAuth();
            }
        },

        async login() {
            this.loading = true;
            this.errorMessage = '';
            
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
                    localStorage.setItem('token', data.data.token);
                    localStorage.setItem('user', JSON.stringify(data.data.user));
                    window.location.href = '/views/dashboard.html';
                } else {
                    this.errorMessage = data.message || 'Login failed';
                }
            } catch (error) {
                this.errorMessage = 'Network error. Please try again.';
                console.error('Login error:', error);
            } finally {
                this.loading = false;
            }
        },

        async checkAuth() {
            const token = localStorage.getItem('token');
            if (!token) return;

            try {
                const response = await fetch('/api/auth/user', {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });

                if (response.ok) {
                    window.location.href = '/views/dashboard.html';
                } else {
                    localStorage.removeItem('token');
                    localStorage.removeItem('user');
                }
            } catch (error) {
                console.error('Auth check error:', error);
                localStorage.removeItem('token');
                localStorage.removeItem('user');
            }
        }
    };
}