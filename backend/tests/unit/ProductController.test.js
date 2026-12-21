jest.mock("../../models/ProductModel", () => ({
  find: jest.fn(),
  findById: jest.fn(),
}));

const ProductModel = require("../../models/ProductModel");
const { getProducts, getSingleProducts } = require("../../controller/ProductController");

const mockRes = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

describe("ProductController.getProducts", () => {
  beforeEach(() => jest.clearAllMocks());

  test("returns all products", async () => {
    const products = [{ title: "Shoes" }];
    ProductModel.find.mockResolvedValue(products);
    const res = mockRes();
    const next = jest.fn();

    await getProducts({}, res, next);

    expect(res.json).toHaveBeenCalledWith(products);
    expect(next).not.toHaveBeenCalled();
  });

  test("passes an error to next", async () => {
    const error = new Error("db error");
    ProductModel.find.mockRejectedValue(error);
    const res = mockRes();
    const next = jest.fn();

    await getProducts({}, res, next);

    expect(next).toHaveBeenCalledWith(error);
  });
});

describe("ProductController.getSingleProducts", () => {
  beforeEach(() => jest.clearAllMocks());

  test("returns a product by id", async () => {
    const product = { _id: "product-1", title: "Shoes" };
    ProductModel.findById.mockResolvedValue(product);
    const res = mockRes();
    const next = jest.fn();

    await getSingleProducts({ params: { id: "product-1" } }, res, next);

    expect(ProductModel.findById).toHaveBeenCalledWith("product-1");
    expect(res.json).toHaveBeenCalledWith(product);
  });

  test("returns 404 when product is not found", async () => {
    ProductModel.findById.mockResolvedValue(null);
    const res = mockRes();

    await getSingleProducts({ params: { id: "missing" } }, res, jest.fn());

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ message: "Product not found" });
  });

  test("returns 500 when the database throws", async () => {
    ProductModel.findById.mockRejectedValue(new Error("db error"));
    const res = mockRes();

    await getSingleProducts({ params: { id: "bad-id" } }, res, jest.fn());

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ message: "Error" });
  });
});
