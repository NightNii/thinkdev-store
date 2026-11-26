
// =====================================
// 1. LẤY DỮ LIỆU GIỎ HÀNG
// =====================================

const CHECKOUT_CART_KEY = "thinhdev_cart";

function getCheckoutCart() {
    return JSON.parse(localStorage.getItem(CHECKOUT_CART_KEY)) || [];
}


// =====================================
// 2. ĐỊNH DẠNG GIÁ TIỀN
// =====================================

function formatCheckoutPrice(price) {
    return "$" + Number(price).toFixed(2);
}


// =====================================
// 3. CHỐNG CHÈN HTML
// =====================================

function escapeCheckoutHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}


// =====================================
// 4. HIỂN THỊ SẢN PHẨM THANH TOÁN
// =====================================

function renderCheckout() {

    const checkoutItems = document.getElementById("checkoutItems");
    const checkoutTotal = document.getElementById("checkoutTotal");

    // Không phải trang thanh toán thì bỏ qua
    if (!checkoutItems || !checkoutTotal) return;

    const cart = getCheckoutCart();

    // Kiểm tra giỏ hàng trống
    if (cart.length === 0) {
        checkoutItems.innerHTML = `
            <p>Giỏ hàng của bạn đang trống!</p>
        `;

        checkoutTotal.textContent = "$0.00";
        return;
    }

    // Hiển thị danh sách sản phẩm
    checkoutItems.innerHTML = cart.map(item => {

        const name = escapeCheckoutHTML(item.name);
        const image = escapeCheckoutHTML(item.image);
        const size = escapeCheckoutHTML(item.size);

        const price = Number(item.price);
        const quantity = Number(item.quantity);

        return `
            <div class="checkout-item">

                <div class="checkout-product">
                    <img src="${image}" alt="${name}">

                    <div>
                        <h4>${name}</h4>
                        <p>Size: ${size}</p>
                        <p>Số lượng: ${quantity}</p>
                    </div>
                </div>

                <strong>
                    ${formatCheckoutPrice(price * quantity)}
                </strong>

            </div>
        `;

    }).join("");

    // Tính tổng tiền
    const total = cart.reduce((sum, item) => {
        return sum + Number(item.price) * Number(item.quantity);
    }, 0);

    checkoutTotal.textContent = formatCheckoutPrice(total);
}


// =====================================
// 5. KIỂM TRA ĐĂNG NHẬP TRANG THANH TOÁN
// =====================================

document.addEventListener("DOMContentLoaded", function () {

    // Nếu đang ở trang checkout
    if (document.getElementById("checkoutForm")) {

        const token = localStorage.getItem("token");
        const user = localStorage.getItem("user");

        if (!token || !user) {
            alert("Bạn cần đăng nhập trước khi thanh toán!");
            window.location.href = "login.html";
            return;
        }

        // Hiển thị thông tin tài khoản đã đăng nhập
        try {
            const userData = JSON.parse(user);

            if (userData.fullname) {
                document.getElementById("fullname").value =
                    userData.fullname;
            }

            if (userData.email) {
                document.getElementById("email").value =
                    userData.email;
            }

        } catch (error) {
            console.error("Không đọc được thông tin người dùng:", error);
        }

        renderCheckout();
    }


    // =====================================
    // 6. NÚT TIẾN HÀNH THANH TOÁN
    // =====================================

    const checkoutBtn = document.getElementById("checkoutBtn");

    if (checkoutBtn) {

        checkoutBtn.addEventListener("click", function () {

            const token = localStorage.getItem("token");
            const user = localStorage.getItem("user");

            if (!token || !user) {
                alert("Bạn cần đăng nhập trước khi thanh toán!");
                window.location.href = "login.html";
                return;
            }

            window.location.href = "checkout.html";
        });
    }


 
const checkoutForm = document.getElementById("checkoutForm");

if (checkoutForm) {
    checkoutForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        // 1. Lấy token đăng nhập
        const token = localStorage.getItem("token");

        if (!token) {
            alert("Bạn cần đăng nhập trước khi đặt hàng!");
            window.location.href = "login.html";
            return;
        }

        // 2. Lấy thông tin người nhận
        const fullname = document.getElementById("fullname").value.trim();
        const phone = document.getElementById("phone").value.trim();
        const email = document.getElementById("email").value.trim();
        const address = document.getElementById("address").value.trim();
        const note = document.getElementById("note").value.trim();

        // 3. Lấy giỏ hàng
        const cart = getCheckoutCart();

        if (cart.length === 0) {
            alert("Giỏ hàng của bạn đang trống!");
            return;
        }

        // 4. Kiểm tra thông tin
        if (!fullname || !phone || !email || !address) {
            alert("Vui lòng nhập đầy đủ thông tin nhận hàng!");
            return;
        }

        try {
            // 5. Gửi dữ liệu đến Backend
            const response = await fetch(
                "http://https://thinkdev-store-backend-bhded8h0gee6a7b0.koreacentral-01.azurewebsites.net:3000/api/orders",
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": "Bearer " + token
                    },

                    body: JSON.stringify({
                        fullname,
                        phone,
                        email,
                        address,
                        note,
                        cart
                    })
                }
            );

            const data = await response.json();

            // 6. Kiểm tra kết quả
            if (!response.ok) {
                alert(data.message || "Đặt hàng thất bại!");
                return;
            }

            // 7. Đặt hàng thành công
            alert(
                "Đặt hàng thành công!\n" +
                "Mã đơn hàng: " + data.orderId
            );

            // Xóa giỏ hàng sau khi lưu thành công
            localStorage.removeItem("thinhdev_cart");

            // Chuyển về trang chủ
            window.location.href = "index.html";

        } catch (error) {
            console.error("Lỗi đặt hàng:", error);

            alert("Không thể kết nối đến máy chủ!");
        }
    });
}


});
