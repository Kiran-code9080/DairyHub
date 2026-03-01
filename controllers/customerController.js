const Product = require('../models/Product');
const Order = require('../models/Order');

exports.viewProducts = async (req, res) => {
  const searchQuery = req.query.search || '';
  let filter = {};
  if (searchQuery) {
    filter = { 'name.en': { $regex: searchQuery, $options: 'i' } };
  }
  const products = await Product.find(filter);
  res.render('customer/home', { products, title: 'Products', searchQuery });
};

exports.viewCart = async (req, res) => {
  const cart = req.session.cart || [];
  let totalAmount = 0;
  for (let item of cart) {
    totalAmount += item.total;
  }
  res.render('customer/cart', { cart, totalAmount, title: 'Your Cart' });
};

exports.addToCart = async (req, res) => {
  const { productId, quantity } = req.body;
  try {
    const product = await Product.findById(productId);
    if (!product) {
      req.flash('error', 'Product not found');
      return res.redirect('/');
    }
    if (!req.session.cart) req.session.cart = [];

    const existingIdx = req.session.cart.findIndex(i => i.productId === productId);
    const qty = parseInt(quantity, 10);

    if (existingIdx > -1) {
      req.session.cart[existingIdx].quantity += qty;
      req.session.cart[existingIdx].total = req.session.cart[existingIdx].quantity * product.price;
    } else {
      req.session.cart.push({
        productId: product._id.toString(),
        name: product.name,
        price: product.price,
        image: product.image,
        quantity: qty,
        total: qty * product.price
      });
    }
    req.flash('success', 'Added to cart');
    res.redirect('/customer/products');
  } catch (err) {
    console.error(err);
    req.flash('error', 'Error adding to cart');
    res.redirect('/');
  }
};

exports.removeFromCart = async (req, res) => {
  const { productId } = req.body;
  if (req.session.cart) {
    req.session.cart = req.session.cart.filter(i => i.productId !== productId);
    req.flash('success', 'Removed from cart');
  }
  res.redirect('/customer/cart');
};

exports.createOrder = async (req, res) => {
  try {
    const cart = req.session.cart || [];
    if (cart.length === 0) {
      req.flash('error', 'Cart is empty');
      return res.redirect('/customer/cart');
    }

    let totalAmount = 0;
    const products = cart.map(item => {
      totalAmount += item.total;
      return {
        productId: item.productId,
        quantity: item.quantity,
        total: item.total
      };
    });

    const { deliveryAddress, paymentMethod, transactionId } = req.body;

    if (!deliveryAddress) {
      req.flash('error', 'Delivery address is required');
      return res.redirect('/customer/cart');
    }

    if (paymentMethod === 'upi' && !transactionId) {
      req.flash('error', 'Transaction ID is required for UPI payments');
      return res.redirect('/customer/cart');
    }

    const order = new Order({
      customerId: req.user._id,
      products,
      totalAmount,
      deliveryAddress,
      paymentMethod: paymentMethod || 'cod',
      transactionId: paymentMethod === 'upi' ? transactionId : undefined
    });
    await order.save();

    // Clear cart
    req.session.cart = [];
    req.flash('success', 'Order placed successfully');
    res.redirect('/customer/orders');
  } catch (err) {
    req.flash('error', 'Failed to place order');
    res.redirect('/customer/cart');
  }
};

exports.viewOrders = async (req, res) => {
  try {
    const orders = await Order.find({ customerId: req.user._id }).populate('products.productId').sort({ createdAt: -1 });
    res.render('customer/orders', { orders, title: 'Your Orders' });
  } catch (err) {
    req.flash('error', 'Failed to load orders');
    res.redirect('/');
  }
};
