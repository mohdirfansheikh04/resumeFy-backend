const userModel = require('../models/user.model');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const blacklistTokenModel = require('../models/blacklist.model');

/** 
 * @name registerUserContrller
 * @description Regiter a new user, expect username, email and password in the request body
 * @access publick
*/


// Creating a register controller
async function registerUserContrller(req, res) {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
        return res.status(400).json({ message: 'All fields are required' });
    }

    const isUserAlreadyExists = await userModel.findOne({ 
        $or: [
            { username },
            { email }
        ]
     });

    if (isUserAlreadyExists) {
        return res.status(400).json({ message: 'Username or email already exists' });
    }


    // hash the password before saving to the database
    const hash = await bcrypt.hash(password, 10);

    const user = await userModel.create({
        username,
        email,
        password: hash
    });

    // sign a token and send it to the client
    const token = jwt.sign(
        { id: user._id , username: user.username },
        process.env.JWT_SECRET,
        { expiresIn: '1d' }
    )

    res.cookie("token", token, {
        httpOnly: true,
        secure: true,
        sameSite: "none",
        maxAge: 24 * 60 * 60 * 1000
    });

    res.status(201).json({
        message: 'User registered successfully',
        user: {
            id: user._id,
            username: user.username,
            email: user.email
        }
    });
}

/**
 * @name loginUserController
 * @description login a user, expects email and password in the request body
 * @access public
 */

// Creating a login controller
async function loginUserController(req, res){
    const {email, password} = req.body;

    const user = await userModel.findOne({email});

    
    if(!user){
        return res.status(400).json({
            message: "Invalid email or password"
        })
    }

    // hashing password check
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if(!isPasswordValid){
        return res.status(400).json({
            message: "Invalid email or password"
        })
    }

    const token = jwt.sign(
        { id: user._id , username: user.username },
        process.env.JWT_SECRET,
        { expiresIn: '1d' }
    )

    res.cookie("token", token, {
    httpOnly: true,
    secure: true,
    sameSite: "none",
    maxAge: 24 * 60 * 60 * 1000
    });
    res.status(200).json({
        message: "User logged in successfully",
        user: {
            id: user._id,
            username: user.username,
            email: user.email
        }
    });

}

/**
 * @name logoutUserController
 * @description logout a user by clearing the token cookie and blacklisting the token in the database
 * @access public
 */

// Creating a logout controller
async function logoutUserController(req, res){
    const token = req.cookies.token;

    if(token){
        await blacklistTokenModel.create({ token });
    }

    res.clearCookie("token");
    
    res.status(200).json({
        message: "User logged out successfully"
    });
}

/**
 * @name authUser
 * @description get the details of the logged in user, requires token in cookie
 * @access private
 */

async function getMeController(req, res){
    const user = await userModel.findById(req.user.id);

    res.status(200).json({
        message: "User authenticated successfully",
        user: {
            id: user._id,
            username: user.username,
            email: user.email
        }
    });
}

module.exports = {
    registerUserContrller,
    loginUserController,
    logoutUserController,
    getMeController
}