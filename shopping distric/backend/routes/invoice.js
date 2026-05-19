const express = require('express');
const router = express.Router();
const PDFDocument = require('pdfkit');
const Order = require('../models/Order');
const User = require('../models/User');
const auth = require('../middleware/auth');

router.get('/download/:orderId', auth, async (req, res) => {
    try {
        const order = await Order.findOne({ orderId: req.params.orderId, userId: req.userId });
        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }
        
        const user = await User.findById(req.userId);
        
        const doc = new PDFDocument({ margin: 50 });
        
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=Invoice_${order.orderId}.pdf`);
        
        doc.pipe(res);
        
        // Header
        doc.fontSize(22).font('Helvetica-Bold').text('SHOPPING DISTRICT', { align: 'center' });
        doc.fontSize(10).font('Helvetica').text('Premium E-Commerce Platform', { align: 'center' });
        doc.moveDown();
        
        // Divider
        doc.strokeColor('#dd4d0a').lineWidth(1).moveTo(50, doc.y).lineTo(550, doc.y).stroke();
        doc.moveDown(0.5);
        
        // Invoice Title
        doc.fontSize(16).font('Helvetica-Bold').text('TAX INVOICE', { align: 'center' });
        doc.moveDown();
        
        // Order Info
        doc.fontSize(10).font('Helvetica');
        doc.text(`Invoice Number: INV-${order.orderId}`, 50, doc.y);
        doc.text(`Invoice Date: ${new Date().toLocaleDateString('en-IN')}`, 350, doc.y - 12);
        doc.text(`Order ID: ${order.orderId}`, 50, doc.y);
        doc.text(`Order Date: ${new Date(order.createdAt).toLocaleDateString('en-IN')}`, 350, doc.y - 12);
        doc.text(`Order Status: ${order.status.toUpperCase()}`, 50, doc.y);
        doc.moveDown(1.5);
        
        // Shipping Address
        doc.fontSize(12).font('Helvetica-Bold').text('Shipping Address', { underline: true });
        doc.fontSize(10).font('Helvetica');
        doc.text(order.shippingAddress?.fullName || user.name);
        doc.text(order.shippingAddress?.address || 'Not specified');
        doc.text(`Phone: ${order.shippingAddress?.phone || user.phone}`);
        doc.moveDown();
        
        // Items Table Header
        let y = doc.y;
        doc.fontSize(10).font('Helvetica-Bold');
        doc.text('SL', 50, y);
        doc.text('Product Description', 80, y);
        doc.text('Price', 350, y);
        doc.text('Qty', 420, y);
        doc.text('Total', 480, y);
        doc.moveDown();
        
        // Divider
        doc.strokeColor('#ddd').lineWidth(0.5).moveTo(50, doc.y).lineTo(550, doc.y).stroke();
        
        // Items
        let sl = 1;
        doc.font('Helvetica');
        order.items.forEach(item => {
            const itemTotal = item.price * item.quantity;
            doc.text(sl.toString(), 50, doc.y);
            doc.text(item.productName.substring(0, 35), 80, doc.y);
            doc.text(`₹${item.price.toLocaleString('en-IN')}`, 350, doc.y);
            doc.text(item.quantity.toString(), 420, doc.y);
            doc.text(`₹${itemTotal.toLocaleString('en-IN')}`, 480, doc.y);
            doc.moveDown(0.7);
            sl++;
        });
        
        doc.moveDown();
        
        // Divider
        doc.strokeColor('#ddd').lineWidth(0.5).moveTo(50, doc.y).lineTo(550, doc.y).stroke();
        
        // Totals
        doc.moveDown();
        doc.font('Helvetica');
        doc.text(`Subtotal: ₹${order.totalAmount.toLocaleString('en-IN')}`, 350, doc.y);
        doc.text(`Delivery Charges: ${order.deliveryCharges === 0 ? 'FREE' : '₹' + order.deliveryCharges}`, 350, doc.y);
        doc.moveDown(0.5);
        doc.fontSize(14).font('Helvetica-Bold').text(`Total Amount: ₹${order.finalAmount.toLocaleString('en-IN')}`, 350, doc.y);
        
        doc.moveDown(2);
        
        // Footer
        doc.fontSize(8).font('Helvetica');
        doc.text('Thank you for shopping with us!', { align: 'center' });
        doc.text('For any queries, contact: support@shoppingdistrict.com', { align: 'center' });
        doc.text(`Generated on: ${new Date().toLocaleString()}`, { align: 'center' });
        
        doc.end();
        
    } catch (error) {
        console.error('PDF Generation Error:', error);
        res.status(500).json({ message: 'Error generating invoice' });
    }
});

module.exports = router;