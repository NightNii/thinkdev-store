
const express = require("express");
const { sql, poolPromise } = require("../config/db");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

const router = express.Router();


// =====================================
// API ĐẶT HÀNG
// POST /api/orders
// Backend tự lấy giá từ Database
// =====================================

router.post("/", authMiddleware, async (req, res) => {

    const { fullname, phone, email, address, note, cart } = req.body;

    // 1. Kiểm tra thông tin nhận hàng
    if (!fullname || !phone || !email || !address) {
        return res.status(400).json({
            message: "Vui lòng nhập đầy đủ thông tin nhận hàng!"
        });
    }

    // 2. Kiểm tra giỏ hàng
    if (!Array.isArray(cart) || cart.length === 0) {
        return res.status(400).json({
            message: "Giỏ hàng đang trống!"
        });
    }

    // 3. Chỉ nhận mã sản phẩm, số lượng và size
    for (const item of cart) {
        const quantity = Number(item.quantity);

        if (
            !item.id ||
            !Number.isInteger(quantity) ||
            quantity < 1 ||
            quantity > 100
        ) {
            return res.status(400).json({
                message: "Thông tin sản phẩm không hợp lệ!"
            });
        }
    }

    let transaction;

    try {
        const pool = await poolPromise;

        // Tạo transaction
        transaction = new sql.Transaction(pool);
        await transaction.begin();

        // 4. Lấy thông tin sản phẩm và giá từ SQL Server
        const verifiedCart = [];

        for (const item of cart) {

            const productResult = await transaction.request()
                .input("id", sql.VarChar(50), String(item.id))
                .query(`
                    SELECT id, name, price, image
                    FROM Products
                    WHERE id = @id
                `);

            if (productResult.recordset.length === 0) {
                throw new Error(
                    `Không tìm thấy sản phẩm có mã ${item.id}`
                );
            }

            const product = productResult.recordset[0];

            verifiedCart.push({
                id: product.id,
                name: product.name,
                price: Number(product.price),
                image: product.image,
                quantity: Number(item.quantity),
                size: item.size || null
            });
        }

        // 5. Tính tổng tiền dựa trên giá Database
        const totalAmount = verifiedCart.reduce((total, item) => {
            return total + item.price * item.quantity;
        }, 0);

        // 6. Lưu thông tin đơn hàng
        const orderResult = await transaction.request()
            .input("user_id", sql.Int, req.user.id)
            .input("fullname", sql.NVarChar(100), fullname)
            .input("phone", sql.VarChar(15), phone)
            .input("email", sql.VarChar(150), email)
            .input("address", sql.NVarChar(255), address)
            .input("note", sql.NVarChar(500), note || null)
            .input("total_amount", sql.Decimal(18, 2), totalAmount)
            .query(`
                INSERT INTO Orders
                (
                    user_id,
                    fullname,
                    phone,
                    email,
                    address,
                    note,
                    total_amount
                )
                OUTPUT INSERTED.id
                VALUES
                (
                    @user_id,
                    @fullname,
                    @phone,
                    @email,
                    @address,
                    @note,
                    @total_amount
                )
            `);

        const orderId = orderResult.recordset[0].id;

        // 7. Lưu chi tiết sản phẩm đã xác minh
        for (const item of verifiedCart) {

            await transaction.request()
                .input("order_id", sql.Int, orderId)
                .input("product_id", sql.VarChar(50), item.id)
                .input("product_name", sql.NVarChar(200), item.name)
                .input("price", sql.Decimal(18, 2), item.price)
                .input("quantity", sql.Int, item.quantity)
                .input("size", sql.VarChar(20), item.size)
                .input("image", sql.VarChar(500), item.image)
                .query(`
                    INSERT INTO OrderDetails
                    (
                        order_id,
                        product_id,
                        product_name,
                        price,
                        quantity,
                        size,
                        image
                    )
                    VALUES
                    (
                        @order_id,
                        @product_id,
                        @product_name,
                        @price,
                        @quantity,
                        @size,
                        @image
                    )
                `);
        }

        // 8. Xác nhận lưu đơn hàng
        await transaction.commit();

        res.status(201).json({
            message: "Đặt hàng thành công!",
            orderId: orderId,
            totalAmount: totalAmount
        });

    } catch (error) {

        // Nếu có lỗi thì hoàn tác
        if (transaction) {
            try {
                await transaction.rollback();
            } catch (rollbackError) {
                console.error("Lỗi hoàn tác:", rollbackError);
            }
        }

        console.error("Lỗi đặt hàng:", error);

        res.status(500).json({
            message: "Không thể đặt hàng! " + error.message
        });
    }
});



// =====================================
// API ADMIN CẬP NHẬT TRẠNG THÁI ĐƠN HÀNG
// PUT /api/orders/:id/status
// =====================================

router.put("/:id/status", authMiddleware, adminMiddleware, async (req, res) => {
    const orderId = Number(req.params.id);
    const { status } = req.body;

    const allowedStatuses = [
        "Chờ xác nhận",
        "Đang giao",
        "Đã giao",
        "Đã hủy"
    ];

    if (!Number.isInteger(orderId) || orderId < 1) {
        return res.status(400).json({
            message: "Mã đơn hàng không hợp lệ!"
        });
    }

    if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
            message: "Trạng thái đơn hàng không hợp lệ!"
        });
    }

    try {
        const pool = await poolPromise;

        const result = await pool.request()
            .input("id", sql.Int, orderId)
            .input("status", sql.NVarChar(50), status)
            .query(`
                UPDATE Orders
                SET status = @status
                WHERE id = @id;

                SELECT @@ROWCOUNT AS affectedRows;
            `);

        if (result.recordset[0].affectedRows === 0) {
            return res.status(404).json({
                message: "Không tìm thấy đơn hàng!"
            });
        }

        res.json({
            message: "Cập nhật trạng thái đơn hàng thành công!",
            orderId: orderId,
            status: status
        });

    } catch (error) {
        console.error("Lỗi cập nhật trạng thái:", error);

        res.status(500).json({
            message: "Không thể cập nhật trạng thái đơn hàng!"
        });
    }
});


// =====================================
// API ADMIN LẤY TẤT CẢ ĐƠN HÀNG
// GET /api/orders/admin/all
// =====================================


router.get("/admin/all", authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const pool = await poolPromise;

        // Truy vấn JOIN lấy đơn hàng và chi tiết sản phẩm
        const result = await pool.request().query(`
            SELECT
                o.id AS order_id,
                o.user_id,
                o.fullname,
                o.phone,
                o.email,
                o.address,
                o.note,
                o.total_amount,
                o.status,
                o.created_at,

                od.id AS detail_id,
                od.product_id,
                od.product_name,
                od.price,
                od.quantity,
                od.size,
                od.image

            FROM Orders o
            LEFT JOIN OrderDetails od
                ON o.id = od.order_id

            ORDER BY o.created_at DESC, o.id DESC
        `);

        // Gom các dòng JOIN thành từng đơn hàng
        const ordersMap = new Map();

        for (const row of result.recordset) {
            if (!ordersMap.has(row.order_id)) {
                ordersMap.set(row.order_id, {
                    id: row.order_id,
                    user_id: row.user_id,
                    fullname: row.fullname,
                    phone: row.phone,
                    email: row.email,
                    address: row.address,
                    note: row.note,
                    total_amount: row.total_amount,
                    status: row.status,
                    created_at: row.created_at,
                    items: []
                });
            }

            // Chỉ thêm sản phẩm nếu đơn hàng có chi tiết
            if (row.detail_id !== null) {
                ordersMap.get(row.order_id).items.push({
                    id: row.detail_id,
                    product_id: row.product_id,
                    product_name: row.product_name,
                    price: row.price,
                    quantity: row.quantity,
                    size: row.size,
                    image: row.image
                });
            }
        }

        const orders = Array.from(ordersMap.values());

        res.json({
            message: "Lấy danh sách đơn hàng thành công!",
            orders: orders
        });

    } catch (error) {
        console.error("Lỗi lấy danh sách đơn hàng:", error);

        res.status(500).json({
            message: "Không thể lấy danh sách đơn hàng!"
        });
    }
});


module.exports = router;



// =====================================
// API LẤY LỊCH SỬ ĐƠN HÀNG
// GET /api/orders/my-orders
// =====================================

router.get("/my-orders", authMiddleware, async (req, res) => {
    try {
        const pool = await poolPromise;

        // Lấy đơn hàng của người đang đăng nhập
        const ordersResult = await pool.request()
            .input("user_id", sql.Int, req.user.id)
            .query(`
                SELECT *
                FROM Orders
                WHERE user_id = @user_id
                ORDER BY created_at DESC
            `);

        const orders = ordersResult.recordset;

        // Lấy chi tiết sản phẩm của từng đơn
        for (const order of orders) {
            const detailsResult = await pool.request()
                .input("order_id", sql.Int, order.id)
                .query(`
                    SELECT *
                    FROM OrderDetails
                    WHERE order_id = @order_id
                `);

            order.items = detailsResult.recordset;
        }

        res.json({
            message: "Lấy lịch sử đơn hàng thành công!",
            orders: orders
        });

    } catch (error) {
        console.error("Lỗi lấy lịch sử đơn hàng:", error);

        res.status(500).json({
            message: "Không thể lấy lịch sử đơn hàng!"
        });
    }
});
