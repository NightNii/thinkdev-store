
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { sql, poolPromise } = require("../config/db");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

const router = express.Router();

// =====================================
// API ĐĂNG KÝ
// POST /api/auth/register
// =====================================

router.post("/register", async (req, res) => {
    try {
        const { fullname, email, phone, password } = req.body;

        // Kiểm tra dữ liệu
        if (!fullname || !email || !password) {
            return res.status(400).json({
                message: "Vui lòng nhập đầy đủ thông tin!"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "Mật khẩu phải có ít nhất 8 ký tự!"
            });
        }

        const pool = await poolPromise;

        // Kiểm tra email đã tồn tại
        const checkUser = await pool.request()
            .input("email", sql.VarChar(150), email)
            .query("SELECT id FROM Users WHERE email = @email");

        if (checkUser.recordset.length > 0) {
            return res.status(409).json({
                message: "Email đã được đăng ký!"
            });
        }

        // Mã hóa mật khẩu
        const passwordHash = await bcrypt.hash(password, 10);

        // Thêm người dùng vào database
        // Tài khoản đăng ký mới mặc định là customer
        await pool.request()
            .input("fullname", sql.NVarChar(100), fullname)
            .input("email", sql.VarChar(150), email)
            .input("phone", sql.VarChar(15), phone || null)
            .input("password_hash", sql.VarChar(255), passwordHash)
            .query(`
                INSERT INTO Users
                (fullname, email, phone, password_hash)
                VALUES
                (@fullname, @email, @phone, @password_hash)
            `);

        res.status(201).json({
            message: "Đăng ký tài khoản thành công!"
        });

    } catch (error) {
        console.error("Lỗi đăng ký:", error);

        res.status(500).json({
            message: "Lỗi máy chủ khi đăng ký tài khoản!"
        });
    }
});


// =====================================
// API ĐĂNG NHẬP
// POST /api/auth/login
// =====================================

router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Vui lòng nhập email và mật khẩu!"
            });
        }

        const pool = await poolPromise;

        // Tìm tài khoản theo email
        const result = await pool.request()
            .input("email", sql.VarChar(150), email)
            .query(`
                SELECT id, fullname, email, password_hash, role
                FROM Users
                WHERE email = @email
            `);

        if (result.recordset.length === 0) {
            return res.status(401).json({
                message: "Email hoặc mật khẩu không chính xác!"
            });
        }

        const user = result.recordset[0];

        // So sánh mật khẩu
        const isMatch = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!isMatch) {
            return res.status(401).json({
                message: "Email hoặc mật khẩu không chính xác!"
            });
        }

        // Tạo JWT có chứa role
        const token = jwt.sign(
            {
                id: user.id,
                email: user.email,
                role: user.role
            },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.json({
            message: "Đăng nhập thành công!",
            token: token,
            user: {
                id: user.id,
                fullname: user.fullname,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error("Lỗi đăng nhập:", error);

        res.status(500).json({
            message: "Lỗi máy chủ khi đăng nhập!"
        });
    }
});


// =====================================
// API ADMIN LẤY DANH SÁCH TÀI KHOẢN
// GET /api/auth/admin/users
// =====================================

router.get("/admin/users", authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const pool = await poolPromise;

        const result = await pool.request().query(`
            SELECT
                id,
                fullname,
                email,
                phone,
                role,
                created_at
            FROM Users
            ORDER BY created_at DESC
        `);

        res.json({
            message: "Lấy danh sách tài khoản thành công!",
            users: result.recordset
        });

    } catch (error) {
        console.error("Lỗi lấy danh sách tài khoản:", error);

        res.status(500).json({
            message: "Không thể lấy danh sách tài khoản!"
        });
    }
});

module.exports = router;
