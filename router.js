
const express = require("express");

const router = new express.Router();

const productController = require("./controller/productController");
const userController = require("./controller/userController");
const authMiddleware = require("./middlewear/authMiddleware");
const adminMiddleware = require("./middlewear/adminMiddleware");
const upload = require("./middlewear/multerMiddleware");
const cartController = require("./controller/cartController");
const orderController = require("./controller/orderController");

router.get("/protected", authMiddleware, (req, res) => {
  res.status(200).json({
    message: "You have accessed a protected route",
    userId: req.payload
  });
});

// Add Product
router.post("/products",authMiddleware,adminMiddleware,upload.single("image"), productController.addProduct);

// Get All Products
router.get("/products", productController.getProducts);

// Get Single Product
router.get("/products/:id", productController.getProductById);

// update product
router.put("/products/:id",authMiddleware,adminMiddleware,upload.single("image"), productController.updateProduct);

// delete product
router.delete("/products/:id",authMiddleware,adminMiddleware, productController.deleteProduct);

// User Registration
router.post("/register", userController.register);

// User Login
router.post("/login", userController.login);

// get user 
router.get("/profile", authMiddleware, userController.getUserProfile);

// Update user
router.put("/profile", authMiddleware, userController.updateUserProfile);

//update password
router.put("/change-password", authMiddleware, userController.changePassword);

// Cart Routes
router.post("/cart", authMiddleware, cartController.addToCart);

router.get("/cart", authMiddleware, cartController.getCart);

router.put("/cart", authMiddleware, cartController.updateCart);

router.delete("/cart", authMiddleware, cartController.removeFromCart);

router.delete("/cart/clear", authMiddleware, cartController.clearCart);

router.post("/orders", authMiddleware, orderController.createOrder);

router.post(
  "/orders/create-payment",
  authMiddleware,
  orderController.createRazorpayOrder
);

router.post(
  "/orders/verify-payment",
  authMiddleware,
  orderController.verifyPayment
);

router.get("/my-orders", authMiddleware, orderController.getMyOrders);

router.get(
  "/order-details/:id",
  authMiddleware,
  orderController.getOrderDetails
);


module.exports = router;
