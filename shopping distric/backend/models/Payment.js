const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: { type: String, enum: ['card', 'upi', 'bnpl'], required: true },
    // Card fields
    cardNumber: { type: String },
    cardExpiry: { type: String },
    cardName: { type: String },
    cardType: { type: String, enum: ['credit', 'debit'] },
    // UPI fields
    upiId: { type: String },
    bankName: { type: String },
    // BNPL fields
    provider: { type: String },
    mobile: { type: String },
    // Common
    isDefault: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Payment', paymentSchema);