
const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async function(event) {

        // Ngăn form tải lại trang
        event.preventDefault();

        // Lấy dữ liệu từ các ô nhập
        const email = document.getElementById("loginEmail").value.trim();
        const password = document.getElementById("loginPassword").value;

        const message = document.getElementById("loginMessage");

        // Kiểm tra email
        if (!email || !password) {
            message.textContent = "Vui lòng nhập đầy đủ email và mật khẩu!";
            message.style.color = "red";
            return;
        }

        // GỬI DỮ LIỆU ĐẾN BACKEND
        try {
            message.textContent = "Đang xử lý đăng nhập...";
            message.style.color = "blue";

            const response = await fetch(
                "http://https://thinkdev-store-backend-bhded8h0gee6a7b0.koreacentral-01.azurewebsites.net:3000/api/auth/login",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        email: email,
                        password: password
                    })
                }
            );

            const data = await response.json();

            // Kiểm tra kết quả đăng nhập
            if (!response.ok) {
                message.textContent = data.message || "Đăng nhập thất bại!";
                message.style.color = "red";
                return;
            }

            // Lưu Token và thông tin người dùng
            localStorage.setItem("token", data.token);

            localStorage.setItem(
                "user",
                JSON.stringify(data.user)
            );

            message.textContent = data.message;
message.style.color = "green";

loginForm.reset();

// Chuyển về trang chủ sau 1 giây
setTimeout(function () {
    window.location.href = "index.html";
}, 1000);

        } catch (error) {
            console.error("Lỗi đăng nhập:", error);

            message.textContent =
                "Không thể kết nối đến máy chủ!";
            message.style.color = "red";
        }

    });
}
