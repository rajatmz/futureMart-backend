require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Product = require('../models/Product');
const { ROLES, VENDOR_STATUS, PRODUCT_STATUS } = require('../config/constants');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connected for seeding...');
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

const seedData = async () => {
  try {
    await connectDB();

    // Clear existing data
    console.log('Clearing existing data...');
    await User.deleteMany({});
    await Product.deleteMany({});

    // Create Admin
    console.log('Creating admin user...');
    const admin = await User.create({
      name: 'Admin User',
      email: process.env.ADMIN_EMAIL || 'admin@futuremart.com',
      password: process.env.ADMIN_PASSWORD || 'Admin@123',
      role: ROLES.ADMIN,
      phone: '9999999999',
      isActive: true
    });
    console.log(`Admin created: ${admin.email}`);

    // Create Vendors
    console.log('Creating vendors...');

    const vendor1 = await User.create({
      name: 'Tech Store Vendor',
      email: 'vendor1@futuremart.com',
      password: 'Vendor@123',
      role: ROLES.VENDOR,
      vendorStatus: VENDOR_STATUS.APPROVED,
      businessName: 'Tech Store',
      businessDescription: 'Best electronics and gadgets store',
      phone: '9876543210',
      isActive: true
    });

    const vendor2 = await User.create({
      name: 'Fashion Hub Vendor',
      email: 'vendor2@futuremart.com',
      password: 'Vendor@123',
      role: ROLES.VENDOR,
      vendorStatus: VENDOR_STATUS.APPROVED,
      businessName: 'Fashion Hub',
      businessDescription: 'Trendy fashion and accessories',
      phone: '9876543211',
      isActive: true
    });

    const vendor3 = await User.create({
      name: 'Pending Vendor',
      email: 'vendor3@futuremart.com',
      password: 'Vendor@123',
      role: ROLES.VENDOR,
      vendorStatus: VENDOR_STATUS.PENDING,
      businessName: 'New Shop',
      businessDescription: 'Awaiting approval',
      phone: '9876543212',
      isActive: true
    });

    console.log('Vendors created');

    // Create Customers
    console.log('Creating customers...');

    const customer1 = await User.create({
      name: 'John Doe',
      email: 'john@customer.com',
      password: 'Customer@123',
      role: ROLES.CUSTOMER,
      phone: '9123456780',
      address: {
        street: '123 Main Street',
        city: 'Mumbai',
        state: 'Maharashtra',
        zipCode: '400001',
        country: 'India'
      },
      isActive: true
    });

    const customer2 = await User.create({
      name: 'Jane Smith',
      email: 'jane@customer.com',
      password: 'Customer@123',
      role: ROLES.CUSTOMER,
      phone: '9123456781',
      address: {
        street: '456 Park Avenue',
        city: 'Delhi',
        state: 'Delhi',
        zipCode: '110001',
        country: 'India'
      },
      isActive: true
    });

    console.log('Customers created');

    // Create Products for Vendor 1 (Tech Store)
    console.log('Creating products...');
    const techProducts = [
      {
        productName: 'Wireless Bluetooth Headphones',
        description: 'High-quality wireless headphones with noise cancellation and 30-hour battery life.',
        price: 2999,
        discountPrice: 2499,
        stock: 50,
        sku: 'TECH-HP-001',
        category: 'Electronics',
        vendorId: vendor1._id,
        status: PRODUCT_STATUS.ACTIVE
      },
      {
        productName: 'Smart Watch Pro',
        description: 'Advanced smartwatch with health monitoring, GPS, and water resistance.',
        price: 5999,
        discountPrice: 4999,
        stock: 30,
        sku: 'TECH-SW-002',
        category: 'Electronics',
        vendorId: vendor1._id,
        status: PRODUCT_STATUS.ACTIVE
      },
      {
        productName: 'Portable Power Bank 20000mAh',
        description: 'Fast charging power bank with dual USB ports and LED indicator.',
        price: 1499,
        stock: 100,
        sku: 'TECH-PB-003',
        category: 'Electronics',
        vendorId: vendor1._id,
        status: PRODUCT_STATUS.ACTIVE
      },
      {
        productName: 'USB-C Hub 7-in-1',
        description: 'Multi-port USB-C hub with HDMI, USB 3.0, SD card reader, and ethernet.',
        price: 1999,
        discountPrice: 1599,
        stock: 25,
        sku: 'TECH-UH-004',
        category: 'Electronics',
        vendorId: vendor1._id,
        status: PRODUCT_STATUS.ACTIVE
      },
      {
        productName: 'Mechanical Gaming Keyboard',
        description: 'RGB mechanical keyboard with blue switches and programmable keys.',
        price: 3499,
        stock: 40,
        sku: 'TECH-KB-005',
        category: 'Electronics',
        vendorId: vendor1._id,
        status: PRODUCT_STATUS.ACTIVE
      }
    ];

    // Create Products for Vendor 2 (Fashion Hub)
    const fashionProducts = [
      {
        productName: 'Men\'s Casual Cotton Shirt',
        description: 'Comfortable 100% cotton casual shirt available in multiple colors.',
        price: 1299,
        discountPrice: 999,
        stock: 75,
        sku: 'FASH-MS-001',
        category: 'Clothing',
        vendorId: vendor2._id,
        status: PRODUCT_STATUS.ACTIVE
      },
      {
        productName: 'Women\'s Designer Handbag',
        description: 'Elegant designer handbag with premium leather finish.',
        price: 2999,
        discountPrice: 2499,
        stock: 20,
        sku: 'FASH-HB-002',
        category: 'Accessories',
        vendorId: vendor2._id,
        status: PRODUCT_STATUS.ACTIVE
      },
      {
        productName: 'Unisex Sunglasses UV Protection',
        description: 'Stylish sunglasses with 100% UV protection and polarized lenses.',
        price: 799,
        stock: 60,
        sku: 'FASH-SG-003',
        category: 'Accessories',
        vendorId: vendor2._id,
        status: PRODUCT_STATUS.ACTIVE
      },
      {
        productName: 'Men\'s Running Shoes',
        description: 'Lightweight running shoes with cushioned sole and breathable mesh.',
        price: 2499,
        discountPrice: 1999,
        stock: 45,
        sku: 'FASH-SH-004',
        category: 'Footwear',
        vendorId: vendor2._id,
        status: PRODUCT_STATUS.ACTIVE
      },
      {
        productName: 'Women\'s Denim Jacket',
        description: 'Classic denim jacket with modern fit and vintage wash.',
        price: 1899,
        stock: 35,
        sku: 'FASH-DJ-005',
        category: 'Clothing',
        vendorId: vendor2._id,
        status: PRODUCT_STATUS.ACTIVE
      }
    ];

    await Product.insertMany([...techProducts, ...fashionProducts]);
    console.log('Products created');

    console.log('\n========================================');
    console.log('Seed data created successfully!');
    console.log('========================================\n');
    console.log('Login Credentials:');
    console.log('------------------');
    console.log('Admin:');
    console.log(`  Email: ${process.env.ADMIN_EMAIL || 'admin@futuremart.com'}`);
    console.log(`  Password: ${process.env.ADMIN_PASSWORD || 'Admin@123'}`);
    console.log('\nVendors (Approved):');
    console.log('  Email: vendor1@futuremart.com | Password: Vendor@123');
    console.log('  Email: vendor2@futuremart.com | Password: Vendor@123');
    console.log('\nVendor (Pending):');
    console.log('  Email: vendor3@futuremart.com | Password: Vendor@123');
    console.log('\nCustomers:');
    console.log('  Email: john@customer.com | Password: Customer@123');
    console.log('  Email: jane@customer.com | Password: Customer@123');
    console.log('\n========================================\n');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedData();
