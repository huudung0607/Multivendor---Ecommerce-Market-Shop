const mongoose = require("mongoose");
const slug = require("mongoose-slug-updater");

const schema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, slug: "name", unique: true },
    parentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      default: null,
    },
    icon: String,
    image: String,
    position: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

schema.plugin(slug);

const Category = mongoose.model("Category", schema, "categories");
module.exports = Category;
