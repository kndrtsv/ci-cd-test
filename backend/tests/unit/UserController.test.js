jest.mock("../../models/UserModel", () => {
  const save = jest.fn();
  const UserModelMock = jest.fn().mockImplementation((data) => ({ ...data, save }));
  UserModelMock.findOne = jest.fn();
  UserModelMock.__save = save;
  return UserModelMock;
});
jest.mock("bcryptjs", () => ({ hash: jest.fn(), compare: jest.fn() }));
jest.mock("jsonwebtoken", () => ({ sign: jest.fn() }));

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const UserModel = require("../../models/UserModel");
const { register, login } = require("../../controller/UserController");

const mockRes = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.send = jest.fn().mockReturnValue(res);
  return res;
};

const flushPromises = () => new Promise((resolve) => setImmediate(resolve));

describe("UserController.register", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    UserModel.__save.mockResolvedValue({});
  });

  test("registers a new user and hashes the password", async () => {
    UserModel.findOne.mockResolvedValue(null);
    bcrypt.hash.mockImplementation((password, salt, cb) => cb(null, "hashed-password"));
    const req = { body: { fullName: "Test User", email: "test@example.com", password: "12345678" } };
    const res = mockRes();

    await register(req, res);
    await flushPromises();

    expect(UserModel.findOne).toHaveBeenCalledWith({ email: "test@example.com" });
    expect(bcrypt.hash).toHaveBeenCalledWith("12345678", 5, expect.any(Function));
    expect(UserModel).toHaveBeenCalledWith({
      fullName: "Test User",
      email: "test@example.com",
      password: "hashed-password",
    });
    expect(UserModel.__save).toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.send).toHaveBeenCalledWith({ message: "Signup successful" });
  });

  test("returns 400 when email already exists", async () => {
    UserModel.findOne.mockResolvedValue({ email: "test@example.com" });
    const req = { body: { fullName: "Test User", email: "test@example.com", password: "12345678" } };
    const res = mockRes();

    await register(req, res);

    expect(bcrypt.hash).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.send).toHaveBeenCalledWith({ message: "Email already exists" });
  });

  test("returns 500 when password hashing fails", async () => {
    UserModel.findOne.mockResolvedValue(null);
    bcrypt.hash.mockImplementation((password, salt, cb) => cb(new Error("hash error")));
    const req = { body: { fullName: "Test User", email: "test@example.com", password: "12345678" } };
    const res = mockRes();

    await register(req, res);
    await flushPromises();

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.send).toHaveBeenCalledWith({
      message: "Something went wrong, please try again",
    });
  });
});

describe("UserController.login", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    process.env.JWT_SECRET = "test-secret";
  });

  test("returns 404 when user is not found", async () => {
    UserModel.findOne.mockResolvedValue(null);
    const req = { body: { email: "missing@example.com", password: "12345678" } };
    const res = mockRes();

    await login(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.send).toHaveBeenCalledWith({ message: "User not found" });
  });

  test("returns 500 when password comparison fails", async () => {
    UserModel.findOne.mockResolvedValue({ _id: "user-id", password: "hash" });
    bcrypt.compare.mockImplementation((password, hash, cb) => cb(new Error("compare error")));
    const req = { body: { email: "test@example.com", password: "12345678" } };
    const res = mockRes();

    await login(req, res);
    await flushPromises();

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.send).toHaveBeenCalledWith({
      message: "Something went wrong, please try again",
    });
  });

  test("returns 401 when password is wrong", async () => {
    UserModel.findOne.mockResolvedValue({ _id: "user-id", password: "hash" });
    bcrypt.compare.mockImplementation((password, hash, cb) => cb(null, false));
    const req = { body: { email: "test@example.com", password: "wrong" } };
    const res = mockRes();

    await login(req, res);
    await flushPromises();

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.send).toHaveBeenCalledWith({ message: "Login failed" });
    expect(jwt.sign).not.toHaveBeenCalled();
  });

  test("returns token and user data when credentials are valid", async () => {
    UserModel.findOne.mockResolvedValue({
      _id: "user-id",
      name: "Test User",
      password: "hash",
    });
    bcrypt.compare.mockImplementation((password, hash, cb) => cb(null, true));
    jwt.sign.mockReturnValue("jwt-token");
    const req = { body: { email: "test@example.com", password: "12345678" } };
    const res = mockRes();

    await login(req, res);
    await flushPromises();

    expect(jwt.sign).toHaveBeenCalledWith(
      { userId: "user-id", userName: "Test User" },
      "test-secret"
    );
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.send).toHaveBeenCalledWith({
      message: "Login successful",
      token: "jwt-token",
      userName: "Test User",
      userId: "user-id",
    });
  });
});
