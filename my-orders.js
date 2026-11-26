
// =====================================
// 1. LẤY CÁC PHẦN TỬ HTML
// =====================================

const ordersList = document.getElementById("ordersList");
const ordersMessage = document.getElementById("ordersMessage");


// =====================================
// 2. ĐỊNH DẠNG GIÁ TIỀN
// =====================================

function formatOrderPrice(price) {
    return "$" + Number(price).toFixed(2);
}


// =====================================
// 3. ĐỊNH DẠNG NGÀY ĐẶT HÀNG
// =====================================

function formatOrderDate(date) {
    return new Date(date).toLocaleString("vi-VN");
}


// =====================================
// 4. CHỐNG CHÈN HTML
// =====================================

function escapeOrderHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}


// =====================================
// 5. LẤY LỊCH SỬ ĐƠN HÀNG TỪ BACKEND
// =====================================

async function loadMyOrders() {

    const token = localStorage.getItem("token");

    if (!token) {
        alert("Bạn cần đăng nhập để xem lịch sử đơn hàng!");
        window.location.href = "login.html";
        return;
    }

    try {

        ordersMessage.textContent = "Đang tải lịch sử đơn hàng...";

        const response = await fetch(
            "http://https://thinkdev-store-backend-bhded8h0gee6a7b0.koreacentral-01.azurewebsites.net:3000/api/orders/my-orders",
            {
                method: "GET",
                headers: {
                    "Authorization": "Bearer " + token
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {

            ordersMessage.textContent =
                data.message || "Không thể tải lịch sử đơn hàng!";

            if (response.status === 401 || response.status === 403) {
                localStorage.removeItem("token");
                localStorage.removeItem("user");

                alert("Phiên đăng nhập không hợp lệ. Vui lòng đăng nhập lại!");
                window.location.href = "login.html";
            }

            return;
        }

        ordersMessage.textContent = "";

        renderMyOrders(data.orders || []);

    } catch (error) {

        console.error("Lỗi tải đơn hàng:", error);

        ordersMessage.textContent =
            "Không thể kết nối đến máy chủ!";
    }
}


// =====================================
// 6. HIỂN THỊ DANH SÁCH ĐƠN HÀNG
// =====================================

function renderMyOrders(orders) {

    // Kiểm tra nếu chưa có đơn hàng

    if (orders.length === 0) {

        ordersList.innerHTML = `
            <div class="no-orders">
                <i class="fa-solid fa-box-open"></i>

                <h3>Bạn chưa có đơn hàng nào!</h3>

                <a href="shop.html" class="normal">
                    Tiếp tục mua sắm
                </a>
            </div>
        `;

        return;
    }


    // Hiển thị từng đơn hàng

    ordersList.innerHTML = orders.map(order => {

        // Lấy danh sách sản phẩm trong đơn hàng

        const orderItems = (order.items || []).map(item => `
            <div class="my-order-item">

                <img
                    src="${escapeOrderHTML(item.image || "img/no-image.png")}"
                    alt="${escapeOrderHTML(item.product_name)}"
                >

                <div class="my-order-product-info">

                    <h4>${escapeOrderHTML(item.product_name)}</h4>

                    <p>
                        Size: ${escapeOrderHTML(item.size || "Không có")}
                    </p>

                    <p>
                        Số lượng: ${Number(item.quantity)}
                    </p>

                    <p>
                        Đơn giá: ${formatOrderPrice(item.price)}
                    </p>

                </div>

                <strong>
                    ${formatOrderPrice(
                        Number(item.price) * Number(item.quantity)
                    )}
                </strong>

            </div>
        `).join("");


        // Tạo giao diện đơn hàng

        return `
            <div class="my-order-card">

                <!-- THÔNG TIN ĐƠN HÀNG -->

                <div class="my-order-header">

                    <div>

                        <h3>Đơn hàng #${Number(order.id)}</h3>

                        <p>
                            Ngày đặt:
                            ${formatOrderDate(order.created_at)}
                        </p>

                    </div>

                    <span class="my-order-status">
                        ${escapeOrderHTML(order.status || "Chờ xác nhận")}
                    </span>

                </div>


                <!-- DANH SÁCH SẢN PHẨM -->

                <div class="my-order-products">
                    ${orderItems}
                </div>


                <!-- TỔNG TIỀN -->

                <div class="my-order-footer">

                    <span>Tổng tiền:</span>

                    <strong>
                        ${formatOrderPrice(order.total_amount)}
                    </strong>

                </div>


                <!-- NÚT XEM CHI TIẾT -->

                <div class="my-order-actions">

                    <button
                        class="view-order-detail"
                        onclick="toggleOrderDetail(${Number(order.id)})"
                    >
                        Xem chi tiết
                    </button>

                </div>


                <!-- THÔNG TIN CHI TIẾT ĐƠN HÀNG -->

                <div
                    class="my-order-detail"
                    id="order-detail-${Number(order.id)}"
                    style="display: none;"
                >

                    <h4>Thông tin nhận hàng</h4>

                    <p>
                        <strong>Họ tên:</strong>
                        ${escapeOrderHTML(order.fullname)}
                    </p>

                    <p>
                        <strong>Số điện thoại:</strong>
                        ${escapeOrderHTML(order.phone)}
                    </p>

                    <p>
                        <strong>Email:</strong>
                        ${escapeOrderHTML(order.email)}
                    </p>

                    <p>
                        <strong>Địa chỉ:</strong>
                        ${escapeOrderHTML(order.address)}
                    </p>

                    <p>
                        <strong>Ghi chú:</strong>
                        ${escapeOrderHTML(order.note || "Không có")}
                    </p>

                    <h4>Chi tiết sản phẩm</h4>

                    ${orderItems}

                </div>

            </div>
        `;

    }).join("");
}


// =====================================
// 7. ẨN / HIỆN CHI TIẾT ĐƠN HÀNG
// =====================================

function toggleOrderDetail(orderId) {

    const detail = document.getElementById(
        "order-detail-" + orderId
    );

    if (!detail) return;

    if (detail.style.display === "none") {

        detail.style.display = "block";

    } else {

        detail.style.display = "none";

    }
}


// =====================================
// 8. KHỞI CHẠY
// =====================================

loadMyOrders();
