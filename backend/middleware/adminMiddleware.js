
const { sql, poolPromise } = require("../config/db");

async function adminMiddleware(req, res, next) {
    try {
        // Kiểm tra thông tin người dùng trong JWT
        if (!req.user || !req.user.id) {
            return res.status(401).json({
                message: "Bạn cần đăng nhập!"
            });
        }

        // Kết nối Database
        const pool = await poolPromise;

        // Lấy quyền hiện tại của tài khoản trong SQL Server
        const result = await pool.request()
            .input("id", sql.Int, req.user.id)
            .query(`
                SELECT role
                FROM Users
                WHERE id = @id
            `);

        // Không tìm thấy tài khoản
        if (result.recordset.length === 0) {
            return res.status(401).json({
                message: "Tài khoản không tồn tại!"
            });
        }

        // Lấy quyền mới nhất từ Database
        const currentRole = result.recordset[0].role;

        // Kiểm tra quyền Admin
        if (currentRole !== "admin") {
            return res.status(403).json({
                message: "Bạn không có quyền truy cập chức năng Admin!"
            });
        }

        // Cập nhật quyền hiện tại vào req.user
        req.user.role = currentRole;

        next();

    } catch (error) {
        console.error("Lỗi kiểm tra quyền Admin:", error);

        return res.status(500).json({
            message: "Không thể kiểm tra quyền tài khoản!"
        });
    }
}

module.exports = adminMiddleware;
