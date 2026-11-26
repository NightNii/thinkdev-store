require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { poolPromise } = require("./config/db");

const app = express();

const authRoutes = require("./routes/auth");
const orderRoutes = require("./routes/orders");
const productRoutes = require("./routes/products");

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/products", productRoutes);

// Kiểm tra Backend
app.get("/", (req, res) => {
    res.send("Backend ThinkDev Store đang hoạt động!");
});

// Kiểm tra kết nối Database
app.get("/api/test-db", async (req, res) => {
    try {
        const pool = await poolPromise;

        const result = await pool.request().query(
            "SELECT DB_NAME() AS databaseName"
        );

        res.json({
            message: "Kết nối SQL Server thành công!",
            database: result.recordset[0].databaseName
        });
    } catch (error) {
        console.error("Lỗi Database:", error);

        res.status(500).json({
            message: "Không thể kết nối Database!"
        });
    }
});

// Khởi động Server
const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Backend đang chạy tại cổng ${PORT}`);
});

// Kiểm tra kết nối SQL Server
poolPromise
    .then(() => {
        console.log("Kết nối SQL Server thành công!");
    })
    .catch((error) => {
        console.error("Lỗi kết nối SQL Server:", error);
    });
