const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const Category = require('../models/Category');
const User = require('../models/User');
const Order = require('../models/Order');
const auth = require('../middleware/auth');

// Admin middleware
const isAdmin = async (req, res, next) => {
    try {
        const user = await User.findById(req.userId);
        if (!user || user.role !== 'admin') {
            return res.status(403).json({ message: 'Admin access required' });
        }
        next();
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

// ========== DASHBOARD STATS ==========
router.get('/dashboard', auth, isAdmin, async (req, res) => {
    try {
        const totalProducts = await Product.countDocuments();
        const totalUsers = await User.countDocuments();
        const totalCategories = await Category.countDocuments();
        const totalOrders = await Order.countDocuments();
        const recentOrders = await Order.find().sort({ createdAt: -1 }).limit(5);
        const lowStockProducts = await Product.find({ stock: { $lt: 10 } }).limit(5);
        
        res.json({
            totalProducts,
            totalUsers,
            totalCategories,
            totalOrders,
            recentOrders,
            lowStockProducts
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// ========== PRODUCT MANAGEMENT ==========
// Get all products
router.get('/products', auth, isAdmin, async (req, res) => {
    try {
        const products = await Product.find().sort({ createdAt: -1 });
        res.json(products);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Get single product
router.get('/products/:id', auth, isAdmin, async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) return res.status(404).json({ message: 'Product not found' });
        res.json(product);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// ========== ADD PRODUCT (With cleaning of empty specs/features) ==========
router.post('/products', auth, isAdmin, async (req, res) => {
    try {
        const {
            name, price, comparePrice, category, stock,
            images, shortDescription, fullDescription,
            specifications, features, brand,
            weight, dimensions, warranty, returnPolicy,
            showOnHomepage, showPrice, featured
        } = req.body;
        
        // Validate required fields
        if (!name || !price || !category) {
            return res.status(400).json({ message: 'Name, price and category are required' });
        }
        
        // Clean up empty specifications (remove empty label/value)
        const cleanSpecs = (specifications || []).filter(spec => 
            spec.label && spec.label.trim() !== '' && spec.value && spec.value.trim() !== ''
        );
        
        // Clean up empty features
        const cleanFeatures = (features || []).filter(feature => 
            feature.title && feature.title.trim() !== ''
        );
        
        // Get main image URL from images array
        const mainImageUrl = images?.find(img => img.isMain)?.url || images?.[0]?.url || '';
        
        const product = new Product({
            name: name.trim(),
            price: Number(price),
            comparePrice: comparePrice ? Number(comparePrice) : 0,
            category: category.toLowerCase().trim(),
            stock: stock ? Number(stock) : 10,
            images: images || [],
            image: mainImageUrl,
            mainImage: mainImageUrl,
            shortDescription: shortDescription || '',
            fullDescription: fullDescription || '',
            description: fullDescription || shortDescription || '',
            specifications: cleanSpecs,
            features: cleanFeatures,
            brand: brand || '',
            weight: weight || '',
            dimensions: dimensions || '',
            warranty: warranty || '1 Year',
            returnPolicy: returnPolicy || '30 days return policy',
            showOnHomepage: showOnHomepage !== false,
            showPrice: showPrice !== false,
            featured: featured || false
        });
        
        await product.save();
        console.log(`✅ Product added: ${name}`);
        res.status(201).json({ message: 'Product added successfully', product });
    } catch (error) {
        console.error('Add product error:', error);
        res.status(500).json({ message: 'Server error: ' + error.message });
    }
});

// ========== UPDATE PRODUCT ==========
router.put('/products/:id', auth, isAdmin, async (req, res) => {
    try {
        const {
            name, price, comparePrice, category, stock,
            images, shortDescription, fullDescription,
            specifications, features, brand,
            weight, dimensions, warranty, returnPolicy,
            showOnHomepage, showPrice, featured
        } = req.body;
        
        // Clean up empty specifications
        const cleanSpecs = (specifications || []).filter(spec => 
            spec.label && spec.label.trim() !== '' && spec.value && spec.value.trim() !== ''
        );
        
        // Clean up empty features
        const cleanFeatures = (features || []).filter(feature => 
            feature.title && feature.title.trim() !== ''
        );
        
        // Get main image URL
        const mainImageUrl = images?.find(img => img.isMain)?.url || images?.[0]?.url || '';
        
        const product = await Product.findByIdAndUpdate(
            req.params.id,
            {
                name: name?.trim(),
                price: price ? Number(price) : 0,
                comparePrice: comparePrice ? Number(comparePrice) : 0,
                category: category?.toLowerCase().trim(),
                stock: stock ? Number(stock) : 10,
                images: images || [],
                image: mainImageUrl,
                mainImage: mainImageUrl,
                shortDescription: shortDescription || '',
                fullDescription: fullDescription || '',
                description: fullDescription || shortDescription || '',
                specifications: cleanSpecs,
                features: cleanFeatures,
                brand: brand || '',
                weight: weight || '',
                dimensions: dimensions || '',
                warranty: warranty || '1 Year',
                returnPolicy: returnPolicy || '30 days return policy',
                showOnHomepage: showOnHomepage !== false,
                showPrice: showPrice !== false,
                featured: featured || false
            },
            { new: true, runValidators: true }
        );
        
        if (!product) return res.status(404).json({ message: 'Product not found' });
        
        console.log(`✅ Product updated: ${product.name}`);
        res.json({ message: 'Product updated successfully', product });
    } catch (error) {
        console.error('Update product error:', error);
        res.status(500).json({ message: 'Server error: ' + error.message });
    }
});

// ========== DELETE PRODUCT ==========
router.delete('/products/:id', auth, isAdmin, async (req, res) => {
    try {
        const product = await Product.findByIdAndDelete(req.params.id);
        if (!product) return res.status(404).json({ message: 'Product not found' });
        console.log(`✅ Product deleted: ${product.name}`);
        res.json({ message: 'Product deleted successfully' });
    } catch (error) {
        console.error('Delete product error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// ========== CATEGORY MANAGEMENT ==========
router.get('/categories', auth, isAdmin, async (req, res) => {
    try {
        const categories = await Category.find().sort({ name: 1 });
        res.json(categories);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

router.post('/categories', auth, isAdmin, async (req, res) => {
    try {
        const { name, icon } = req.body;
        if (!name) return res.status(400).json({ message: 'Category name is required' });
        
        const existing = await Category.findOne({ name: name.toLowerCase() });
        if (existing) return res.status(400).json({ message: 'Category already exists' });
        
        const category = new Category({ 
            name: name.toLowerCase().trim(), 
            icon: icon || 'fas fa-tag',
            active: true
        });
        await category.save();
        console.log(`✅ Category added: ${name}`);
        res.status(201).json({ message: 'Category added successfully', category });
    } catch (error) {
        console.error('Add category error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

router.put('/categories/:id', auth, isAdmin, async (req, res) => {
    try {
        const { name, icon } = req.body;
        const category = await Category.findByIdAndUpdate(
            req.params.id,
            { name: name?.toLowerCase().trim(), icon: icon || 'fas fa-tag' },
            { new: true }
        );
        if (!category) return res.status(404).json({ message: 'Category not found' });
        console.log(`✅ Category updated: ${category.name}`);
        res.json({ message: 'Category updated successfully', category });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

router.delete('/categories/:id', auth, isAdmin, async (req, res) => {
    try {
        const category = await Category.findByIdAndDelete(req.params.id);
        if (!category) return res.status(404).json({ message: 'Category not found' });
        console.log(`✅ Category deleted: ${category.name}`);
        res.json({ message: 'Category deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// ========== USER MANAGEMENT ==========
router.get('/users', auth, isAdmin, async (req, res) => {
    try {
        const users = await User.find().select('-password').sort({ createdAt: -1 });
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

router.put('/users/:id/role', auth, isAdmin, async (req, res) => {
    try {
        const { role } = req.body;
        if (!role || !['user', 'admin'].includes(role)) {
            return res.status(400).json({ message: 'Invalid role' });
        }
        const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true }).select('-password');
        if (!user) return res.status(404).json({ message: 'User not found' });
        console.log(`✅ User role updated: ${user.email} -> ${role}`);
        res.json({ message: 'User role updated successfully', user });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// ========== ORDER MANAGEMENT ==========
router.get('/orders', auth, isAdmin, async (req, res) => {
    try {
        const orders = await Order.find().sort({ createdAt: -1 });
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

router.get('/orders/:orderId', auth, isAdmin, async (req, res) => {
    try {
        const order = await Order.findOne({ orderId: req.params.orderId });
        if (!order) return res.status(404).json({ message: 'Order not found' });
        res.json(order);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

router.put('/orders/:orderId/status', auth, isAdmin, async (req, res) => {
    try {
        const { status } = req.body;
        const validStatuses = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];
        
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ message: 'Invalid status' });
        }
        
        const order = await Order.findOneAndUpdate(
            { orderId: req.params.orderId },
            { status, updatedAt: Date.now() },
            { new: true }
        );
        if (!order) return res.status(404).json({ message: 'Order not found' });
        
        console.log(`✅ Order ${order.orderId} status updated to: ${status}`);
        res.json({ message: 'Order status updated successfully', order });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;