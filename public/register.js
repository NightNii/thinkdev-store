
const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", async function(event) {

        // Ngăn form tải lại trang
        event.preventDefault();

        // Lấy dữ liệu từ các ô nhập
        const fullname = document.getElementById("fullname").value.trim();
        const email = document.getElementById("email").value.trim();
        const phone = document.getElementById("phone").value.trim();
        const password = document.getElementById("password").value;
        const confirmPassword = document.getElementById("confirmPassword").value;

        const message = document.getElementById("registerMessage");

        // Kiểm tra họ tên
        if (fullname.length < 2) {
            message.textContent = "Họ tên phải có ít nhất 2 ký tự!";
            message.style.color = "red";
            return;
        }

        // Kiểm tra email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(email)) {
            message.textContent = "Email không hợp lệ!";
            message.style.color = "red";
            return;
        }

        // Kiểm tra số điện thoại
        const phoneRegex = /^[0-9]{10,11}$/;

        if (!phoneRegex.test(phone)) {
            message.textContent = "Số điện thoại phải có 10-11 chữ số!";
            message.style.color = "red";
            return;
        }

        // Kiểm tra mật khẩu
        if (password.length < 8) {
            message.textContent = "Mật khẩu phải có ít nhất 8 ký tự!";
            message.style.color = "red";
            return;
        }

        // Kiểm tra xác nhận mật khẩu
        if (password !== confirmPassword) {
            message.textContent = "Mật khẩu xác nhận không khớp!";
            message.style.color = "red";
            return;
        }

        // GỬI DỮ LIỆU ĐẾN BACKEND
        try {
            message.textContent = "Đang xử lý đăng ký...";
            message.style.color = "blue";

            const response = await fetch(
                "http://https://thinkdev-store-backend-bhded8h0gee6a7b0.koreacentral-01.azurewebsites.net:3000/api/auth/register",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        fullname: fullname,
                        email: email,
                        phone: phone,
                        password: password
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                message.textContent = data.message || "Đăng ký thất bại!";
                message.style.color = "red";
                return;
            }

            // Đăng ký thành công
            message.textContent = data.message;
            message.style.color = "green";

            // Xóa dữ liệu trong form
            registerForm.reset();

        } catch (error) {
            console.error("Lỗi đăng ký:", error);

            message.textContent =
                "Không thể kết nối đến máy chủ!";
            message.style.color = "red";
        }

    });
}
