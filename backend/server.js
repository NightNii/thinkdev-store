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
    res.send("Backend ThinhDev Store đang hoạt động!");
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
        console.error(error);

        res.status(500).json({
            message: "Không thể kết nối Database!"
        });
    }
});

// Khởi động Server
async function startServer() {
    try {
        await poolPromise;

        const PORT = process.env.PORT || 3000;

        app.listen(PORT, () => {
            console.log(`Backend đang chạy tại http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error("Không thể khởi động Backend!");
    }
}

startServer();
