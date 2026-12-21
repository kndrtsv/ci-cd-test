const mongoose = require("mongoose");
const UserModel = require("../../models/UserModel");
const ProductModel = require("../../models/ProductModel");
const CartModel = require("../../models/CartModel");
const OrderModel = require("../../models/OrderModel");

const objectId = () => new mongoose.Types.ObjectId();

const validationErrors = async (doc) => {
  try {
    await doc.validate();
    return null;
  } catch (error) {
    return error.errors;
  }
};

describe("UserModel", () => {
  test("requires fullName, email and password", async () => {
    const errors = await validationErrors(new UserModel({}));
    expect(errors.fullName).toBeDefined();
    expect(errors.email).toBeDefined();
    expect(errors.password).toBeDefined();
  });

  test("accepts valid user data", async () => {
    const errors = await validationErrors(
      new UserModel({
        fullName: "Test User",
        email: "test@example.com",
        password: "hashed",
      })
    );
    expect(errors).toBeNull();
  });
});

describe("ProductModel", () => {
  const validProduct = {
    title: "Shoes",
    category: "Footwear",
    description: "Comfortable shoes",
    brand: "Nike",
    price: 100,
    images: ["https://example.com/image.jpg"],
    quantity: 10,
    sizes: ["40", "41"],
  };

  test("requires main fields", async () => {
    const errors = await validationErrors(new ProductModel({}));
    expect(errors.title).toBeDefined();
    expect(errors.category).toBeDefined();
    expect(errors.description).toBeDefined();
    expect(errors.brand).toBeDefined();
    expect(errors.price).toBeDefined();
    expect(errors.quantity).toBeDefined();
  });

  test("accepts valid product data and sets default rating", async () => {
    const product = new ProductModel(validProduct);
    expect(await validationErrors(product)).toBeNull();
    expect(product.rating).toBe(0);
  });
});

describe("CartModel", () => {
  const validCartItem = {
    userId: objectId(),
    productId: objectId(),
    images: ["https://example.com/image.jpg"],
    title: "Shoes",
    price: 100,
    quantity: 1,
    size: "42",
  };

  test("requires main fields", async () => {
    const errors = await validationErrors(new CartModel({}));
    expect(errors.userId).toBeDefined();
    expect(errors.productId).toBeDefined();
    expect(errors.title).toBeDefined();
    expect(errors.price).toBeDefined();
    expect(errors.size).toBeDefined();
  });

  test("accepts valid cart item and sets default quantity", async () => {
    const item = new CartModel({ ...validCartItem, quantity: undefined });
    expect(await validationErrors(item)).toBeNull();
    expect(item.quantity).toBe(1);
  });
});

describe("OrderModel", () => {
  const validOrder = {
    userId: objectId(),
    products: [
      {
        images: ["https://example.com/image.jpg"],
        title: "Shoes",
        productId: objectId(),
        quantity: 1,
        price: 100,
      },
    ],
    totalPrice: 100,
    shippingAddress: "Test street, Test city, 12345",
  };

  test("requires main fields", async () => {
    const errors = await validationErrors(new OrderModel({}));
    expect(errors.userId).toBeDefined();
    expect(errors.totalPrice).toBeDefined();
    expect(errors.shippingAddress).toBeDefined();
  });

  test("accepts valid order and sets default statuses", async () => {
    const order = new OrderModel(validOrder);
    expect(await validationErrors(order)).toBeNull();
    expect(order.paymentStatus).toBe("Pending");
    expect(order.orderStatus).toBe("Pending");
  });

  test("rejects invalid payment and order statuses", async () => {
    const errors = await validationErrors(
      new OrderModel({
        ...validOrder,
        paymentStatus: "Unknown",
        orderStatus: "Unknown",
      })
    );
    expect(errors.paymentStatus).toBeDefined();
    expect(errors.orderStatus).toBeDefined();
  });
});
