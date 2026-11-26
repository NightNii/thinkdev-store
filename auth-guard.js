
// Kiểm tra người dùng đã đăng nhập chưa
function isLoggedIn() {
    const token = localStorage.getItem("token");
    const user = localStorage.getItem("user");

    return !!(token && user);
}

// Chặn truy cập trang yêu cầu đăng nhập
function requireLogin() {
    if (!isLoggedIn()) {
        alert("Bạn cần đăng nhập để sử dụng chức năng này!");

        window.location.href =
            "login.html?redirect=" +
            encodeURIComponent(window.location.href);
    }
}
