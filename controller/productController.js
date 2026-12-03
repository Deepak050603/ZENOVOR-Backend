
const products = require("../model/productModel");
const fs = require("fs");
const path = require("path");

// Add Product
exports.addProduct = async (req, res) => {

  try {
        if (!req.file) {
  return res.status(400).json({
    message: "Product image is required"
  });
}
    const newProduct = new products({
      ...req.body,
      image: req.file.filename
    });

    await newProduct.save();

    res.status(201).json({
      message: "Product added successfully",
      product: newProduct
    });

  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        message: "Product code already exists"
      });
    }

    res.status(500).json({
      message: err.message
    });
  }
};


// Get All Products
exports.getProducts = async (req, res) => {
    
  try {
    const allProducts = await products.find();

    res.status(200).json(allProducts);

  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
};


// Get Single Product by ID
exports.getProductById = async (req, res) => {
  try {
    const product = await products.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        message: "Product not found"
      });
    }

    res.status(200).json(product);

  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
};

// Update Product
exports.updateProduct = async (req, res) => {
  try {
    const existingProduct = await products.findById(req.params.id);

    if (!existingProduct) {
      return res.status(404).json({
        message: "Product not found"
      });
    }

    const oldImage = existingProduct.image;

    const updatedData = {
      ...req.body
    };

    if (req.file) {
      updatedData.image = req.file.filename;
    }

    const updatedProduct = await products.findByIdAndUpdate(
      req.params.id,
      updatedData,
      { new: true, runValidators: true }
    );

    // Delete old image after successful update
    if (req.file && oldImage) {
      const oldImagePath = path.join(__dirname, "../uploads", oldImage);

      fs.unlink(oldImagePath, (err) => {
        if (err) {
          console.log("Old image deletion failed:", err.message);
        }
      });
    }

    res.status(200).json({
      message: "Product updated successfully",
      product: updatedProduct
    });

  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
};

// Delete Product
exports.deleteProduct = async (req, res) => {
  try {
    const deletedProduct = await products.findByIdAndDelete(req.params.id);

    if (!deletedProduct) {
      return res.status(404).json({
        message: "Product not found"
      });
    }

    res.status(200).json({
      message: "Product deleted successfully",
      product: deletedProduct
    });

  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
};
