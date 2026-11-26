
const jwt = require("jsonwebtoken");

function authMiddleware(req, res, next) {

    // Lấy token từ Header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "Bạn cần đăng nhập để thực hiện chức năng này!"
        });
    }

    const token = authHeader.split(" ")[1];

    try {
        // Kiểm tra token
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // Lưu thông tin người dùng
        req.user = decoded;

        next();

    } catch (error) {
        return res.status(403).json({
            message: "Token không hợp lệ hoặc đã hết hạn!"
        });
    }
}

module.exports = authMiddleware;
