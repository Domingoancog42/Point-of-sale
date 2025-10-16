// Admin Dashboard Functionality
class AdminManager {
    constructor() {
        this.apiBase = '../api/';
        this.currentUser = AuthManager.getCurrentUser();
        this.init();
    }

    init() {
        if (!this.currentUser || this.currentUser.role !== 'admin') {
            window.location.href = '../index.html';
            return;
        }

        this.loadDashboard();
        this.bindEvents();
        this.initializeDataTables();
    }

    bindEvents() {
        // Add User Form
        document.getElementById('addUserForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addUser();
        });

        // Add Product Form
        document.getElementById('addProductForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addProduct();
        });

        // Set default dates
        this.setDefaultDates();
    }

    setDefaultDates() {
        const today = new Date();
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 7);

        document.getElementById('dateFrom').value = yesterday.toISOString().split('T')[0];
        document.getElementById('dateTo').value = today.toISOString().split('T')[0];
    }

    async loadDashboard() {
        await Promise.all([
            this.loadDashboardStats(),
            this.loadRecentSales(),
            this.loadTopProducts(),
            this.loadUsers(),
            this.loadProducts(),
            this.loadCashiers()
        ]);
    }

    async loadDashboardStats() {
        try {
            const response = await axios.get(`${this.apiBase}dashboard/stats.php`);
            if (response.data.success) {
                const stats = response.data.data;
                document.getElementById('todaySales').textContent = `₱${stats.today_sales.toFixed(2)}`;
                document.getElementById('todayOrders').textContent = stats.today_orders;
                document.getElementById('totalUsers').textContent = stats.total_users;
                document.getElementById('totalProducts').textContent = stats.total_products;
            }
        } catch (error) {
            console.error('Error loading dashboard stats:', error);
        }
    }

    async loadRecentSales() {
        try {
            const response = await axios.get(`${this.apiBase}orders/recent.php`);
            if (response.data.success) {
                const tbody = document.querySelector('#recentSalesTable tbody');
                tbody.innerHTML = '';
                
                response.data.data.forEach(order => {
                    const row = document.createElement('tr');
                    row.innerHTML = `
                        <td>${order.order_number}</td>
                        <td>${order.cashier_name}</td>
                        <td>₱${parseFloat(order.total_amount).toFixed(2)}</td>
                        <td>${new Date(order.created_at).toLocaleString()}</td>
                    `;
                    tbody.appendChild(row);
                });
            }
        } catch (error) {
            console.error('Error loading recent sales:', error);
        }
    }

    async loadTopProducts() {
        try {
            const response = await axios.get(`${this.apiBase}products/top.php`);
            if (response.data.success) {
                const container = document.getElementById('topProducts');
                container.innerHTML = '';
                
                response.data.data.forEach((product, index) => {
                    const item = document.createElement('div');
                    item.className = 'd-flex justify-content-between align-items-center mb-2';
                    item.innerHTML = `
                        <span>${index + 1}. ${product.name}</span>
                        <span class="badge bg-primary">${product.total_sold}</span>
                    `;
                    container.appendChild(item);
                });
            }
        } catch (error) {
            console.error('Error loading top products:', error);
        }
    }

    async loadUsers() {
        try {
            const response = await axios.get(`${this.apiBase}users/list.php`);
            if (response.data.success) {
                const tbody = document.querySelector('#usersTable tbody');
                tbody.innerHTML = '';
                
                response.data.data.forEach(user => {
                    const row = document.createElement('tr');
                    row.innerHTML = `
                        <td>${user.id}</td>
                        <td>${user.username}</td>
                        <td>${user.full_name}</td>
                        <td><span class="badge bg-${user.role === 'admin' ? 'danger' : 'info'}">${user.role}</span></td>
                        <td>${new Date(user.created_at).toLocaleDateString()}</td>
                        <td>
                            <button class="btn btn-sm btn-outline-danger" onclick="adminManager.deleteUser(${user.id})">
                                <i class="fas fa-trash"></i>
                            </button>
                        </td>
                    `;
                    tbody.appendChild(row);
                });
            }
        } catch (error) {
            console.error('Error loading users:', error);
        }
    }

    async loadProducts() {
        try {
            const response = await axios.get(`${this.apiBase}products/list.php`);
            if (response.data.success) {
                const tbody = document.querySelector('#productsTable tbody');
                tbody.innerHTML = '';
                
                response.data.data.forEach(product => {
                    const row = document.createElement('tr');
                    row.innerHTML = `
                        <td>${product.id}</td>
                        <td>${product.name}</td>
                        <td>${product.category}</td>
                        <td>₱${parseFloat(product.price).toFixed(2)}</td>
                        <td><span class="badge bg-${product.is_available ? 'success' : 'danger'}">${product.is_available ? 'Available' : 'Unavailable'}</span></td>
                        <td>
                            <button class="btn btn-sm btn-outline-primary me-1" onclick="adminManager.editProduct(${product.id})">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="btn btn-sm btn-outline-danger" onclick="adminManager.deleteProduct(${product.id})">
                                <i class="fas fa-trash"></i>
                            </button>
                        </td>
                    `;
                    tbody.appendChild(row);
                });
            }
        } catch (error) {
            console.error('Error loading products:', error);
        }
    }

    async loadCashiers() {
        try {
            const response = await axios.get(`${this.apiBase}users/cashiers.php`);
            if (response.data.success) {
                const select = document.getElementById('cashierFilter');
                select.innerHTML = '<option value="">All Cashiers</option>';
                
                response.data.data.forEach(cashier => {
                    const option = document.createElement('option');
                    option.value = cashier.id;
                    option.textContent = cashier.full_name;
                    select.appendChild(option);
                });
            }
        } catch (error) {
            console.error('Error loading cashiers:', error);
        }
    }

    async addUser() {
        const form = document.getElementById('addUserForm');
        const formData = new FormData(form);

        try {
            const response = await axios.post(`${this.apiBase}users/create.php`, {
                username: formData.get('username'),
                full_name: formData.get('full_name'),
                password: formData.get('password'),
                role: formData.get('role')
            });

            if (response.data.success) {
                this.showAlert('User created successfully!', 'success');
                form.reset();
                bootstrap.Modal.getInstance(document.getElementById('addUserModal')).hide();
                this.loadUsers();
                this.loadDashboardStats();
            } else {
                this.showAlert(response.data.message, 'danger');
            }
        } catch (error) {
            console.error('Error adding user:', error);
            this.showAlert('Error creating user. Please try again.', 'danger');
        }
    }

    async addProduct() {
        const form = document.getElementById('addProductForm');
        const formData = new FormData(form);

        try {
            const response = await axios.post(`${this.apiBase}products/create.php`, {
                name: formData.get('name'),
                description: formData.get('description'),
                category: formData.get('category'),
                price: formData.get('price')
            });

            if (response.data.success) {
                this.showAlert('Product created successfully!', 'success');
                form.reset();
                bootstrap.Modal.getInstance(document.getElementById('addProductModal')).hide();
                this.loadProducts();
                this.loadDashboardStats();
            } else {
                this.showAlert(response.data.message, 'danger');
            }
        } catch (error) {
            console.error('Error adding product:', error);
            this.showAlert('Error creating product. Please try again.', 'danger');
        }
    }

    async deleteUser(userId) {
        if (!confirm('Are you sure you want to delete this user?')) return;

        try {
            const response = await axios.delete(`${this.apiBase}users/delete.php?id=${userId}`);
            if (response.data.success) {
                this.showAlert('User deleted successfully!', 'success');
                this.loadUsers();
                this.loadDashboardStats();
            } else {
                this.showAlert(response.data.message, 'danger');
            }
        } catch (error) {
            console.error('Error deleting user:', error);
            this.showAlert('Error deleting user. Please try again.', 'danger');
        }
    }

    async deleteProduct(productId) {
        if (!confirm('Are you sure you want to delete this product?')) return;

        try {
            const response = await axios.delete(`${this.apiBase}products/delete.php?id=${productId}`);
            if (response.data.success) {
                this.showAlert('Product deleted successfully!', 'success');
                this.loadProducts();
                this.loadDashboardStats();
            } else {
                this.showAlert(response.data.message, 'danger');
            }
        } catch (error) {
            console.error('Error deleting product:', error);
            this.showAlert('Error deleting product. Please try again.', 'danger');
        }
    }

    async filterSales() {
        const dateFrom = document.getElementById('dateFrom').value;
        const dateTo = document.getElementById('dateTo').value;
        const cashierId = document.getElementById('cashierFilter').value;

        try {
            const params = new URLSearchParams();
            if (dateFrom) params.append('date_from', dateFrom);
            if (dateTo) params.append('date_to', dateTo);
            if (cashierId) params.append('cashier_id', cashierId);

            const response = await axios.get(`${this.apiBase}orders/reports.php?${params}`);
            if (response.data.success) {
                const tbody = document.querySelector('#salesTable tbody');
                tbody.innerHTML = '';
                
                response.data.data.forEach(order => {
                    const row = document.createElement('tr');
                    row.innerHTML = `
                        <td>${order.order_number}</td>
                        <td>${order.cashier_name}</td>
                        <td>₱${parseFloat(order.total_amount).toFixed(2)}</td>
                        <td>${order.payment_method}</td>
                        <td>${new Date(order.created_at).toLocaleString()}</td>
                        <td>
                            <button class="btn btn-sm btn-outline-info" onclick="adminManager.viewOrderDetails(${order.id})">
                                <i class="fas fa-eye"></i>
                            </button>
                        </td>
                    `;
                    tbody.appendChild(row);
                });
            }
        } catch (error) {
            console.error('Error filtering sales:', error);
            this.showAlert('Error loading sales data.', 'danger');
        }
    }

    showAlert(message, type) {
        const alertContainer = document.querySelector('.main-content');
        const alertDiv = document.createElement('div');
        alertDiv.className = `alert alert-${type} alert-dismissible fade show`;
        alertDiv.innerHTML = `
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;
        alertContainer.insertBefore(alertDiv, alertContainer.firstChild);
        
        setTimeout(() => {
            alertDiv.remove();
        }, 5000);
    }

    initializeDataTables() {
        // Initialize DataTables for better table functionality
        if (document.querySelector('#usersTable')) {
            new DataTable('#usersTable', {
                pageLength: 10,
                responsive: true
            });
        }
        if (document.querySelector('#productsTable')) {
            new DataTable('#productsTable', {
                pageLength: 10,
                responsive: true
            });
        }
        if (document.querySelector('#salesTable')) {
            new DataTable('#salesTable', {
                pageLength: 15,
                responsive: true,
                order: [[4, 'desc']]
            });
        }
    }
}

// Navigation functions
function showSection(sectionName) {
    // Hide all sections
    document.querySelectorAll('.content-section').forEach(section => {
        section.style.display = 'none';
    });
    
    // Remove active class from all nav links
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    
    // Show selected section
    document.getElementById(sectionName + 'Section').style.display = 'block';
    
    // Add active class to clicked nav link
    event.target.classList.add('active');
    
    // Update page title
    const titles = {
        'dashboard': 'Dashboard',
        'users': 'User Management',
        'products': 'Product Management',
        'sales': 'Sales Reports'
    };
    document.getElementById('pageTitle').textContent = titles[sectionName];
    
    // Load section-specific data
    if (sectionName === 'sales') {
        adminManager.filterSales();
    }
}

function showAddUserModal() {
    new bootstrap.Modal(document.getElementById('addUserModal')).show();
}

function showAddProductModal() {
    new bootstrap.Modal(document.getElementById('addProductModal')).show();
}

function refreshData() {
    adminManager.loadDashboard();
}

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        AuthManager.logout();
    }
}

// Initialize admin manager when page loads
let adminManager;
document.addEventListener('DOMContentLoaded', () => {
    adminManager = new AdminManager();
});
