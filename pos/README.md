# Milk Tea Shop POS System

A comprehensive Point of Sale (POS) system designed specifically for milk tea shops, featuring admin and cashier dashboards with real-time sales tracking.

## Features

### Admin Dashboard
- **User Management**: Create and manage admin and cashier accounts
- **Product Management**: Add, edit, and manage milk tea products with categories
- **Sales Reports**: View detailed sales reports with date filtering and cashier filtering
- **Real-time Dashboard**: Live statistics including daily sales, orders, and top products
- **24/7 Sales Tracking**: Monitor sales performance around the clock

### Cashier Dashboard
- **Point of Sale Interface**: Easy-to-use product selection with visual cards
- **Shopping Cart**: Add/remove items with quantity controls
- **Multiple Payment Methods**: Support for Cash, Card, and Digital payments
- **Receipt Generation**: Print-ready receipts with order details
- **Sales Tracking**: Personal sales statistics and order history
- **Product Search**: Quick product search functionality

### System Features
- **Secure Authentication**: Role-based access control
- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **Real-time Updates**: Live data synchronization
- **Database Management**: MySQL database with proper relationships
- **API-driven**: RESTful API architecture with Axios for frontend communication

## Technology Stack

- **Frontend**: HTML5, CSS3, JavaScript (ES6+), Bootstrap 5
- **Backend**: PHP 7.4+
- **Database**: MySQL 5.7+
- **HTTP Client**: Axios
- **Icons**: Font Awesome 6
- **Data Tables**: DataTables.js

## Installation & Setup

### Prerequisites
- XAMPP (or similar LAMP/WAMP stack)
- PHP 7.4 or higher
- MySQL 5.7 or higher
- Web browser (Chrome, Firefox, Safari, Edge)

### Setup Instructions

1. **Clone/Download the Project**
   ```bash
   # Place the project files in your XAMPP htdocs directory
   # For example: C:\xampp\htdocs\pos\
   ```

2. **Database Setup**
   - Start XAMPP and ensure Apache and MySQL are running
   - Open phpMyAdmin (http://localhost/phpmyadmin)
   - Import the `database.sql` file to create the database and sample data

3. **Database Configuration**
   - The database configuration is in `api/config/database.php`
   - Default settings:
     - Host: localhost
     - Database: milk_tea_pos
     - Username: root
     - Password: (empty)

4. **Access the Application**
   - Open your web browser
   - Navigate to: `http://localhost/pos/`
   - You should see the login page

### Default Login Credentials

**Admin Account:**
- Username: `admin`
- Password: `admin123`

**Cashier Account:**
- Username: `cashier1`
- Password: `password`

## Project Structure

```
pos/
├── index.html                 # Main login page
├── database.sql              # Database schema and sample data
├── README.md                 # This file
├── api/                      # Backend API endpoints
│   ├── config/
│   │   └── database.php      # Database configuration
│   ├── auth/
│   │   └── login.php         # Authentication endpoint
│   ├── dashboard/
│   │   └── stats.php         # Dashboard statistics
│   ├── orders/
│   │   ├── create.php        # Create new order
│   │   ├── recent.php        # Recent orders
│   │   ├── reports.php       # Sales reports
│   │   ├── cashier_stats.php # Cashier statistics
│   │   └── cashier_history.php # Cashier order history
│   ├── products/
│   │   ├── list.php          # Product listing
│   │   ├── create.php        # Create product
│   │   ├── delete.php        # Delete product
│   │   └── top.php           # Top selling products
│   └── users/
│       ├── list.php          # User listing
│       ├── create.php        # Create user
│       ├── delete.php        # Delete user
│       └── cashiers.php      # Cashier listing
├── js/                       # JavaScript files
│   ├── auth.js              # Authentication management
│   ├── admin.js             # Admin dashboard functionality
│   └── cashier.js           # Cashier dashboard functionality
├── admin/
│   └── dashboard.html        # Admin dashboard interface
└── cashier/
    └── dashboard.html        # Cashier dashboard interface
```

## Usage Guide

### For Administrators

1. **Login** with admin credentials
2. **Dashboard Overview**: View daily statistics and recent sales
3. **User Management**: Create new cashier accounts or manage existing users
4. **Product Management**: Add new milk tea products with categories and pricing
5. **Sales Reports**: Filter and view detailed sales reports by date and cashier

### For Cashiers

1. **Login** with cashier credentials
2. **Point of Sale**: Select products from the visual grid
3. **Manage Cart**: Adjust quantities and remove items as needed
4. **Select Payment Method**: Choose between Cash, Card, or Digital payment
5. **Complete Order**: Process payment and generate receipt
6. **View Sales**: Check personal sales statistics and order history

## API Endpoints

### Authentication
- `POST /api/auth/login.php` - User login

### Dashboard
- `GET /api/dashboard/stats.php` - Dashboard statistics

### Products
- `GET /api/products/list.php` - List all products
- `POST /api/products/create.php` - Create new product
- `DELETE /api/products/delete.php?id={id}` - Delete product
- `GET /api/products/top.php` - Top selling products

### Users
- `GET /api/users/list.php` - List all users
- `POST /api/users/create.php` - Create new user
- `DELETE /api/users/delete.php?id={id}` - Delete user
- `GET /api/users/cashiers.php` - List cashiers only

### Orders
- `POST /api/orders/create.php` - Create new order
- `GET /api/orders/recent.php` - Recent orders
- `GET /api/orders/reports.php` - Sales reports with filters
- `GET /api/orders/cashier_stats.php?cashier_id={id}` - Cashier statistics
- `GET /api/orders/cashier_history.php?cashier_id={id}` - Cashier order history

## Customization

### Adding New Product Categories
1. Edit the category options in `admin/dashboard.html` (Add Product Modal)
2. Update the database to include new categories in the `products` table

### Modifying Payment Methods
1. Update payment method options in both admin and cashier dashboards
2. Modify the validation in `api/orders/create.php`

### Styling Customization
- CSS styles are embedded in each HTML file
- Color scheme uses CSS gradients for modern appearance
- Responsive design using Bootstrap 5 grid system

## Security Features

- Password hashing using PHP's `password_hash()` function
- SQL injection prevention with prepared statements
- Role-based access control
- Input validation and sanitization
- CORS headers for API security

## Troubleshooting

### Common Issues

1. **Database Connection Error**
   - Verify XAMPP MySQL service is running
   - Check database credentials in `api/config/database.php`
   - Ensure database `milk_tea_pos` exists

2. **Login Issues**
   - Use default credentials: admin/password or cashier1/password
   - Check browser console for JavaScript errors
   - Verify API endpoints are accessible

3. **Products Not Loading**
   - Check if database has sample products
   - Verify `api/products/list.php` is working
   - Check browser network tab for API errors

4. **Styling Issues**
   - Ensure Bootstrap and Font Awesome CDNs are accessible
   - Check for JavaScript console errors
   - Verify all CSS/JS files are loading properly

### Performance Optimization

- Enable MySQL query caching
- Optimize database indexes for large datasets
- Implement pagination for large product lists
- Use CDN for external libraries

## Future Enhancements

- Inventory management
- Customer management system
- Advanced reporting with charts
- Mobile app development
- Barcode scanning support
- Multi-location support
- Employee time tracking
- Loyalty program integration

## Support

For technical support or feature requests, please check the code documentation or create an issue in the project repository.

## License

This project is created for educational and commercial use. Please ensure compliance with your local regulations when implementing in a business environment.
