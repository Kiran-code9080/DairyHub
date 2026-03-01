const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    en: { type: String, required: true },
    ta: { type: String, default: '' },
    hi: { type: String, default: '' },
    kn: { type: String, default: '' }
  },
  price: { type: Number, required: true },
  description: {
    en: { type: String, default: '' },
    ta: { type: String, default: '' },
    hi: { type: String, default: '' },
    kn: { type: String, default: '' }
  },
  stock: { type: Number, default: 0 },
  image: { type: String, default: '/images/default-product.png' },
  resellerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  sales: { type: Number, default: 0 },
  pendingOrders: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Product', productSchema);
