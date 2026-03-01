const ResellerProduct = require('../models/ResellerProduct');
const Product = require('../models/Product');
const FarmerMilkEntry = require('../models/FarmerMilkEntry');

exports.dashboard = async (req, res) => {
  try {
    const resellerProducts = await ResellerProduct.find({ resellerId: req.user._id });
    const farmerMilkEntries = await FarmerMilkEntry.find({ resellerId: req.user._id });

    res.render('reseller/dashboard', {
      resellerProducts,
      farmerMilkEntries,
      name: req.user.name
    });
  } catch (error) {
    res.status(500).send("Server error");
  }
};

// Add new product to reseller's catalog
exports.addProduct = async (req, res) => {
  const { productId, price, stockQty } = req.body;
  try {
    const product = await Product.findById(productId);
    if (!product) return res.status(404).send("Product not found");

    const resellerProduct = new ResellerProduct({
      resellerId: req.user._id,
      productId,
      price,
      stockQty
    });

    await resellerProduct.save();
    res.redirect('/reseller/dashboard');
  } catch (error) {
    res.status(500).send("Error adding product");
  }
};

// View all products in reseller's catalog
exports.viewProducts = async (req, res) => {
  try {
    const resellerProducts = await ResellerProduct.find({ resellerId: req.user._id }).populate('productId');
    res.render('reseller/my-products', {
      resellerProducts,
    });
  } catch (error) {
    res.status(500).send("Error fetching products");
  }
};

// Add milk collection entry for the reseller
exports.addMilkEntry = async (req, res) => {
  const { farmerName, quantityLiters, fatPercentage } = req.body;
  try {
    const milkEntry = new FarmerMilkEntry({
      resellerId: req.user._id,
      farmerName,
      quantityLiters,
      fatPercentage
    });

    await milkEntry.save();
    res.redirect('/reseller/dashboard');
  } catch (error) {
    res.status(500).send("Error adding milk entry");
  }
};
