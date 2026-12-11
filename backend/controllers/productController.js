// backend/controllers/productController.js
const mongoose = require('mongoose');
const Product = require('../models/Product');

// Helper to normalize and ensure a clean URL-friendly slug
const sanitizeSlug = (slug, name) => {
  let target = slug || name || 'product';
  return target
    .toString()
    .trim()
    .toLowerCase()
    .replace(/^\/+/, '') // Remove leading slashes
    .replace(/[^a-z0-9]+/g, '-') // Replace spaces and special characters with dash
    .replace(/^-+|-+$/g, ''); // Trim leading or trailing dashes
};

// @desc   Get all products (public)
// @route  GET /api/products
// @access Public
exports.getProducts = async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.json([]);
    }
    const products = await Product.find().populate('category', 'name slug').sort({ createdAt: -1 });
    res.json(products);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc   Get single product by id (admin)
// @route  GET /api/products/id/:id
// @access Public or Admin
exports.getProductById = async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ message: 'Database not connected' });
    }
    const product = await Product.findById(req.params.id).populate('category');
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc   Get single product by slug (public)
// @route  GET /api/products/:slug
// @access Public
exports.getProductBySlug = async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ message: 'Database not connected' });
    }
    const rawSlug = req.params.slug.replace(/^\/+/, '');
    const product = await Product.findOne({
      $or: [{ slug: rawSlug }, { slug: '/' + rawSlug }],
    }).populate('category');
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc   Create new product (admin)
// @route  POST /api/products
// @access Private/Admin
exports.createProduct = async (req, res) => {
  const {
    name,
    slug,
    description,
    shortDescription,
    images,
    category,
    price,
    sizes,
    colours,
    material,
    customizationAvailable,
    featured,
    status,
  } = req.body;

  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ message: 'Database not connected' });
    }

    const cleanSlug = sanitizeSlug(slug, name);

    // If duplicate slug exists, append a timestamp
    const existing = await Product.findOne({ slug: cleanSlug });
    const finalSlug = existing ? `${cleanSlug}-${Date.now().toString().slice(-4)}` : cleanSlug;

    const cleanImages = Array.isArray(images)
      ? images.map((img) => String(img).trim()).filter(Boolean)
      : [];

    const product = new Product({
      name,
      slug: finalSlug,
      description,
      shortDescription,
      images: cleanImages,
      category,
      price: Number(price) || 0,
      sizes: Array.isArray(sizes) ? sizes : [],
      colours: Array.isArray(colours) ? colours : [],
      material: material || 'PLA',
      customizationAvailable: customizationAvailable !== undefined ? customizationAvailable : true,
      featured: featured !== undefined ? featured : false,
      status: status || 'active',
    });

    await product.save();
    res.status(201).json(product);
  } catch (err) {
    console.error('Create product error:', err);
    res.status(400).json({ message: err.message });
  }
};

// @desc   Update product (admin)
// @route  PUT /api/products/:id
// @access Private/Admin
exports.updateProduct = async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ message: 'Database not connected' });
    }

    const updateData = { ...req.body };
    if (Array.isArray(updateData.images)) {
      updateData.images = updateData.images.map((img) => String(img).trim()).filter(Boolean);
    }
    if (updateData.slug || updateData.name) {
      updateData.slug = sanitizeSlug(updateData.slug, updateData.name);
    }

    const product = await Product.findByIdAndUpdate(req.params.id, updateData, {
      returnDocument: 'after',
      runValidators: true,
    });
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (err) {
    console.error('Update product error:', err);
    res.status(400).json({ message: err.message });
  }
};

// @desc   Delete product (admin)
// @route  DELETE /api/products/:id
// @access Private/Admin
exports.deleteProduct = async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ message: 'Database not connected' });
    }
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json({ message: 'Product deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};
