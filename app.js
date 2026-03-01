const express = require('express');
const dotenv = require('dotenv');
const cookieParser = require('cookie-parser');
const path = require('path');
const helmet = require('helmet');
const compression = require('compression');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const flash = require('connect-flash');
const connectDB = require('./config/db');
const i18next = require('./config/i18n');
const i18nextMiddleware = require('i18next-http-middleware');
const Product = require('./models/Product');
const authMiddleware = require('./middleware/authMiddleware');

// Load env
dotenv.config();

// Connect DB
connectDB()
  .then(() => console.log('✅ MongoDB Connected'))
  .catch((err) => {
    console.error('❌ MongoDB Connection Failed:', err.message);
    process.exit(1);
  });

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(helmet());
app.use(compression());
app.use(express.static(path.join(__dirname, 'public')));
app.use(i18nextMiddleware.handle(i18next));

// Session and Flash
app.use(session({
  secret: process.env.SESSION_SECRET || 'milk-ghee-secret-key',
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({ mongoUrl: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/milk-ghee' }),
  cookie: { maxAge: 1000 * 60 * 60 * 24 } // 1 day
}));
app.use(flash());

// EJS Engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// ✅ Attach user to res.locals for all views
app.use(async (req, res, next) => {
  try {
    await authMiddleware(req, res, () => { });
    res.locals.user = req.user || null;
  } catch {
    res.locals.user = null;
  }

  // Enforce user preferred language if logged in and not already matching
  if (req.user && req.user.preferredLanguage && req.cookies.i18next !== req.user.preferredLanguage) {
    res.cookie('i18next', req.user.preferredLanguage, { maxAge: 900000, httpOnly: false });
    req.i18n.changeLanguage(req.user.preferredLanguage);
    req.language = req.user.preferredLanguage;
  }

  res.locals.success = req.flash('success');
  res.locals.error = req.flash('error');
  res.locals.t = req.t.bind(req);
  res.locals.language = req.language || 'en';
  next();
});

// Change Language Route
app.get('/change-language/:lang', async (req, res) => {
  const lang = req.params.lang;
  if (['en', 'ta', 'hi', 'kn'].includes(lang)) {
    res.cookie('i18next', lang, { maxAge: 900000, httpOnly: false });
    if (res.locals.user) {
      const User = require('./models/User');
      await User.findByIdAndUpdate(res.locals.user._id, { preferredLanguage: lang });
    }
  }
  const referer = req.get('Referer') || '/';
  if (referer.includes('/change-language')) {
    res.redirect('/');
  } else {
    res.redirect(referer);
  }
});

// Routes
app.use('/auth', require('./routes/authRoutes'));
app.use('/customer', require('./routes/customerRoutes'));
app.use('/reseller', require('./routes/resellerRoutes'));
app.use('/admin', require('./routes/adminRoutes'));

// Home page
app.get('/', async (req, res, next) => {
  try {
    const searchQuery = req.query.search || '';
    let filter = {};
    if (searchQuery) {
      filter = { 'name.en': { $regex: searchQuery, $options: 'i' } };
    }
    const products = await Product.find(filter).lean();
    res.render('home', { title: 'Milk & Ghee Platform', products, searchQuery });
  } catch (err) {
    next(err);
  }
});

// 404
app.use((req, res) => {
  res.status(404).render('404', { title: 'Page Not Found' });
});

// Global Error
app.use((err, req, res, next) => {
  console.error('Server Error:', err.stack);
  res.status(500).render('500', { title: 'Server Error', error: err });
});

// Start
const PORT = process.env.PORT || 3000;
app.listen(PORT, () =>
  console.log(`🚀 Server running on http://localhost:${PORT}`)
);
