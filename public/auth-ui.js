
document.addEventListener("DOMContentLoaded", function () {

    // Lấy các phần tử trên thanh điều hướng
    const loginNav = document.getElementById("login-nav");
    const registerNav = document.getElementById("register-nav");
    const userNav = document.getElementById("user-nav");
    const userName = document.getElementById("user-name");
    const logoutNav = document.getElementById("logout-nav");
    const logoutBtn = document.getElementById("logout-btn");
    const adminNav = document.getElementById("admin-nav");

    // Lấy thông tin đăng nhập
    const token = localStorage.getItem("token");
    const userData = localStorage.getItem("user");

    let user = null;

    try {
        user = userData ? JSON.parse(userData) : null;
    } catch (error) {
        console.error("Thông tin người dùng không hợp lệ:", error);
    }

    // Kiểm tra người dùng đã đăng nhập chưa
    const isLoggedIn = token && user && user.fullname;

    if (isLoggedIn) {

        // Ẩn Đăng nhập và Đăng ký
        if (loginNav) loginNav.style.display = "none";
        if (registerNav) registerNav.style.display = "none";

        // Hiện tên tài khoản và nút Đăng xuất
        if (userNav) userNav.style.display = "";
        if (logoutNav) logoutNav.style.display = "";

        // Hiển thị tên người dùng an toàn
        if (userName) {
            userName.textContent = "Xin chào, " + user.fullname;
        }

        // Chỉ tài khoản Admin mới thấy mục Admin
        if (adminNav) {
            adminNav.style.display =
                user.role === "admin" ? "" : "none";
        }

    } else {

        // Chưa đăng nhập
        if (loginNav) loginNav.style.display = "";
        if (registerNav) registerNav.style.display = "";

        if (userNav) userNav.style.display = "none";
        if (logoutNav) logoutNav.style.display = "none";

        // Ẩn mục Admin
        if (adminNav) adminNav.style.display = "none";
    }

    // Xử lý đăng xuất
    if (logoutBtn) {
        logoutBtn.addEventListener("click", function (event) {

            event.preventDefault();

            localStorage.removeItem("token");
            localStorage.removeItem("user");

            window.location.href = "index.html";
        });
    }

});
