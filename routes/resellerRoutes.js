const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const MilkEntry = require('../models/MilkEntry');
const authMiddleware = require('../middleware/authMiddleware');
const { isReseller } = require('../middleware/roles');
const { upload } = require('../config/cloudinary');

// Dashboard
router.get('/dashboard', authMiddleware, isReseller, async (req, res) => {
  try {
    const products = await Product.find({ resellerId: req.user._id }).lean();
    const milkEntries = await MilkEntry.find({ resellerId: req.user._id }).sort({ date: -1 }).lean();

    const totalProducts = products.length;
    const totalSales = products.reduce((acc, p) => acc + (p.sales || 0), 0);
    const pendingOrders = products.reduce((acc, p) => acc + (p.pendingOrders || 0), 0);

    res.render('reseller/dashboard', {
      user: req.user,
      totalProducts,
      totalSales,
      pendingOrders,
      products,
      milkEntries
    });
  } catch (err) {
    console.error(err);
    res.status(500).render('500', { error: err });
  }
});

// Add Product
router.get('/add-product', authMiddleware, isReseller, (req, res) => {
  res.render('reseller/addProduct', { user: req.user });
});

router.post('/add-product', authMiddleware, isReseller, upload.single('image'), async (req, res) => {
  try {
    const { price, stock, name_en, name_ta, name_hi, name_kn, desc_en, desc_ta, desc_hi, desc_kn } = req.body;

    let imageUrl = '/images/default-product.png';
    if (req.file) {
      imageUrl = '/uploads/' + req.file.filename;
    }

    await Product.create({
      name: { en: name_en, ta: name_ta, hi: name_hi, kn: name_kn },
      description: { en: desc_en, ta: desc_ta, hi: desc_hi, kn: desc_kn },
      price,
      stock,
      image: imageUrl,
      resellerId: req.user._id
    });
    req.flash('success', 'Product added successfully');
    res.redirect('/reseller/my-products');
  } catch (err) {
    console.error(err);
    req.flash('error', 'Error adding product');
    res.redirect('/reseller/add-product');
  }
});

// My Products
router.get('/my-products', authMiddleware, isReseller, async (req, res) => {
  const products = await Product.find({ resellerId: req.user._id }).lean();
  res.render('reseller/myProducts', { user: req.user, products });
});

router.get('/edit-product/:id', authMiddleware, isReseller, async (req, res) => {
  const product = await Product.findOne({ _id: req.params.id, resellerId: req.user._id }).lean();
  res.render('reseller/addProduct', { user: req.user, product });
});

router.post('/delete-product/:id', authMiddleware, isReseller, async (req, res) => {
  try {
    await Product.findOneAndDelete({ _id: req.params.id, resellerId: req.user._id });
    req.flash('success', 'Product deleted successfully');
  } catch (err) {
    req.flash('error', 'Failed to delete product');
  }
  res.redirect('/reseller/my-products');
});

// Milk Entries
router.get('/milk-entries', authMiddleware, isReseller, async (req, res) => {
  const milkEntries = await MilkEntry.find({ resellerId: req.user._id }).sort({ date: -1 }).lean();
  res.render('reseller/milkEntries', { user: req.user, milkEntries });
});

router.post('/milk-entries/add', authMiddleware, isReseller, async (req, res) => {
  try {
    const { quantity, fat, amount } = req.body;
    await MilkEntry.create({ resellerId: req.user._id, quantity, fat, amount });
    req.flash('success', 'Milk entry added successfully');
  } catch (err) {
    req.flash('error', 'Failed to add milk entry');
  }
  res.redirect('/reseller/milk-entries');
});

// Sales Summary
router.get('/sales', authMiddleware, isReseller, async (req, res) => {
  // Dummy summary for now
  const sales = [
    { month: 'January', totalOrders: 10, totalSales: 5000 },
    { month: 'February', totalOrders: 8, totalSales: 4000 }
  ];
  res.render('reseller/sales', { user: req.user, sales });
});

module.exports = router;
