module.exports.isReseller = (req, res, next) => {
  if (!req.user || req.user.role !== 'reseller') {
    return res.redirect('/auth/login');
  }
  next();
};

module.exports.isAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.redirect('/auth/login');
  }
  next();
};
