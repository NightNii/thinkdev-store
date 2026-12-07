
const API_URL = "https://thinkdev-store-backend2026-gyhfb2gndjayfpez.eastasia-01.azurewebsites.net";


// Lấy ID sản phẩm trên URL
const params = new URLSearchParams(window.location.search);
const productId = params.get("id");

// Lấy sản phẩm từ Backend
async function loadProductDetail() {
    try {
        const response = await fetch(`${API_URL}/api/products`);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Không thể tải sản phẩm!");
        }

        // Tìm sản phẩm theo ID
        const products = Array.isArray(data)
            ? data
            : (data.products || []);
        const product = products.find(item => item.id === productId);

        if (!product) {
            alert("Không tìm thấy sản phẩm!");
            return;
        }

        // Hiển thị thông tin sản phẩm
        document.getElementById("productName").textContent = product.name;

        document.querySelector(".single-pro-details h6").textContent =
            "Home / " + product.brand;

        document.getElementById("productPrice").textContent =
            "$" + Number(product.price).toFixed(2);

        document.getElementById("MainImg").src = product.image;

        // Lưu sản phẩm để chức năng thêm giỏ hàng sử dụng
        window.currentProduct = product;

    } catch (error) {
        console.error("Lỗi tải chi tiết sản phẩm:", error);
        alert("Không thể tải thông tin sản phẩm!");
    }
}

loadProductDetail();
