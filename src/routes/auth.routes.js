const express = require('express');
const authController = require('../controllers/auth.controller');
const authMiddleware = require('../middlewares/auth.middleware');

const authRouter = express.Router();

/**
 * @route POST /api/auth/register
 * @description Regiter a new user
 * @access public
 */

authRouter.post("/register", authController.registerUserContrller);

/**
 * @route POST /api/auth/login
 * @description login user with email and password
 * @access public
 */

authRouter.post("/login", authController.loginUserController);

/**
 * @route GET /api/auth/logout
 * @description logout user by clearing the token cookie
 * @access public
 */

authRouter.get("/logout", authController.logoutUserController);

/**
 * @route GET /api/auth/get-me
 * @description get the details of the logged in user, requires token in cookie
 * @access private
 */

authRouter.get("/get-me", authMiddleware.authUser, authController.getMeController);

module.exports = authRouter;