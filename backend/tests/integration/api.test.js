const express = require("express");
const mongoose = require("mongoose");
const request = require("supertest");
const { MongoMemoryServer } = require("mongodb-memory-server");

process.env.JWT_SECRET = "integration-test-secret";

const { userRouter } = require("../../routes/UserRoutes");
const { productRouter } = require("../../routes/ProductRoutes");
const { cartRouter } = require("../../routes/CartRoutes");
const { orderRouter } = require("../../routes/OrderRoutes");

const UserModel = require("../../models/UserModel");
const ProductModel = require("../../models/ProductModel");
const CartModel = require("../../models/CartModel");
const OrderModel = require("../../models/OrderModel");

let mongoServer;
let app;

const productData = {
  title: "Men's Running Shoes",
  category: "Footwear",
  description: "Lightweight shoes",
  brand: "Nike",
  price: 8990,
  images: ["https://example.com/image.jpg"],
  quantity: 25,
  sizes: ["40", "41", "42"],
};

const registerAndLogin = async (email = "user@example.com") => {
  await request(app)
    .post("/api/users/register")
    .send({ fullName: "Test User", email, password: "12345678" })
    .expect(200);

  const response = await request(app)
    .post("/api/users/login")
    .send({ email, password: "12345678" })
    .expect(200);

  return {
    token: response.body.token,
    userId: response.body.userId,
    auth: { Authorization: `Bearer ${response.body.token}` },
  };
};

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  // The MongoDB driver resolves its default `os` adapter via dynamic `import()`,
  // which is unavailable in Jest's CJS runtime. Supplying it explicitly avoids the
  // client metadata being dropped during the handshake.
  await mongoose.connect(mongoServer.getUri(), {
    runtimeAdapters: { os: require("os") },
  });

  app = express();
  app.use(express.json());
  app.use("/api/users", userRouter);
  app.use("/api/products", productRouter);
  app.use("/api/cart", cartRouter);
  app.use("/api/orders", orderRouter);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

beforeEach(async () => {
  await Promise.all([
    UserModel.deleteMany({}),
    ProductModel.deleteMany({}),
    CartModel.deleteMany({}),
    OrderModel.deleteMany({}),
  ]);
});

describe("Users API", () => {
  test("POST /api/users/register creates a user", async () => {
    const response = await request(app)
      .post("/api/users/register")
      .send({ fullName: "Test User", email: "new@example.com", password: "12345678" })
      .expect(200);

    expect(response.body).toEqual({ message: "Signup successful" });
    const user = await UserModel.findOne({ email: "new@example.com" });
    expect(user).not.toBeNull();
    expect(user.password).not.toBe("12345678");
  });

  test("POST /api/users/register rejects duplicate email", async () => {
    await request(app)
      .post("/api/users/register")
      .send({ fullName: "Test User", email: "dup@example.com", password: "12345678" })
      .expect(200);

    const response = await request(app)
      .post("/api/users/register")
      .send({ fullName: "Another User", email: "dup@example.com", password: "12345678" })
      .expect(400);

    expect(response.body).toEqual({ message: "Email already exists" });
  });

  test("POST /api/users/login returns token for valid credentials", async () => {
    await request(app)
      .post("/api/users/register")
      .send({ fullName: "Test User", email: "login@example.com", password: "12345678" })
      .expect(200);

    const response = await request(app)
      .post("/api/users/login")
      .send({ email: "login@example.com", password: "12345678" })
      .expect(200);

    expect(response.body.message).toBe("Login successful");
    expect(typeof response.body.token).toBe("string");
    expect(response.body.userId).toBeTruthy();
  });

  test("POST /api/users/login returns 401 for wrong password", async () => {
    await request(app)
      .post("/api/users/register")
      .send({ fullName: "Test User", email: "wrong@example.com", password: "12345678" })
      .expect(200);

    const response = await request(app)
      .post("/api/users/login")
      .send({ email: "wrong@example.com", password: "wrong-password" })
      .expect(401);

    expect(response.body).toEqual({ message: "Login failed" });
  });

  test("POST /api/users/login returns 404 for unknown user", async () => {
    const response = await request(app)
      .post("/api/users/login")
      .send({ email: "unknown@example.com", password: "12345678" })
      .expect(404);

    expect(response.body).toEqual({ message: "User not found" });
  });
});

describe("Products API", () => {
  test("GET /api/products returns all products", async () => {
    await ProductModel.create(productData);

    const response = await request(app).get("/api/products").expect(200);

    expect(response.body).toHaveLength(1);
    expect(response.body[0].title).toBe(productData.title);
  });

  test("GET /api/products/:id returns a single product", async () => {
    const product = await ProductModel.create(productData);

    const response = await request(app)
      .get(`/api/products/${product._id}`)
      .expect(200);

    expect(response.body._id).toBe(String(product._id));
    expect(response.body.sizes).toEqual(productData.sizes);
  });

  test("GET /api/products/:id returns 404 for unknown id", async () => {
    const response = await request(app)
      .get(`/api/products/${new mongoose.Types.ObjectId()}`)
      .expect(404);

    expect(response.body).toEqual({ message: "Product not found" });
  });

  test("GET /api/products/:id returns 500 for invalid id", async () => {
    const response = await request(app).get("/api/products/invalid-id").expect(500);

    expect(response.body).toEqual({ message: "Error" });
  });
});

describe("Cart API", () => {
  test("cart endpoints require authentication", async () => {
    await request(app)
      .post("/api/cart/add")
      .send({})
      .expect(401);
    await request(app).get("/api/cart").expect(401);
  });

  test("POST /api/cart/add adds a product and GET /api/cart returns it", async () => {
    const product = await ProductModel.create(productData);
    const { userId, auth } = await registerAndLogin();

    const addResponse = await request(app)
      .post("/api/cart/add")
      .set(auth)
      .send({
        userId,
        productId: product._id,
        images: product.images,
        title: product.title,
        price: product.price,
        quantity: 1,
        size: "42",
      })
      .expect(201);

    expect(addResponse.body.message).toBe("Added to cart Sucsessfully");

    const cartResponse = await request(app).get("/api/cart").set(auth).expect(200);
    expect(cartResponse.body).toHaveLength(1);
    expect(cartResponse.body[0].title).toBe(product.title);
  });

  test("PUT /api/cart/update/:id updates quantity", async () => {
    const product = await ProductModel.create(productData);
    const { userId, auth } = await registerAndLogin();

    const cartItem = await CartModel.create({
      userId,
      productId: product._id,
      images: [],
      title: product.title,
      price: product.price,
      quantity: 1,
      size: "42",
    });

    const response = await request(app)
      .put(`/api/cart/update/${cartItem._id}`)
      .set(auth)
      .send({ quantity: 3 })
      .expect(200);

    expect(response.body.cartItem.quantity).toBe(3);
  });

  test("PUT /api/cart/update/:id returns 404 for unknown item", async () => {
    const { auth } = await registerAndLogin();

    const response = await request(app)
      .put(`/api/cart/update/${new mongoose.Types.ObjectId()}`)
      .set(auth)
      .send({ quantity: 3 })
      .expect(404);

    expect(response.body).toEqual({ message: "Cart is not found" });
  });

  test("PUT /api/cart/update/:id returns 500 for invalid id", async () => {
    const { auth } = await registerAndLogin();

    await request(app)
      .put("/api/cart/update/invalid-id")
      .set(auth)
      .send({ quantity: 3 })
      .expect(500);
  });

  test("DELETE /api/cart/remove/:id removes a cart item", async () => {
    const product = await ProductModel.create(productData);
    const { userId, auth } = await registerAndLogin();

    const cartItem = await CartModel.create({
      userId,
      productId: product._id,
      images: [],
      title: product.title,
      price: product.price,
      quantity: 1,
      size: "42",
    });

    const response = await request(app)
      .delete(`/api/cart/remove/${cartItem._id}`)
      .set(auth)
      .expect(200);

    expect(response.body).toEqual({ message: "Product removed from cart" });
    expect(await CartModel.countDocuments()).toBe(0);
  });

  test("DELETE /api/cart/remove/:id returns 404 for unknown item", async () => {
    const { auth } = await registerAndLogin();

    const response = await request(app)
      .delete(`/api/cart/remove/${new mongoose.Types.ObjectId()}`)
      .set(auth)
      .expect(404);

    expect(response.body).toEqual({ message: "Cart is not found" });
  });

  test("DELETE /api/cart/remove/:id returns 500 for invalid id", async () => {
    const { auth } = await registerAndLogin();

    await request(app).delete("/api/cart/remove/invalid-id").set(auth).expect(500);
  });
});

describe("Orders API", () => {
  const orderPayload = () => ({
    products: [
      {
        images: ["https://example.com/image.jpg"],
        title: productData.title,
        productId: new mongoose.Types.ObjectId(),
        quantity: 1,
        price: productData.price,
      },
    ],
    totalPrice: productData.price,
    shippingAddress: "10 Test Street, Test City, 12345",
  });

  test("order endpoints require authentication", async () => {
    await request(app)
      .post("/api/orders/create")
      .send(orderPayload())
      .expect(401);
    await request(app).get("/api/orders/get").expect(401);
  });

  test("POST /api/orders/create returns 400 for empty products", async () => {
    const { auth } = await registerAndLogin();

    const response = await request(app)
      .post("/api/orders/create")
      .set(auth)
      .send({ products: [], totalPrice: 0, shippingAddress: "Test" })
      .expect(400);

    expect(response.body).toEqual({ message: "must contain products" });
  });

  test("POST /api/orders/create creates an order and GET /api/orders/get returns it", async () => {
    const { auth } = await registerAndLogin();

    const createResponse = await request(app)
      .post("/api/orders/create")
      .set(auth)
      .send(orderPayload())
      .expect(201);

    expect(createResponse.body.message).toBe("Order added successfully");
    expect(createResponse.body.order.paymentStatus).toBe("Pending");
    expect(createResponse.body.order.orderStatus).toBe("Pending");

    const ordersResponse = await request(app)
      .get("/api/orders/get")
      .set(auth)
      .expect(200);

    expect(ordersResponse.body).toHaveLength(1);
    expect(ordersResponse.body[0].totalPrice).toBe(productData.price);
  });

  test("POST /api/orders/create returns 500 when order is invalid", async () => {
    const { auth } = await registerAndLogin();

    const response = await request(app)
      .post("/api/orders/create")
      .set(auth)
      .send({ products: [{ title: "Shoes" }] })
      .expect(500);

    expect(response.body.message).toBe("Error");
  });
});
