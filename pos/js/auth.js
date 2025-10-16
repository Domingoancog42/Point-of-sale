// Authentication and Session Management
class AuthManager {
    constructor() {
        this.apiBase = 'api/';
        this.currentUser = null;
        this.init();
    }

    init() {
        this.checkSession();
        this.bindEvents();
    }

    bindEvents() {
        document.getElementById('loginForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleLogin();
        });
    }

    async handleLogin() {
        const form = document.getElementById('loginForm');
        const formData = new FormData(form);
        const username = formData.get('username');
        const password = formData.get('password');

        try {
            const response = await axios.post(`${this.apiBase}auth/login.php`, {
                username: username,
                password: password
            });

            if (response.data.success) {
                this.setSession(response.data.user);
                this.showAlert('Login successful! Redirecting...', 'success');
                
                setTimeout(() => {
                    this.redirectToDashboard(response.data.user.role);
                }, 1000);
            } else {
                this.showAlert(response.data.message || 'Login failed', 'danger');
            }
        } catch (error) {
            console.error('Login error:', error);
            this.showAlert('Login failed. Please try again.', 'danger');
        }
    }

    setSession(user) {
        localStorage.setItem('currentUser', JSON.stringify(user));
        localStorage.setItem('isLoggedIn', 'true');
        this.currentUser = user;
    }

    checkSession() {
        const isLoggedIn = localStorage.getItem('isLoggedIn');
        const userData = localStorage.getItem('currentUser');
        
        if (isLoggedIn === 'true' && userData) {
            this.currentUser = JSON.parse(userData);
            this.redirectToDashboard(this.currentUser.role);
        }
    }

    redirectToDashboard(role) {
        if (role === 'admin') {
            window.location.href = '/pos/admin/dashboard.html';
        } else if (role === 'cashier') {
            window.location.href = '/pos/cashier/dashboard.html';
        }
    }

    showAlert(message, type) {
        const alertContainer = document.getElementById('alertContainer');
        alertContainer.innerHTML = `
            <div class="alert alert-${type} alert-dismissible fade show" role="alert">
                ${message}
                <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
            </div>
        `;
    }

    static logout() {
        localStorage.removeItem('currentUser');
        localStorage.removeItem('isLoggedIn');
        window.location.href = 'index.html';
    }

    static getCurrentUser() {
        const userData = localStorage.getItem('currentUser');
        return userData ? JSON.parse(userData) : null;
    }

    static isLoggedIn() {
        return localStorage.getItem('isLoggedIn') === 'true';
    }
}

// Initialize authentication manager
document.addEventListener('DOMContentLoaded', () => {
    new AuthManager();
});
