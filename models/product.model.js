const mongoose = require("mongoose");
const slug = require('mongoose-slug-updater');

const variantSchema = new mongoose.Schema({
  name: { type: String, required: true },
  sku: String,
  price: { type: Number, min: 1000 },
  stock: { type: Number, default: 0, min: 0 },
  image: String,
});

const schema = new mongoose.Schema(
  {
    storeId: { type: mongoose.Schema.Types.ObjectId, ref: "Store", required: true, index: true },
    categoryId: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    slug: { type: String, slug: "name", unique: true },
    description: String,
    brand: String,
    sku: String,
    images: {
      type: [String],
      validate: [(v) => v.length <= 8, "Tối đa 8 ảnh"],
    },
    price: { type: Number, required: true, min: 1000 },
    oldPrice: {
      type: Number,
      validate: {
        validator: function (v) {
          return v == null || v > this.price;
        },
        message: "Giá gốc phải lớn hơn giá bán",
      },
    },
    discountPercent: { type: Number, default: 0 },
    stock: { type: Number, default: 0, min: 0 },
    sold: { type: Number, default: 0 },
    variants: [variantSchema],
    attributes: [{ key: String, value: String, _id: false }],
    shipping: {
      weight: Number,
      length: Number,
      width: Number,
      height: Number,
      methods: [{ type: String, enum: ["standard", "fast"] }],
      freeShip: { type: Boolean, default: false },
    },
    ratingAvg: { type: Number, default: 0, min: 0, max: 5 },
    ratingCount: { type: Number, default: 0 },
    viewCount: { type: Number, default: 0 },
    tags: [String],
    status: {
      type: String,
      enum: ["draft", "pending", "active", "hidden", "banned"],
      default: "pending",
      index: true,
    },
    rejectReason: String,
    deleted: { type: Boolean, default: false },
    deletedAt: Date,
  },
  { timestamps: true }
);

schema.plugin(slug);
schema.index({ name: "text", tags: "text", brand: "text" });
schema.index({ price: 1 });
schema.index({ createdAt: -1 });

schema.virtual("inStock").get(function () {
  return this.stock > 0;
});

// Tính lại discountPercent và cộng stock từ các variants
schema.pre("save", function () {
  if (this.oldPrice && this.oldPrice > this.price) {
    this.discountPercent = Math.round(((this.oldPrice - this.price) / this.oldPrice) * 100);
  } else {
    this.discountPercent = 0;
  }
  if (this.variants && this.variants.length > 0) {
    this.stock = this.variants.reduce((sum, v) => sum + (v.stock || 0), 0);
  }
});

const Product = mongoose.model('Product', schema, 'products');
module.exports = Product;
