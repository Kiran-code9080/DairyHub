const User = require('../models/User');
const Order = require('../models/Order');
const Product = require('../models/Product');
const ResellerProduct = require('../models/ResellerProduct');
const fs = require('fs');
const path = require('path');
const i18next = require('i18next');

// Admin can manage users
exports.manageUsers = async (req, res) => {
  try {
    const users = await User.find();
    res.render('admin/manage-users', { users });
  } catch (error) {
    res.status(500).send("Error fetching users");
  }
};

// Admin can view all orders
exports.viewOrders = async (req, res) => {
  try {
    const orders = await Order.find().populate('customerId').sort({ createdAt: -1 });
    res.render('admin/orders', { orders });
  } catch (error) {
    res.status(500).send("Error fetching orders");
  }
};

// Admin can update order status
exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    await Order.findByIdAndUpdate(req.params.id, { status });
    req.flash('success', 'Order status updated successfully');
    res.redirect('/admin/orders');
  } catch (error) {
    req.flash('error', 'Error updating order status');
    res.redirect('/admin/orders');
  }
};

// Admin can manage inventory (add, update, delete products)
exports.manageInventory = async (req, res) => {
  try {
    const products = await Product.find();
    res.render('admin/inventory', { products });
  } catch (error) {
    res.status(500).send("Error fetching inventory");
  }
};

// Admin can update product details
exports.updateProduct = async (req, res) => {
  const { productId, name, description, price, category } = req.body;
  try {
    const product = await Product.findById(productId);
    if (!product) return res.status(404).send("Product not found");

    product.name = name || product.name;
    product.description = description || product.description;
    product.price = price || product.price;
    product.category = category || product.category;

    await product.save();
    res.redirect('/admin/inventory');
  } catch (error) {
    res.status(500).send("Error updating product");
  }
};

// Admin can add new product to inventory
exports.addProduct = async (req, res) => {
  const { name, description, price, category } = req.body;
  try {
    const newProduct = new Product({ name, description, price, category });
    await newProduct.save();
    res.redirect('/admin/inventory');
  } catch (error) {
    res.status(500).send("Error adding product");
  }
};

// Admin can delete a product
exports.deleteProduct = async (req, res) => {
  const { productId } = req.params;
  try {
    await Product.findByIdAndDelete(productId);
    res.redirect('/admin/inventory');
  } catch (error) {
    res.status(500).send("Error deleting product");
  }
};

// Admin can view translation keys
exports.viewTranslations = (req, res) => {
  try {
    const localesPath = path.join(__dirname, '../locales');
    const langs = ['en', 'ta', 'hi', 'kn'];
    const translations = {};

    langs.forEach(lang => {
      const file = fs.readFileSync(path.join(localesPath, `${lang}.json`), 'utf-8');
      translations[lang] = JSON.parse(file);
    });

    // Get all keys from English (as base)
    const keys = Object.keys(translations.en);
    res.render('admin/translations', { translations, keys, langs });
  } catch (error) {
    req.flash('error', 'Failed to load translations');
    res.redirect('/admin/dashboard');
  }
};

// Admin can update translations
exports.updateTranslations = (req, res) => {
  try {
    const { lang, key, value } = req.body;
    const localesPath = path.join(__dirname, '../locales');
    const filePath = path.join(localesPath, `${lang}.json`);

    const fileData = fs.readFileSync(filePath, 'utf-8');
    const json = JSON.parse(fileData);

    json[key] = value;

    fs.writeFileSync(filePath, JSON.stringify(json, null, 2));

    // Tell i18next to reload resources
    i18next.reloadResources(lang);

    req.flash('success', `Translation for ${lang} updated!`);
    res.redirect('/admin/translations');
  } catch (error) {
    req.flash('error', 'Error saving translation');
    res.redirect('/admin/translations');
  }
};
