// Cashier Dashboard Functionality
class CashierManager {
    constructor() {
        this.apiBase = '../api/';
        this.currentUser = AuthManager.getCurrentUser();
        this.cart = [];
        this.selectedPaymentMethod = null;
        this.init();
    }

    init() {
        if (!this.currentUser || !['admin', 'cashier'].includes(this.currentUser.role)) {
            window.location.href = '../index.html';
            return;
        }

        this.displayCashierName();
        this.loadProducts();
        this.loadSalesStats();
        this.bindEvents();
        this.initializePaymentMethods();
    }

    displayCashierName() {
        document.getElementById('cashierName').textContent = this.currentUser.full_name;
    }

    bindEvents() {
        // Product search
        document.getElementById('productSearch').addEventListener('input', (e) => {
            this.filterProducts(e.target.value);
        });

        // Payment method selection
        document.querySelectorAll('.payment-method-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.selectPaymentMethod(btn.dataset.method);
            });
        });
    }

    initializePaymentMethods() {
        // Auto-select cash as default (only payment method available)
        this.selectPaymentMethod('cash');
        this.selectedPaymentMethod = 'cash';
    }

    async loadProducts() {
        try {
            const response = await axios.get(`${this.apiBase}products/list.php`);
            if (response.data.success) {
                this.displayProducts(response.data.data);
            }
        } catch (error) {
            console.error('Error loading products:', error);
            this.showAlert('Error loading products.', 'danger');
        }
    }

    displayProducts(products) {
        const grid = document.getElementById('productsGrid');
        grid.innerHTML = '';

        products.forEach(product => {
            if (product.is_available) {
                const productCard = document.createElement('div');
                productCard.className = 'col-md-6 col-lg-4 mb-3';
                
                // Generate product image based on category
                const productImage = this.getProductImage(product.category);
                
                productCard.innerHTML = `
                    <div class="card product-card h-100" onclick="cashierManager.addToCart(${product.id}, '${product.name}', ${product.price})">
                        <div class="card-body text-center">
                            <img src="${productImage}" alt="${product.name}" class="product-image">
                            <h6 class="card-title">${product.name}</h6>
                            <p class="card-text text-muted small">${product.category}</p>
                            <h5 class="text-success">₱${parseFloat(product.price).toFixed(2)}</h5>
                        </div>
                    </div>
                `;
                grid.appendChild(productCard);
            }
        });
    }

    getProductImage(category) {
        const imageMap = {
            'Classic': 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=300&h=300&fit=crop&crop=center',
            'Flavored': 'https://images.unsplash.com/photo-1571934811356-5cc061b6821f?w=300&h=300&fit=crop&crop=center',
            'Premium': 'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?w=300&h=300&fit=crop&crop=center',
            'Specialty': 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=300&h=300&fit=crop&crop=center',
            'Fruity': 'https://images.unsplash.com/photo-1571934811356-5cc061b6821f?w=300&h=300&fit=crop&crop=center',
            'International': 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=300&h=300&fit=crop&crop=center',
            'Natural': 'https://images.unsplash.com/photo-1571934811356-5cc061b6821f?w=300&h=300&fit=crop&crop=center',
            'Coffee Blend': 'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?w=300&h=300&fit=crop&crop=center'
        };
        
        return imageMap[category] || 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=300&h=300&fit=crop&crop=center';
    }

    filterProducts(searchTerm) {
        const productCards = document.querySelectorAll('.product-card');
        productCards.forEach(card => {
            const productName = card.querySelector('.card-title').textContent.toLowerCase();
            const category = card.querySelector('.card-text').textContent.toLowerCase();
            
            if (productName.includes(searchTerm.toLowerCase()) || 
                category.includes(searchTerm.toLowerCase())) {
                card.closest('.col-md-6').style.display = 'block';
            } else {
                card.closest('.col-md-6').style.display = 'none';
            }
        });
    }

    addToCart(productId, productName, price) {
        const existingItem = this.cart.find(item => item.productId === productId);
        
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            this.cart.push({
                productId: productId,
                name: productName,
                price: parseFloat(price),
                quantity: 1
            });
        }
        
        this.updateCartDisplay();
    }

    removeFromCart(productId) {
        this.cart = this.cart.filter(item => item.productId !== productId);
        this.updateCartDisplay();
    }

    updateQuantity(productId, change) {
        const item = this.cart.find(item => item.productId === productId);
        if (item) {
            item.quantity += change;
            if (item.quantity <= 0) {
                this.removeFromCart(productId);
            } else {
                this.updateCartDisplay();
            }
        }
    }

    updateCartDisplay() {
        const cartItems = document.getElementById('cartItems');
        const subtotal = document.getElementById('subtotal');
        const total = document.getElementById('total');
        const checkoutBtn = document.getElementById('checkoutBtn');

        if (this.cart.length === 0) {
            cartItems.innerHTML = `
                <div class="text-center text-muted py-4">
                    <i class="fas fa-shopping-cart fa-3x mb-2"></i>
                    <p>Your cart is empty</p>
                </div>
            `;
            checkoutBtn.disabled = true;
        } else {
            cartItems.innerHTML = '';
            
            this.cart.forEach(item => {
                const cartItem = document.createElement('div');
                cartItem.className = 'cart-item';
                cartItem.innerHTML = `
                    <div class="d-flex justify-content-between align-items-center">
                        <div>
                            <h6 class="mb-1">${item.name}</h6>
                            <small class="text-muted">₱${item.price.toFixed(2)} each</small>
                        </div>
                        <div class="d-flex align-items-center">
                            <button class="btn btn-sm btn-outline-secondary quantity-btn me-2" onclick="cashierManager.updateQuantity(${item.productId}, -1)">
                                <i class="fas fa-minus"></i>
                            </button>
                            <span class="mx-2">${item.quantity}</span>
                            <button class="btn btn-sm btn-outline-secondary quantity-btn me-2" onclick="cashierManager.updateQuantity(${item.productId}, 1)">
                                <i class="fas fa-plus"></i>
                            </button>
                            <button class="btn btn-sm btn-outline-danger" onclick="cashierManager.removeFromCart(${item.productId})">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </div>
                    <div class="text-end mt-1">
                        <strong>₱${(item.price * item.quantity).toFixed(2)}</strong>
                    </div>
                `;
                cartItems.appendChild(cartItem);
            });

            const cartTotal = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            subtotal.textContent = `₱${cartTotal.toFixed(2)}`;
            total.textContent = `₱${cartTotal.toFixed(2)}`;
            checkoutBtn.disabled = false;
        }
    }

    selectPaymentMethod(method) {
        this.selectedPaymentMethod = method;
        
        // Update UI
        document.querySelectorAll('.payment-method-btn').forEach(btn => {
            btn.classList.remove('selected');
        });
        document.querySelector(`[data-method="${method}"]`).classList.add('selected');
    }

    async processCheckout() {
        if (this.cart.length === 0) {
            this.showAlert('Your cart is empty!', 'warning');
            return;
        }

        if (!this.selectedPaymentMethod) {
            this.showAlert('Please select a payment method!', 'warning');
            return;
        }

        // Disable checkout button to prevent double submission
        const checkoutBtn = document.getElementById('checkoutBtn');
        checkoutBtn.disabled = true;
        checkoutBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Processing...';

        try {
            const orderData = {
                cashier_id: this.currentUser.id,
                payment_method: this.selectedPaymentMethod,
                items: this.cart.map(item => ({
                    product_id: item.productId,
                    quantity: item.quantity,
                    unit_price: item.price,
                    total_price: item.price * item.quantity
                }))
            };

            const response = await axios.post(`${this.apiBase}orders/create.php`, orderData);
            
            if (response.data.success) {
                this.showReceipt(response.data.order);
                this.clearCart();
                this.loadSalesStats();
                this.showAlert('Order completed successfully! Receipt generated.', 'success');
            } else {
                this.showAlert(response.data.message || 'Checkout failed', 'danger');
            }
        } catch (error) {
            console.error('Checkout error:', error);
            this.showAlert('Checkout failed. Please try again.', 'danger');
        } finally {
            // Re-enable checkout button
            checkoutBtn.disabled = false;
            checkoutBtn.innerHTML = '<i class="fas fa-credit-card me-2"></i>Checkout';
        }
    }

    showReceipt(order) {
        const receiptContent = document.getElementById('receiptContent');
        const totalAmount = order.items.reduce((sum, item) => sum + parseFloat(item.total_price), 0);
        
        receiptContent.innerHTML = `
            <div class="text-center mb-3">
                <h3><i class="fas fa-coffee text-primary"></i> Milk Tea Shop</h3>
                <p class="mb-1"><strong>123 Tea Street, City</strong></p>
                <p class="mb-1">Phone: (123) 456-7890</p>
                <p class="mb-0">Email: info@milkteashop.com</p>
                <hr class="my-3">
            </div>
            
            <div class="row mb-3">
                <div class="col-6">
                    <strong>Order #:</strong><br>
                    <strong>Date:</strong><br>
                    <strong>Time:</strong><br>
                    <strong>Cashier:</strong><br>
                    <strong>Payment:</strong>
                </div>
                <div class="col-6 text-end">
                    ${order.order_number}<br>
                    ${new Date(order.created_at).toLocaleDateString()}<br>
                    ${new Date(order.created_at).toLocaleTimeString()}<br>
                    ${this.currentUser.full_name}<br>
                    <span class="badge bg-success">${order.payment_method.toUpperCase()}</span>
                </div>
            </div>
            
            <hr>
            
            <div class="mb-3">
                <div class="row mb-2">
                    <div class="col-6"><strong>Item</strong></div>
                    <div class="col-2 text-center"><strong>Qty</strong></div>
                    <div class="col-2 text-center"><strong>Price</strong></div>
                    <div class="col-2 text-end"><strong>Total</strong></div>
                </div>
                ${order.items.map(item => `
                    <div class="row mb-1">
                        <div class="col-6">${item.product_name}</div>
                        <div class="col-2 text-center">${item.quantity}</div>
                        <div class="col-2 text-center">₱${parseFloat(item.unit_price).toFixed(2)}</div>
                        <div class="col-2 text-end">₱${parseFloat(item.total_price).toFixed(2)}</div>
                    </div>
                `).join('')}
            </div>
            
            <hr>
            
            <div class="row mb-3">
                <div class="col-8"><strong>TOTAL AMOUNT:</strong></div>
                <div class="col-4 text-end"><strong>₱${totalAmount.toFixed(2)}</strong></div>
            </div>
            
            <hr>
            
            <div class="text-center">
                <p class="mb-1"><strong>Thank you for your order!</strong></p>
                <p class="mb-1">Please come again!</p>
                <p class="mb-0 small text-muted">Receipt generated on ${new Date().toLocaleString()}</p>
            </div>
        `;

        // Store order data for printing
        this.currentOrder = order;
        this.currentTotalAmount = totalAmount;

        new bootstrap.Modal(document.getElementById('receiptModal')).show();
    }

    clearCart() {
        if (this.cart.length > 0 && confirm('Are you sure you want to clear the cart?')) {
            this.cart = [];
            this.updateCartDisplay();
        } else if (this.cart.length === 0) {
            this.showAlert('Cart is already empty', 'info');
        }
    }

    async loadSalesStats() {
        try {
            const response = await axios.get(`${this.apiBase}orders/cashier_stats.php?cashier_id=${this.currentUser.id}`);
            if (response.data.success) {
                const stats = response.data.data;
                document.getElementById('todaySales').textContent = `₱${stats.today_sales.toFixed(2)}`;
                document.getElementById('todayOrders').textContent = stats.today_orders;
                document.getElementById('avgOrderValue').textContent = `₱${stats.avg_order_value.toFixed(2)}`;
                document.getElementById('topProduct').textContent = stats.top_product || '-';
                
                this.loadSalesHistory();
            }
        } catch (error) {
            console.error('Error loading sales stats:', error);
        }
    }

    async loadSalesHistory() {
        try {
            const response = await axios.get(`${this.apiBase}orders/cashier_history.php?cashier_id=${this.currentUser.id}`);
            if (response.data.success) {
                const tbody = document.querySelector('#salesHistoryTable tbody');
                tbody.innerHTML = '';
                
                response.data.data.forEach(order => {
                    const row = document.createElement('tr');
                    row.innerHTML = `
                        <td>${order.order_number}</td>
                        <td>${order.items_count} items</td>
                        <td>₱${parseFloat(order.total_amount).toFixed(2)}</td>
                        <td>${order.payment_method}</td>
                        <td>${new Date(order.created_at).toLocaleTimeString()}</td>
                        <td>
                            <button class="btn btn-sm btn-outline-info" onclick="cashierManager.viewOrderDetails(${order.id})">
                                <i class="fas fa-eye"></i>
                            </button>
                        </td>
                    `;
                    tbody.appendChild(row);
                });
            }
        } catch (error) {
            console.error('Error loading sales history:', error);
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
        'pos': 'Point of Sale',
        'sales': 'My Sales'
    };
    document.getElementById('pageTitle').textContent = titles[sectionName];
    
    // Load section-specific data
    if (sectionName === 'sales') {
        cashierManager.loadSalesStats();
    }
}

// These functions are now handled directly by the cashierManager instance
// and called via onclick handlers in the HTML

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        AuthManager.logout();
    }
}

function printReceipt() {
    if (!cashierManager.currentOrder) {
        alert('No receipt to print');
        return;
    }

    const order = cashierManager.currentOrder;
    const totalAmount = cashierManager.currentTotalAmount;
    
    const printWindow = window.open('', '', 'height=600,width=400');
    printWindow.document.write(`
        <html>
            <head>
                <title>Receipt - ${order.order_number}</title>
                <style>
                    body { 
                        font-family: 'Courier New', monospace; 
                        padding: 15px; 
                        font-size: 12px;
                        line-height: 1.4;
                    }
                    .text-center { text-align: center; }
                    .text-end { text-align: right; }
                    .text-start { text-align: left; }
                    .row { display: flex; }
                    .col-6 { flex: 0 0 50%; }
                    .col-4 { flex: 0 0 33.33%; }
                    .col-2 { flex: 0 0 16.67%; }
                    .col-8 { flex: 0 0 66.67%; }
                    .mb-3 { margin-bottom: 1rem; }
                    .mb-2 { margin-bottom: 0.5rem; }
                    .mb-1 { margin-bottom: 0.25rem; }
                    .mb-0 { margin-bottom: 0; }
                    .my-3 { margin: 1rem 0; }
                    hr { border: 1px solid #000; margin: 0.5rem 0; }
                    h3 { margin: 0.5rem 0; font-size: 16px; }
                    strong { font-weight: bold; }
                    .badge { padding: 2px 6px; background: #28a745; color: white; border-radius: 3px; font-size: 10px; }
                    @media print {
                        body { padding: 0; }
                        @page { margin: 0.5in; }
                    }
                </style>
            </head>
            <body>
                <div class="text-center mb-3">
                    <h3>☕ Milk Tea Shop</h3>
                    <p class="mb-1"><strong>123 Tea Street, City</strong></p>
                    <p class="mb-1">Phone: (123) 456-7890</p>
                    <p class="mb-0">Email: info@milkteashop.com</p>
                    <hr class="my-3">
                </div>
                
                <div class="row mb-3">
                    <div class="col-6">
                        <strong>Order #:</strong><br>
                        <strong>Date:</strong><br>
                        <strong>Time:</strong><br>
                        <strong>Cashier:</strong><br>
                        <strong>Payment:</strong>
                    </div>
                    <div class="col-6 text-end">
                        ${order.order_number}<br>
                        ${new Date(order.created_at).toLocaleDateString()}<br>
                        ${new Date(order.created_at).toLocaleTimeString()}<br>
                        ${cashierManager.currentUser.full_name}<br>
                        <span class="badge">${order.payment_method.toUpperCase()}</span>
                    </div>
                </div>
                
                <hr>
                
                <div class="mb-3">
                    <div class="row mb-2">
                        <div class="col-6 text-start"><strong>Item</strong></div>
                        <div class="col-2 text-center"><strong>Qty</strong></div>
                        <div class="col-2 text-center"><strong>Price</strong></div>
                        <div class="col-2 text-end"><strong>Total</strong></div>
                    </div>
                    ${order.items.map(item => `
                        <div class="row mb-1">
                            <div class="col-6 text-start">${item.product_name}</div>
                            <div class="col-2 text-center">${item.quantity}</div>
                            <div class="col-2 text-center">₱${parseFloat(item.unit_price).toFixed(2)}</div>
                            <div class="col-2 text-end">₱${parseFloat(item.total_price).toFixed(2)}</div>
                        </div>
                    `).join('')}
                </div>
                
                <hr>
                
                <div class="row mb-3">
                    <div class="col-8 text-start"><strong>TOTAL AMOUNT:</strong></div>
                    <div class="col-4 text-end"><strong>₱${totalAmount.toFixed(2)}</strong></div>
                </div>
                
                <hr>
                
                <div class="text-center">
                    <p class="mb-1"><strong>Thank you for your order!</strong></p>
                    <p class="mb-1">Please come again!</p>
                    <p class="mb-0">Receipt generated on ${new Date().toLocaleString()}</p>
                </div>
            </body>
        </html>
    `);
    printWindow.document.close();
    
    // Auto-print after a short delay
    setTimeout(() => {
        printWindow.print();
        printWindow.close();
    }, 250);
}

// Initialize cashier manager when page loads
let cashierManager;
document.addEventListener('DOMContentLoaded', () => {
    cashierManager = new CashierManager();
});
