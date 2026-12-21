jest.mock("../../models/OrderModel", () => {
  const save = jest.fn();
  const OrderModelMock = jest.fn().mockImplementation((data) => ({ ...data, save }));
  OrderModelMock.find = jest.fn();
  OrderModelMock.__save = save;
  return OrderModelMock;
});

const OrderModel = require("../../models/OrderModel");
const { createOrder, getOrders } = require("../../controller/OrderController");

const mockRes = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

describe("OrderController.createOrder", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    OrderModel.__save.mockResolvedValue({});
  });

  test("returns 400 when products list is empty", async () => {
    const res = mockRes();

    await createOrder({ userId: "user-1", body: { products: [] } }, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ message: "must contain products" });
    expect(OrderModel.__save).not.toHaveBeenCalled();
  });

  test("returns 400 when products are missing", async () => {
    const res = mockRes();

    await createOrder({ userId: "user-1", body: {} }, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ message: "must contain products" });
  });

  test("creates an order with pending statuses", async () => {
    const body = {
      products: [{ title: "Shoes", quantity: 1, price: 100 }],
      totalPrice: 100,
      shippingAddress: "Test street",
    };
    const res = mockRes();

    await createOrder({ userId: "user-1", body }, res);

    expect(OrderModel).toHaveBeenCalledWith({
      userId: "user-1",
      products: body.products,
      totalPrice: 100,
      shippingAddress: "Test street",
      paymentStatus: "Pending",
      orderStatus: "Pending",
    });
    expect(OrderModel.__save).toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ message: "Order added successfully" })
    );
  });

  test("returns 500 when saving fails", async () => {
    OrderModel.__save.mockRejectedValue(new Error("db error"));
    const res = mockRes();

    await createOrder(
      {
        userId: "user-1",
        body: {
          products: [{ title: "Shoes" }],
          totalPrice: 100,
          shippingAddress: "Test street",
        },
      },
      res
    );

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ message: "Error" }));
  });
});

describe("OrderController.getOrders", () => {
  beforeEach(() => jest.clearAllMocks());

  test("returns orders of the current user", async () => {
    const orders = [{ totalPrice: 100 }];
    OrderModel.find.mockResolvedValue(orders);
    const res = mockRes();

    await getOrders({ userId: "user-1" }, res);

    expect(OrderModel.find).toHaveBeenCalledWith({ userId: "user-1" });
    expect(res.json).toHaveBeenCalledWith(orders);
  });

  test("returns 500 on database error", async () => {
    OrderModel.find.mockRejectedValue(new Error("db error"));
    const res = mockRes();

    await getOrders({ userId: "user-1" }, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ message: "Error" }));
  });
});
