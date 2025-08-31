// Navbar Component
function createNavbar() {
    return `
        <nav class="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-40">
            <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div class="flex justify-between h-16">
                    <!-- Left side -->
                    <div class="flex items-center">
                        <div class="flex items-center space-x-3">
                            <div class="h-8 w-8 bg-blue-600 rounded-lg flex items-center justify-center">
                                <i class="fas fa-boxes text-white text-sm"></i>
                            </div>
                            <h1 class="text-xl font-bold text-gray-800">Stockify</h1>
                        </div>
                    </div>

                    <!-- Navigation Links -->
                    <div class="hidden md:flex items-center space-x-1">
                        <a href="/views/dashboard.html" 
                           class="nav-link px-4 py-2 rounded-lg text-sm font-medium transition duration-200 border">
                            <i class="fas fa-chart-line mr-2"></i>Dashboard
                        </a>
                        <a href="/views/products.html" 
                           class="nav-link px-4 py-2 rounded-lg text-sm font-medium transition duration-200 border">
                            <i class="fas fa-box mr-2"></i>Products
                        </a>
                        <a href="/views/categories.html" 
                           class="nav-link px-4 py-2 rounded-lg text-sm font-medium transition duration-200 border">
                            <i class="fas fa-tags mr-2"></i>Categories
                        </a>
                        <a href="/views/suppliers.html" 
                           class="nav-link px-4 py-2 rounded-lg text-sm font-medium transition duration-200 border">
                            <i class="fas fa-truck mr-2"></i>Suppliers
                        </a>
                        <a href="/views/users.html" 
                           class="nav-link px-4 py-2 rounded-lg text-sm font-medium transition duration-200 border">
                            <i class="fas fa-users mr-2"></i>Users
                        </a>
                        <a href="/views/reports.html" 
                           class="nav-link px-4 py-2 rounded-lg text-sm font-medium transition duration-200 border">
                            <i class="fas fa-chart-bar mr-2"></i>Reports
                        </a>
                    </div>

                    <!-- Right side -->
                    <div class="flex items-center space-x-4">
                        <!-- User Menu -->
                        <div class="flex items-center space-x-3">
                            <div class="text-right hidden sm:block">
                                <p class="text-sm font-medium text-gray-700" id="user-name">User</p>
                                <p class="text-xs text-gray-500" id="user-email">user@example.com</p>
                            </div>
                            <div class="h-8 w-8 bg-gray-300 rounded-full flex items-center justify-center">
                                <i class="fas fa-user text-gray-600 text-sm"></i>
                            </div>
                        </div>
                        <button onclick="logout()" 
                                class="text-red-600 hover:text-red-800 hover:bg-red-50 px-3 py-2 rounded-lg transition duration-200">
                            <i class="fas fa-sign-out-alt mr-2"></i>Logout
                        </button>
                    </div>
                </div>
            </div>
        </nav>
    `;
}

// Initialize navbar
document.addEventListener('DOMContentLoaded', function() {
    const navbarContainer = document.getElementById('navbar-container');
    if (navbarContainer) {
        navbarContainer.innerHTML = createNavbar();
        
        // Set active navigation
        setActiveNavigation();
        
        // Load user info
        loadUserInfo();
    }
});

function setActiveNavigation() {
    const currentPage = window.location.pathname;
    const navLinks = document.querySelectorAll('.nav-link');
    
    console.log('Current page:', currentPage);
    
    navLinks.forEach(link => {
        link.classList.remove('nav-active');
        link.classList.add('text-gray-600', 'hover:text-gray-900', 'hover:bg-gray-50');
        
        const linkHref = link.getAttribute('href');
        if (linkHref === currentPage) {
            link.classList.add('nav-active');
            link.classList.remove('text-gray-600', 'hover:text-gray-900', 'hover:bg-gray-50');
            console.log('Active nav set for:', linkHref);
        }
    });
}

async function loadUserInfo() {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const userNameEl = document.getElementById('user-name');
    const userEmailEl = document.getElementById('user-email');
    
    if (userNameEl && user.name) {
        userNameEl.textContent = user.name;
    }
    if (userEmailEl && user.email) {
        userEmailEl.textContent = user.email;
    }

    // Load user from API if not in localStorage
    if (!user.name) {
        try {
            const token = localStorage.getItem('token');
            if (token) {
                const response = await fetch('/api/auth/user', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                
                if (response.ok) {
                    const data = await response.json();
                    const apiUser = data.data.user;
                    
                    if (userNameEl) userNameEl.textContent = apiUser.name;
                    if (userEmailEl) userEmailEl.textContent = apiUser.email;
                    
                    localStorage.setItem('user', JSON.stringify(apiUser));
                }
            }
        } catch (error) {
            console.error('Error loading user info:', error);
        }
    }
}

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/views/login.html';
}


