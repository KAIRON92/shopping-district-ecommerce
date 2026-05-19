const mongoose = require('mongoose');

const productImageSchema = new mongoose.Schema({
    url: { type: String, required: true },
    alt: { type: String, default: '' },
    isMain: { type: Boolean, default: false }
});

const productSpecSchema = new mongoose.Schema({
    label: { type: String, default: '' },  // ← required hata diya
    value: { type: String, default: '' }    // ← required hata diya
});

const productFeatureSchema = new mongoose.Schema({
    title: { type: String, default: '' },   // ← required hata diya
    description: { type: String, default: '' },
    icon: { type: String, default: 'fas fa-check-circle' }
});

const productSchema = new mongoose.Schema({
    // Basic Info
    name: { type: String, required: true, trim: true },
    price: { type: Number, required: true, default: 0 },
    comparePrice: { type: Number, default: 0 },
    category: { type: String, required: true },
    stock: { type: Number, default: 10 },
    
    // Images
    mainImage: { type: String, default: '' },
    image: { type: String, default: '' },
    images: [productImageSchema],
    
    // Description
    shortDescription: { type: String, default: '' },
    fullDescription: { type: String, default: '' },
    description: { type: String, default: '' },
    
    // Specifications & Features
    specifications: [productSpecSchema],
    features: [productFeatureSchema],
    
    // Additional Details
    brand: { type: String, default: '' },
    color: { type: String, default: '' },
    size: { type: String, default: '' },
    weight: { type: String, default: '' },
    dimensions: { type: String, default: '' },
    warranty: { type: String, default: '1 Year' },
    returnPolicy: { type: String, default: '30 days return policy' },
    shippingInfo: { type: String, default: 'Free shipping on orders above ₹999' },
    
    // Settings
    showOnHomepage: { type: Boolean, default: true },
    showPrice: { type: Boolean, default: true },
    featured: { type: Boolean, default: false },
    
    // SEO
    metaTitle: { type: String, default: '' },
    metaDescription: { type: String, default: '' },
    slug: { type: String, unique: true, sparse: true }
    
}, { timestamps: true });

// Auto generate slug
productSchema.pre('save', function(next) {
    if (!this.slug && this.name) {
        this.slug = this.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    }
    next();
});

module.exports = mongoose.model('Product', productSchema);