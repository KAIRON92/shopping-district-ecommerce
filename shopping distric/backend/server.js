const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const path = require('path');
const multer = require('multer');
const fs = require('fs');

dotenv.config();

const app = express();

// ========== MIDDLEWARE ==========
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// ========== CREATE UPLOADS FOLDER IF NOT EXISTS ==========
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
    console.log('📁 Uploads folder created');
}

// Serve uploaded files statically
app.use('/uploads', express.static(uploadDir));

// ========== MULTER CONFIGURATION FOR FILE UPLOADS ==========
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

const fileFilter = (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
        cb(null, true);
    } else {
        cb(new Error('Only image files are allowed'), false);
    }
};

const upload = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB per file
    fileFilter: fileFilter
});

// ========== UPLOAD ROUTES ==========
// Upload multiple images
app.post('/api/upload', upload.array('images', 10), (req, res) => {
    try {
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({ message: 'No files uploaded' });
        }
        
        const imageUrls = req.files.map(file => ({
            url: `http://localhost:5000/uploads/${file.filename}`,
            filename: file.filename,
            isMain: false
        }));
        
        console.log(`✅ Uploaded ${imageUrls.length} images`);
        res.json({ images: imageUrls });
    } catch (error) {
        console.error('Upload error:', error);
        res.status(500).json({ message: 'Upload failed', error: error.message });
    }
});

// Upload single image
app.post('/api/upload/single', upload.single('image'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }
        
        res.json({
            url: `http://localhost:5000/uploads/${req.file.filename}`,
            filename: req.file.filename
        });
    } catch (error) {
        console.error('Upload error:', error);
        res.status(500).json({ message: 'Upload failed' });
    }
});

// ========== MONGODB CONNECTION ==========
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/shopping_district';

mongoose.connect(MONGODB_URI)
.then(() => {
    console.log('✅ MongoDB Connected to shopping_district database');
    seedDatabase();
}).catch(err => {
    console.error('❌ MongoDB Error:', err);
});

// ==================== AUTO SEED DATABASE ====================
async function seedDatabase() {
    try {
        const User = require('./models/User');
        const Product = require('./models/Product');
        const Category = require('./models/Category');
        
        // Check if admin exists
        const adminExists = await User.findOne({ email: 'admin@shoppingdistrict.com' });
        if (!adminExists) {
            const hashedPassword = await bcrypt.hash('123456', 10);
            const admin = new User({
                name: 'Administrator',
                email: 'admin@shoppingdistrict.com',
                phone: '9999999999',
                password: hashedPassword,
                role: 'admin'
            });
            await admin.save();
            console.log('✅ Admin user created - Email: admin@shoppingdistrict.com, Password: 123456');
        }
        
        // Check if default categories exist
        const categoryCount = await Category.countDocuments();
        if (categoryCount === 0) {
            const defaultCategories = [
                { name: 'electronics', icon: 'fas fa-laptop' },
                { name: 'fashion', icon: 'fas fa-tshirt' },
                { name: 'footwear', icon: 'fas fa-shoe-prints' },
                { name: 'accessories', icon: 'fas fa-clock' },
                { name: 'home', icon: 'fas fa-home' },
                { name: 'beauty', icon: 'fas fa-spa' },
                { name: 'sports', icon: 'fas fa-futbol' },
                { name: 'books', icon: 'fas fa-book' }
            ];
            await Category.insertMany(defaultCategories);
            console.log(`✅ ${defaultCategories.length} default categories created`);
        }
        
        // Check if products exist
        const productCount = await Product.countDocuments();
        if (productCount === 0) {
            const sampleProducts = [
                {
                    name: 'Nike Air Max Shoes',
                    price: 3254,
                    comparePrice: 5999,
                    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400',
                    category: 'footwear',
                    shortDescription: 'Premium Nike shoes with comfortable fit',
                    fullDescription: 'Experience ultimate comfort with Nike Air Max. Features responsive cushioning, breathable mesh upper, and durable rubber outsole.',
                    stock: 50,
                    showOnHomepage: true,
                    showPrice: true,
                    brand: 'Nike',
                    specifications: [
                        { label: 'Brand', value: 'Nike' },
                        { label: 'Color', value: 'Black/White' },
                        { label: 'Size', value: '6-11 US' },
                        { label: 'Material', value: 'Mesh, Rubber' }
                    ],
                    features: [
                        { title: 'Air Max cushioning' },
                        { title: 'Breathable mesh upper' },
                        { title: 'Durable rubber outsole' }
                    ]
                },
                {
                    name: 'Premium Leather Jacket',
                    price: 704704,
                    comparePrice: 89999,
                    image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=400',
                    category: 'fashion',
                    shortDescription: 'Premium genuine leather jacket',
                    fullDescription: 'Classic genuine leather jacket. Perfect for casual and formal occasions. High-quality material ensures durability.',
                    stock: 25,
                    showOnHomepage: true,
                    showPrice: true,
                    brand: 'UrbanStyle',
                    specifications: [
                        { label: 'Brand', value: 'UrbanStyle' },
                        { label: 'Material', value: 'Genuine Leather' },
                        { label: 'Color', value: 'Black' },
                        { label: 'Size', value: 'S,M,L,XL' }
                    ],
                    features: [
                        { title: '100% Genuine Leather' },
                        { title: 'Premium YKK zippers' },
                        { title: 'Inner lining for comfort' }
                    ]
                },
                {
                    name: 'Smart Watch Pro',
                    price: 4999,
                    comparePrice: 9999,
                    image: 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=400',
                    category: 'electronics',
                    shortDescription: 'Smart watch with health tracking',
                    fullDescription: 'Advanced smart watch featuring heart rate monitor, GPS, sleep tracking, and 7-day battery life. Compatible with iOS and Android.',
                    stock: 100,
                    showOnHomepage: true,
                    showPrice: true,
                    brand: 'TechGear',
                    specifications: [
                        { label: 'Brand', value: 'TechGear' },
                        { label: 'Display', value: '1.4" AMOLED' },
                        { label: 'Battery', value: '7 days' },
                        { label: 'Waterproof', value: 'IP68' }
                    ],
                    features: [
                        { title: 'Heart Rate Monitor' },
                        { title: 'GPS Tracking' },
                        { title: 'Sleep Analysis' }
                    ]
                },
                {
                    name: 'Wireless Headphones',
                    price: 2999,
                    comparePrice: 5999,
                    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400',
                    category: 'electronics',
                    shortDescription: 'Noise cancellation headphones',
                    fullDescription: 'Premium wireless headphones with active noise cancellation, 30-hour battery life, and crystal clear sound quality.',
                    stock: 75,
                    showOnHomepage: true,
                    showPrice: true,
                    brand: 'AudioPro',
                    specifications: [
                        { label: 'Brand', value: 'AudioPro' },
                        { label: 'Battery', value: '30 hours' },
                        { label: 'Connectivity', value: 'Bluetooth 5.0' },
                        { label: 'Noise Cancellation', value: 'Active' }
                    ],
                    features: [
                        { title: 'Active Noise Cancellation' },
                        { title: '30-hour battery life' },
                        { title: 'Quick charge support' }
                    ]
                },
                {
                    name: 'Cotton Casual T-Shirt',
                    price: 999,
                    comparePrice: 1999,
                    image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400',
                    category: 'fashion',
                    shortDescription: 'Premium cotton t-shirt',
                    fullDescription: 'Comfortable 100% cotton t-shirt. Perfect for everyday wear. Available in multiple colors and sizes.',
                    stock: 200,
                    showOnHomepage: true,
                    showPrice: true,
                    brand: 'ComfortWear',
                    specifications: [
                        { label: 'Brand', value: 'ComfortWear' },
                        { label: 'Material', value: '100% Cotton' },
                        { label: 'Sizes', value: 'S,M,L,XL,XXL' },
                        { label: 'Colors', value: 'Black, White, Blue' }
                    ],
                    features: [
                        { title: '100% Premium Cotton' },
                        { title: 'Breathable fabric' },
                        { title: 'Machine washable' }
                    ]
                }
            ];
            
            await Product.insertMany(sampleProducts);
            console.log(`✅ ${sampleProducts.length} sample products created`);
        }
    } catch (error) {
        console.error('❌ Seeding error:', error);
    }
}

// ========== ROUTES ==========
app.use('/api/auth', require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/cart', require('./routes/cart'));
app.use('/api/wishlist', require('./routes/wishlist'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/address', require('./routes/address'));
app.use('/api/payments', require('./routes/payments'));
app.use('/api/invoice', require('./routes/invoice'));
app.use('/api/admin', require('./routes/admin'));

// ========== ERROR HANDLING FOR MULTER ==========
app.use((err, req, res, next) => {
    if (err instanceof multer.MulterError) {
        if (err.code === 'FILE_TOO_LARGE') {
            return res.status(413).json({ message: 'File too large. Max size 5MB' });
        }
        return res.status(400).json({ message: err.message });
    }
    if (err.message === 'Only image files are allowed') {
        return res.status(400).json({ message: err.message });
    }
    next(err);
});

// ========== START SERVER ==========
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`📍 API URL: http://localhost:${PORT}/api`);
    console.log(`📁 Uploads folder: ${uploadDir}`);
});