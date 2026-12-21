jest.mock("../../models/CartModel", () => {
  const save = jest.fn();
  const CartModelMock = jest.fn().mockImplementation((data) => ({ ...data, save }));
  CartModelMock.find = jest.fn();
  CartModelMock.findByIdAndUpdate = jest.fn();
  CartModelMock.findByIdAndDelete = jest.fn();
  CartModelMock.__save = save;
  return CartModelMock;
});
jest.mock("../../models/ProductModel", () => ({}));

const CartModel = require("../../models/CartModel");
const {
  getCart,
  addCart,
  updateCart,
  removeCart,
} = require("../../controller/CartController");

const mockRes = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

describe("CartController.getCart", () => {
  beforeEach(() => jest.clearAllMocks());

  test("returns cart items of the current user", async () => {
    const items = [{ title: "Shoes" }];
    CartModel.find.mockResolvedValue(items);
    const res = mockRes();

    await getCart({ userId: "user-1" }, res, jest.fn());

    expect(CartModel.find).toHaveBeenCalledWith({ userId: "user-1" });
    expect(res.json).toHaveBeenCalledWith(items);
  });

  test("returns 500 on database error", async () => {
    CartModel.find.mockRejectedValue(new Error("db error"));
    const res = mockRes();

    await getCart({ userId: "user-1" }, res, jest.fn());

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ message: "Error" }));
  });
});

describe("CartController.addCart", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    CartModel.__save.mockResolvedValue({});
  });

  test("adds a product to the cart", async () => {
    const body = {
      userId: "user-1",
      productId: "product-1",
      images: [],
      title: "Shoes",
      price: 100,
      quantity: 1,
      size: "42",
    };
    const res = mockRes();

    await addCart({ body }, res, jest.fn());

    expect(CartModel).toHaveBeenCalledWith(expect.objectContaining(body));
    expect(CartModel.__save).toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ message: "Added to cart Sucsessfully" })
    );
  });

  test("returns 500 when saving fails", async () => {
    CartModel.__save.mockRejectedValue(new Error("db error"));
    const res = mockRes();

    await addCart({ body: { userId: "user-1", title: "Shoes" } }, res, jest.fn());

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ message: "Error" }));
  });
});

describe("CartController.updateCart", () => {
  beforeEach(() => jest.clearAllMocks());

  test("updates quantity of a cart item", async () => {
    const cartItem = { _id: "item-1", quantity: 3 };
    CartModel.findByIdAndUpdate.mockResolvedValue(cartItem);
    const res = mockRes();

    await updateCart({ params: { id: "item-1" }, body: { quantity: 3 } }, res, jest.fn());

    expect(CartModel.findByIdAndUpdate).toHaveBeenCalledWith(
      "item-1",
      { quantity: 3 },
      { returnDocument: "after" }
    );
    expect(res.json).toHaveBeenCalledWith({
      message: "Cart updated sucessfully",
      cartItem,
    });
  });

  test("returns 404 when cart item is not found", async () => {
    CartModel.findByIdAndUpdate.mockResolvedValue(null);
    const res = mockRes();

    await updateCart({ params: { id: "missing" }, body: { quantity: 3 } }, res, jest.fn());

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ message: "Cart is not found" });
  });

  test("returns 500 on database error", async () => {
    CartModel.findByIdAndUpdate.mockRejectedValue(new Error("db error"));
    const res = mockRes();

    await updateCart({ params: { id: "item-1" }, body: { quantity: 3 } }, res, jest.fn());

    expect(res.status).toHaveBeenCalledWith(500);
  });
});

describe("CartController.removeCart", () => {
  beforeEach(() => jest.clearAllMocks());

  test("removes a cart item", async () => {
    CartModel.findByIdAndDelete.mockResolvedValue({ _id: "item-1" });
    const res = mockRes();

    await removeCart({ params: { id: "item-1" } }, res);

    expect(CartModel.findByIdAndDelete).toHaveBeenCalledWith("item-1");
    expect(res.json).toHaveBeenCalledWith({ message: "Product removed from cart" });
  });

  test("returns 404 when cart item is not found", async () => {
    CartModel.findByIdAndDelete.mockResolvedValue(null);
    const res = mockRes();

    await removeCart({ params: { id: "missing" } }, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ message: "Cart is not found" });
  });

  test("returns 500 on database error", async () => {
    CartModel.findByIdAndDelete.mockRejectedValue(new Error("db error"));
    const res = mockRes();

    await removeCart({ params: { id: "item-1" } }, res);

    expect(res.status).toHaveBeenCalledWith(500);
  });
});
