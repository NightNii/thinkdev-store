
const API_URL = "http://https://thinkdev-store-backend-bhded8h0gee6a7b0.koreacentral-01.azurewebsites.net:3000/api";

// Chống chèn HTML
function escapeProductHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// Lấy sản phẩm từ Backend
async function loadShopProducts() {
    const container = document.querySelector("#product1 .pro-container");

    if (!container) return;

    container.innerHTML = "<p>Đang tải sản phẩm...</p>";

    try {
        const response = await fetch(`${API_URL}/products`);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Không thể tải sản phẩm!");
        }

        const products = data.products || [];

        if (products.length === 0) {
            container.innerHTML = "<p>Chưa có sản phẩm nào.</p>";
            return;
        }

        container.innerHTML = products.map(product => {
            const id = escapeProductHTML(product.id);
            const name = escapeProductHTML(product.name);
            const brand = escapeProductHTML(product.brand);
            const image = escapeProductHTML(product.image);
            const price = Number(product.price);

            return `
                <div class="pro" data-product-id="${id}">
                    <img src="${image}" alt="${name}">

                    <div class="des">
                        <span>${brand}</span>
                        <h5>${name}</h5>

                        <div class="star">
                            <i class="fas fa-star"></i>
                            <i class="fas fa-star"></i>
                            <i class="fas fa-star"></i>
                            <i class="fas fa-star"></i>
                            <i class="fas fa-star"></i>
                        </div>

                        <h4>$${price.toFixed(2)}</h4>
                    </div>

                    <a href="sproduct.html?id=${encodeURIComponent(product.id)}">
                        <i class="fa-solid fa-cart-plus cart"></i>
                    </a>
                </div>
            `;
        }).join("");

        // Bấm vào sản phẩm để xem chi tiết
        container.querySelectorAll(".pro").forEach(card => {
            card.addEventListener("click", event => {
                if (event.target.closest("a")) return;

                const id = card.dataset.productId;

                window.location.href =
                    `sproduct.html?id=${encodeURIComponent(id)}`;
            });
        });

    } catch (error) {
        console.error("Lỗi tải sản phẩm:", error);
        container.innerHTML =
            "<p>Không thể tải sản phẩm. Vui lòng thử lại!</p>";
    }
}

loadShopProducts();
