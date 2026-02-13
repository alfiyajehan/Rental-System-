const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const cookieParser = require("cookie-parser");

const app = express();
dotenv.config(); 

app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true
}));

app.use(express.json());
app.use(cookieParser());

const dbConnect = require('./config/database');
dbConnect();


// importing routes
const userRoutes = require("./routes/user.routes");
const productRoutes = require("./routes/product.routes");
const rentalRoutes = require("./routes/rental.routes");

const port = process.env.PORT || 3000;

app.use('/api/auth/', userRoutes);
app.use('/api/product/', productRoutes);
app.use('/api/rental/', rentalRoutes);

app.get("/", (req, res) => {
    res.send("Welcome to our Smart P2P Rental System Server");
});

app.listen(port, () => {
    console.log(`App is running on port http://localhost:${port}`);
});