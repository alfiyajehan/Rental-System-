const User = require('../models/user.model.js');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');


// generate token and save cookie function
const createTokenAndSaveCookie = (userid, res) => {
    // creating token
    const token = jwt.sign(
        { userid }, 
        process.env.JWT_SECRET,
        { expiresIn: '5d'}
    );

    // attach token with the cookie and send to the browser
    res.cookie('token', token, {
        httpOnly: true,
        secure: true,
        sameSite: 'strict'
    });
}




// SIGNUP CONTROLLER
const signup = async (req, res) => {
    try {
        // fetching data from req body
        const {
            fullname,
            username,
            email,
            phone,
            role,
            password,
            confirmPassword
        } = req.body;
    
        // data validation
        if(!fullname || !username || !email || !phone || !role || !password || !confirmPassword) {
            return res.status(400).json({
                status: false,
                message: 'All fields required'
            });
        }
    
        // checking password mismatch
        if(password != confirmPassword) {
            return res.status(400).json({
                status: false,
                message: 'Password do not match'
            });
        }
    
        // checking email exists in db or not
        const user = await User.findOne({ email });
    
        if (user) {
            // if user already exists
            return res.status(400).json({
                status: false,
                message: 'Email already exists'
            });
        }
    
        // if user doesn't exists
        // then create one new user for regisration
    
        // hashing the password
        const hash = await bcrypt.hash(password, 10);
    
        // creating new user
        const newUser = await new User({
            fullname,
            username,
            email,
            password: hash,
            phone,
            role
        });
    
        // saving the new user into db
        await newUser.save();
    
        // generate token and save cookie
        createTokenAndSaveCookie(newUser._id, res);
    
        // return success response
        res.status(201).json({
            status: true,
            message: 'User created successfully',
            user: {
                _id: newUser._id,
                fullname: newUser.fullname,
                username: newUser.username,
                email: newUser.email,
                phone: newUser.phone,
                role: newUser.role
            }
        });

    } catch (error) {
        res.status(500).json({
            status: false,
            message: 'Internal server error',
            error: error.message
        });
    }

}


const login = async (req, res) => {
    // fetch data from req body
    const { email, password, role } = req.body;

    // data validation
    if (!email || !password || !role) {
        return res.status(400).json({
            status: false,
            message: "All fields required"
        });
    }

    // fetch user from db
    const user = await User.findOne({ email });

    if(!user) {
        return res.status(400).json({
            status: false,
            message: "Invalid email or password"
        });
    }

    // compare password
    const valid = await bcrypt.compare(password, user.password);


    // if user doesn't exists 
    // or password do not match
    if (!valid) {
        return res.status(400).json({
            status: false,
            message: "Invalid email or password"
        });
    }

    // generate token and save cookie
    createTokenAndSaveCookie(user._id, res);


    // return success response
    res.status(200).json({
        status: true,
        message: 'Logged in Successfully',
        user: {
            _id: user._id,
            fullname: user.fullname,
            username: user.username,
            email: user.email
        }
    });


}


const logout = (req, res) => {
    try {
        console.log(req.cookies);

        // check if cookie present
        if (!req.cookies || !req.cookies.token) {
            return res.status(400).json({
                status: false,
                message: "No token cookie found"
            });
        }

        res.clearCookie("token");

        // return success response
        return res.status(200).json({
            status: true,
            message: "Logged out Successfully"
        });

    } catch (error) {
        return res.status(500).json({
            status: false,
            message: "Internal server error",
            error: error.message
        });
    } 
}



module.exports = {
    signup,
    login,
    logout
}