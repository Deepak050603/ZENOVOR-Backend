
const carts = require("../model/cartModel");
const products = require("../model/productModel");

// Add to Cart
exports.addToCart = async (req, res) => {
  try {
    const { productId, size, quantity } = req.body;

    // Check whether product exists
    const product = await products.findById(productId);

    if (!product) {
      return res.status(404).json({
        message: "Product not found"
      });
    }

    // Find user's cart
    let cart = await carts.findOne({
      userId: req.payload
    });

    // Create cart if it doesn't exist
    if (!cart) {
      cart = new carts({
        userId: req.payload,
        items: []
      });
    }

    // Check whether same product and size already exist
    const existingItem = cart.items.find(
      (item) =>
        item.productId.toString() === productId &&
        item.size === size
    );

    if (existingItem) {
      existingItem.quantity += Number(quantity);
    } else {
      cart.items.push({
        productId,
        size,
        quantity: Number(quantity)
      });
    }

    await cart.save();

    res.status(200).json({
      message: "Product added to cart successfully",
      cart
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// Get User Cart
exports.getCart = async (req, res) => {
  try {
    const cart = await carts.findOne({
      userId: req.payload
    }).populate("items.productId");

    if (!cart) {
      return res.status(200).json({
        items: []
      });
    }

    res.status(200).json(cart);

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// Update Cart Quantity
exports.updateCart = async (req, res) => {
  try {
    const { productId, size, quantity } = req.body;

    const cart = await carts.findOne({
      userId: req.payload
    });

    if (!cart) {
      return res.status(404).json({
        message: "Cart not found"
      });
    }

    const existingItem = cart.items.find(
      (item) =>
        item.productId.toString() === productId &&
        item.size === size
    );

    if (!existingItem) {
      return res.status(404).json({
        message: "Product not found in cart"
      });
    }

    existingItem.quantity = Number(quantity);

    await cart.save();

    res.status(200).json({
      message: "Cart quantity updated successfully",
      cart
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// Remove Cart Item
exports.removeFromCart = async (req, res) => {
  try {
    const { productId, size } = req.body;

    const cart = await carts.findOne({
      userId: req.payload
    });

    if (!cart) {
      return res.status(404).json({
        message: "Cart not found"
      });
    }

    cart.items = cart.items.filter(
      (item) =>
        !(
          item.productId.toString() === productId &&
          item.size === size
        )
    );

    await cart.save();

    res.status(200).json({
      message: "Product removed from cart successfully",
      cart
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// Clear Cart
exports.clearCart = async (req, res) => {
  try {
    const cart = await carts.findOne({
      userId: req.payload
    });

    if (!cart) {
      return res.status(404).json({
        message: "Cart not found"
      });
    }

    cart.items = [];

    await cart.save();

    res.status(200).json({
      message: "Cart cleared successfully",
      cart
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};
