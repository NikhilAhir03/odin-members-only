const { Router } = require("express");
const authController = require("../controllers/authController");

const authRouter = Router();

authRouter.get("/sign-up", authController.signUpForm);
authRouter.post("/sign-up", authController.signUp);
authRouter.get("/log-in", authController.logInForm);
authRouter.post("/log-in", authController.logIn);
authRouter.post("/log-out", authController.logOut);

module.exports = authRouter;
