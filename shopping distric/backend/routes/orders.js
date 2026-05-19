const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const User = require('../models/User');
const auth = require('../middleware/auth');

// Create order from cart
router.post('/create', auth, async (req, res) => {
    try {
        const { shippingAddress, paymentMethod } = req.body;
        
        const cart = await Cart.findOne({ userId: req.userId });
        if (!cart || cart.items.length === 0) {
            return res.status(400).json({ message: 'Cart is empty' });
        }
        
        let totalAmount = 0;
        cart.items.forEach(item => {
            totalAmount += item.price * item.quantity;
        });
        
        const deliveryCharges = totalAmount > 999 ? 0 : 40;
        const discount = 0;
        const finalAmount = totalAmount + deliveryCharges - discount;
        
        const user = await User.findById(req.userId);
        
        const order = new Order({
            userId: req.userId,
            items: cart.items.map(item => ({
                productId: item.productId,
                productName: item.productName,
                productImage: item.productImage,
                price: item.price,
                quantity: item.quantity
            })),
            totalAmount,
            deliveryCharges,
            discount,
            finalAmount,
            shippingAddress: shippingAddress || {
                fullName: user.name,
                phone: user.phone,
                address: user.location?.address || 'Not specified',
                city: user.location?.countryName || 'Not specified'
            },
            paymentMethod: paymentMethod || 'cod',
            trackingHistory: [{
                status: 'pending',
                description: 'Order has been placed successfully',
                timestamp: new Date()
            }]
        });
        
        await order.save();
        
        cart.items = [];
        cart.updatedAt = Date.now();
        await cart.save();
        
        console.log('✅ Order created:', order.orderId);
        res.status(201).json({ message: 'Order placed successfully', order });
        
    } catch (error) {
        console.error('Create order error:', error);
        res.status(500).json({ message: 'Server error: ' + error.message });
    }
});

// Get user's orders
router.get('/my-orders', auth, async (req, res) => {
    try {
        const orders = await Order.find({ userId: req.userId }).sort({ createdAt: -1 });
        console.log(`📦 Found ${orders.length} orders for user ${req.userId}`);
        res.json(orders);
    } catch (error) {
        console.error('Error fetching orders:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get single order details
router.get('/:orderId', auth, async (req, res) => {
    try {
        const order = await Order.findOne({ orderId: req.params.orderId, userId: req.userId });
        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }
        res.json(order);
    } catch (error) {
        console.error('Error fetching order:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Cancel order
router.put('/cancel/:orderId', auth, async (req, res) => {
    try {
        const order = await Order.findOne({ orderId: req.params.orderId, userId: req.userId });
        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }
        
        if (order.status !== 'pending' && order.status !== 'confirmed') {
            return res.status(400).json({ message: 'Order cannot be cancelled now' });
        }
        
        order.status = 'cancelled';
        order.updatedAt = Date.now();
        order.trackingHistory.push({
            status: 'cancelled',
            description: 'Order has been cancelled',
            timestamp: new Date()
        });
        await order.save();
        
        res.json({ message: 'Order cancelled successfully', order });
    } catch (error) {
        console.error('Cancel order error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get tracking info
router.get('/tracking/:orderId', auth, async (req, res) => {
    try {
        const order = await Order.findOne({ orderId: req.params.orderId, userId: req.userId });
        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }
        
        const trackingSteps = ['pending', 'confirmed', 'processing', 'shipped', 'delivered'];
        const currentStepIndex = trackingSteps.indexOf(order.status);
        
        const steps = trackingSteps.map((step, index) => ({
            key: step,
            label: step === 'pending' ? 'Order Placed' : step === 'confirmed' ? 'Confirmed' : step === 'processing' ? 'Processing' : step === 'shipped' ? 'Shipped' : 'Delivered',
            icon: step === 'pending' ? 'fa-clock' : step === 'confirmed' ? 'fa-check' : step === 'processing' ? 'fa-cogs' : step === 'shipped' ? 'fa-truck' : 'fa-home',
            completed: index <= currentStepIndex
        }));
        
        res.json({
            orderId: order.orderId,
            status: order.status,
            trackingNumber: order.trackingNumber,
            courierName: order.courierName,
            estimatedDelivery: order.estimatedDelivery,
            history: order.trackingHistory || [],
            steps: steps
        });
    } catch (error) {
        console.error('Tracking error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;