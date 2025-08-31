function getNavigationItems() {
    return [
        { href: '/views/dashboard.html', icon: 'fas fa-chart-line', text: 'Dashboard' },
        { href: '/views/products.html', icon: 'fas fa-box', text: 'Products' },
        { href: '/views/categories.html', icon: 'fas fa-tags', text: 'Categories' },
        { href: '/views/suppliers.html', icon: 'fas fa-truck', text: 'Suppliers' },
        { href: '/views/users.html', icon: 'fas fa-users', text: 'Users' },
        { href: '/views/reports.html', icon: 'fas fa-chart-bar', text: 'Reports' }
    ];
}

function renderNavigation() {
    const navContainer = document.getElementById('navigation');
    if (!navContainer) return;

    const items = getNavigationItems();
    
    navContainer.innerHTML = items.map(item => `
        <a href="${item.href}" class="nav-item">
            <i class="${item.icon}"></i>
            <span>${item.text}</span>
        </a>
    `).join('');
}

// Auto-render navigation when DOM is loaded
document.addEventListener('DOMContentLoaded', renderNavigation);

