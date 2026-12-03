
const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "users",
    required: true
  },

  items: [
    {
      productId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "products",
        required: true
      },

      name: {
        type: String,
        required: true
      },

      price: {
        type: Number,
        required: true
      },

      image: {
        type: String,
        required: true
      },

      size: {
        type: String,
        required: true
      },

      quantity: {
        type: Number,
        required: true
      }
    }
  ],

  deliveryInfo: {
    fullName: String,
    email: String,
    phoneNumber: String,
    address: String,
    city: String,
    pinCode: String
  },

  totalAmount: {
    type: Number,
    required: true
  },

  paymentMethod: {
    type: String,
    default: "online"
  },
  razorpayOrderId: {
  type: String,
  default: ""
},
orderNumber: {
  type: String,
  required: true,
  unique: true
},

  paymentStatus: {
    type: String,
    default: "pending"
  },

  orderStatus: {
    type: String,
    default: "pending"
  }

}, { timestamps: true });

const orderModel = mongoose.model("orders", orderSchema);

module.exports = orderModel;
