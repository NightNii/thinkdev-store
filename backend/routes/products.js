
const express = require("express");
const router = express.Router();

const { sql, poolPromise } = require("../config/db");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

// 1. Lấy danh sách sản phẩm
router.get("/", async (req, res) => {
    try {
        const pool = await poolPromise;

        const result = await pool.request().query(`
            SELECT id, name, brand, price, image
            FROM Products
            ORDER BY id
        `);

        res.json({
            message: "Lấy danh sách sản phẩm thành công!",
            products: result.recordset
        });

    } catch (error) {
        console.error("Lỗi lấy sản phẩm:", error);

        res.status(500).json({
            message: "Không thể lấy danh sách sản phẩm!"
        });
    }
});

// 2. Thêm sản phẩm
router.post("/", authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const { id, name, brand, price, image } = req.body;

        if (!id || !name || price === undefined ||
            !Number.isFinite(Number(price)) || Number(price) < 0) {
            return res.status(400).json({
                message: "Vui lòng nhập mã, tên và giá hợp lệ!"
            });
        }

        const pool = await poolPromise;

        await pool.request()
            .input("id", sql.VarChar(50), id)
            .input("name", sql.NVarChar(200), name)
            .input("brand", sql.NVarChar(100), brand || null)
            .input("price", sql.Decimal(18, 2), Number(price))
            .input("image", sql.VarChar(500), image || null)
            .query(`
                INSERT INTO Products (id, name, brand, price, image)
                VALUES (@id, @name, @brand, @price, @image)
            `);

        res.status(201).json({
            message: "Thêm sản phẩm thành công!"
        });

    } catch (error) {
        console.error("Lỗi thêm sản phẩm:", error);

        res.status(500).json({
            message: "Không thể thêm sản phẩm. Kiểm tra mã sản phẩm có bị trùng không!"
        });
    }
});

// 3. Cập nhật sản phẩm
router.put("/:id", authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const { name, brand, price, image } = req.body;
        const { id } = req.params;

        if (!name || price === undefined ||
            !Number.isFinite(Number(price)) || Number(price) < 0) {
            return res.status(400).json({
                message: "Tên và giá sản phẩm không hợp lệ!"
            });
        }

        const pool = await poolPromise;

        const result = await pool.request()
            .input("id", sql.VarChar(50), id)
            .input("name", sql.NVarChar(200), name)
            .input("brand", sql.NVarChar(100), brand || null)
            .input("price", sql.Decimal(18, 2), Number(price))
            .input("image", sql.VarChar(500), image || null)
            .query(`
                UPDATE Products
                SET name = @name,
                    brand = @brand,
                    price = @price,
                    image = @image
                WHERE id = @id
            `);

        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({
                message: "Không tìm thấy sản phẩm!"
            });
        }

        res.json({
            message: "Cập nhật sản phẩm thành công!"
        });

    } catch (error) {
        console.error("Lỗi cập nhật sản phẩm:", error);

        res.status(500).json({
            message: "Không thể cập nhật sản phẩm!"
        });
    }
});

// 4. Xóa sản phẩm
router.delete("/:id", authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const pool = await poolPromise;

        const result = await pool.request()
            .input("id", sql.VarChar(50), req.params.id)
            .query(`
                DELETE FROM Products
                WHERE id = @id
            `);

        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({
                message: "Không tìm thấy sản phẩm!"
            });
        }

        res.json({
            message: "Xóa sản phẩm thành công!"
        });

    } catch (error) {
        console.error("Lỗi xóa sản phẩm:", error);

        res.status(500).json({
            message: "Không thể xóa sản phẩm!"
        });
    }
});

module.exports = router;
