
const orders = require("../model/orderModel");
const carts = require("../model/cartModel");
const Razorpay = require("razorpay");
const crypto = require("crypto");

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

// Create Order
exports.createOrder = async (req, res) => {
  try {
    const { deliveryInfo } = req.body;

    const cart = await carts.findOne({
      userId: req.payload
    }).populate("items.productId");

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({
        message: "Your cart is empty"
      });
    }

    const orderItems = cart.items.map((item) => ({
      productId: item.productId._id,
      name: item.productId.name,
      price: item.productId.price,
      image: item.productId.image,
      size: item.size,
      quantity: item.quantity
    }));

    const totalAmount = orderItems.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );
    // Generate unique order number
const year = new Date().getFullYear();

const counter = await orders.db.collection("counters").findOneAndUpdate(
  { _id: `orderNumber_${year}` },
  { $inc: { sequence: 1 } },
  { upsert: true, returnDocument: "after" }
);

const orderNumber = `ZNV${year}${String(counter.sequence).padStart(3, "0")}`;

    const newOrder = new orders({
  orderNumber,
  userId: req.payload,
  items: orderItems,
  deliveryInfo,
  totalAmount,
  paymentMethod: "online",
  paymentStatus: "pending",
  orderStatus: "pending"
});

    await newOrder.save();

    res.status(201).json({
      message: "Order created successfully",
      order: newOrder
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// Create Razorpay Payment Order
exports.createRazorpayOrder = async (req, res) => {
  try {
    const { orderId } = req.body;

    // Find the user's pending order
    const order = await orders.findOne({
      _id: orderId,
      userId: req.payload
    });

    if (!order) {
      return res.status(404).json({
        message: "Order not found"
      });
    }

    if (order.paymentStatus === "paid") {
      return res.status(400).json({
        message: "Order is already paid"
      });
    }

    // Convert rupees into paise
    const amount = Math.round(order.totalAmount * 100);

    // Create Razorpay order
    const razorpayOrder = await razorpay.orders.create({
      amount,
      currency: "INR",
      receipt: order._id.toString()
    });

    // Save Razorpay order ID in MongoDB
    order.razorpayOrderId = razorpayOrder.id;
    await order.save();

   res.status(200).json({
  message: "Razorpay order created successfully",
  keyId: process.env.RAZORPAY_KEY_ID,
  razorpayOrder
});

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// Verify Razorpay Payment
exports.verifyPayment = async (req, res) => {
  try {
    const {
      orderId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    } = req.body;

    // Find the user's order
    const order = await orders.findOne({
      _id: orderId,
      userId: req.payload
    });

    if (!order) {
      return res.status(404).json({
        message: "Order not found"
      });
    }

    // Check Razorpay order ID
    if (order.razorpayOrderId !== razorpay_order_id) {
      return res.status(400).json({
        message: "Invalid Razorpay order ID"
      });
    }

    // Generate expected signature
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(razorpay_order_id + "|" + razorpay_payment_id)
      .digest("hex");

    // Compare signatures securely
    const signatureBuffer = Buffer.from(razorpay_signature, "hex");
    const expectedBuffer = Buffer.from(expectedSignature, "hex");

    if (
      signatureBuffer.length !== expectedBuffer.length ||
      !crypto.timingSafeEqual(signatureBuffer, expectedBuffer)
    ) {
      return res.status(400).json({
        message: "Payment verification failed"
      });
    }

    // Update order
    // Fetch payment details directly from Razorpay
const payment = await razorpay.payments.fetch(
  razorpay_payment_id
);

// Verify actual payment details
if (
  payment.order_id !== order.razorpayOrderId ||
  payment.amount !== Math.round(order.totalAmount * 100) ||
  payment.currency !== "INR" ||
  payment.status !== "captured" ||
  payment.captured !== true
) {
  return res.status(400).json({
    message: "Payment is not successfully captured"
  });
}

// Update order only after verification
order.paymentStatus = "paid";
order.orderStatus = "confirmed";

await order.save();

    res.status(200).json({
      message: "Payment verified successfully",
      order
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// Get User Orders
exports.getMyOrders = async (req, res) => {
  try {
    const myOrders = await orders.find({
      userId: req.payload,
      paymentStatus: "paid"
    }).sort({ createdAt: -1 });

    res.status(200).json({
      message: "Orders fetched successfully",
      orders: myOrders
    });

  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
};

// Get Single Order Details
exports.getOrderDetails = async (req, res) => {
  try {
    const order = await orders.findOne({
      _id: req.params.id,
      userId: req.payload,
      paymentStatus: "paid"
    });

    if (!order) {
      return res.status(404).json({
        message: "Order not found"
      });
    }

    res.status(200).json({
      message: "Order details fetched successfully",
      order
    });

  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
};
