
const API_URL = "http://https://thinkdev-store-backend-bhded8h0gee6a7b0.koreacentral-01.azurewebsites.net:3000/api";

// Lấy thông tin đăng nhập
const token = localStorage.getItem("token");
const user = JSON.parse(localStorage.getItem("user") || "null");

// Kiểm tra quyền Admin
if (!token || !user || user.role !== "admin") {
    alert("Bạn không có quyền truy cập trang Admin!");
    window.location.href = "login.html";
}

// Hiển thị tên Admin
document.getElementById("adminName").textContent =
    user ? user.fullname : "Quản trị viên";

// Các trạng thái đơn hàng
const orderStatuses = [
    "Chờ xác nhận",
    "Đang giao",
    "Đã giao",
    "Đã hủy"
];

let allOrders = [];
let allUsers = [];
let allProducts = [];
// =====================================
// HÀM GỌI API
// =====================================

async function callAPI(url, options = {}) {
    const response = await fetch(API_URL + url, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
            ...options.headers
        }
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Có lỗi xảy ra!");
    }

    return data;
}

// =====================================
// HIỂN THỊ THÔNG BÁO
// =====================================

function showMessage(elementId, message, type = "success") {
    const element = document.getElementById(elementId);

    element.innerHTML = `
        <div class="message ${type}">
            ${escapeHTML(message)}
        </div>
    `;
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// =====================================
// ĐỊNH DẠNG DỮ LIỆU
// =====================================

function formatMoney(value) {
    return Number(value || 0).toLocaleString("vi-VN") + " ₫";
}

function formatDate(value) {
    if (!value) return "";

    return new Date(value).toLocaleString("vi-VN");
}

// =====================================
// LẤY DANH SÁCH ĐƠN HÀNG
// =====================================

async function loadOrders() {
    const tbody = document.getElementById("ordersTableBody");

    try {
        const data = await callAPI("/orders/admin/all");

        allOrders = data.orders || [];

        renderOrders();
        updateDashboard();

    } catch (error) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6">${escapeHTML(error.message)}</td>
            </tr>
        `;
    }
}

// =====================================
// HIỂN THỊ ĐƠN HÀNG
// =====================================

function renderOrders() {
    const tbody = document.getElementById("ordersTableBody");

    if (allOrders.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6">Chưa có đơn hàng nào.</td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = allOrders.map(order => `
        <tr>
            <td>#${order.id}</td>

            <td>${escapeHTML(order.fullname)}</td>

            <td>${escapeHTML(formatDate(order.created_at))}</td>

            <td>${formatMoney(order.total_amount)}</td>

            <td>
                <span class="status-label">
                    ${escapeHTML(order.status)}
                </span>
            </td>

            <td>
                <button class="action-btn detail-btn"
                    onclick="viewOrderDetail(${Number(order.id)})">
                    Chi tiết
                </button>

                <select class="status-control"
                    id="status-${Number(order.id)}">

                    ${orderStatuses.map(status => `
                        <option value="${escapeHTML(status)}"
                            ${order.status === status ? "selected" : ""}>
                            ${escapeHTML(status)}
                        </option>
                    `).join("")}

                </select>

                <button class="action-btn"
                    onclick="updateOrderStatus(${Number(order.id)})">
                    Lưu
                </button>
            </td>
        </tr>
    `).join("");
}

// =====================================
// CẬP NHẬT TRẠNG THÁI ĐƠN HÀNG
// =====================================

async function updateOrderStatus(orderId) {
    const select = document.getElementById(`status-${orderId}`);
    const status = select.value;

    if (!confirm(`Bạn có chắc muốn đổi trạng thái đơn hàng #${orderId}?`)) {
        return;
    }

    try {
        const data = await callAPI(`/orders/${orderId}/status`, {
            method: "PUT",
            body: JSON.stringify({ status })
        });

        showMessage("ordersMessage", data.message, "success");

        await loadOrders();

    } catch (error) {
        showMessage("ordersMessage", error.message, "error");
    }
}

// =====================================
// XEM CHI TIẾT ĐƠN HÀNG
// =====================================

function viewOrderDetail(orderId) {
    const order = allOrders.find(item => Number(item.id) === orderId);

    if (!order) return;

    const content = document.getElementById("orderDetailContent");

    const products = order.items || [];

    content.innerHTML = `
        <div class="detail-info">
            <p><strong>Mã đơn:</strong> #${order.id}</p>
            <p><strong>Khách hàng:</strong> ${escapeHTML(order.fullname)}</p>
            <p><strong>Số điện thoại:</strong> ${escapeHTML(order.phone)}</p>
            <p><strong>Email:</strong> ${escapeHTML(order.email)}</p>
            <p><strong>Địa chỉ:</strong> ${escapeHTML(order.address)}</p>
            <p><strong>Ghi chú:</strong> ${escapeHTML(order.note || "Không có")}</p>
            <p><strong>Ngày đặt:</strong> ${escapeHTML(formatDate(order.created_at))}</p>
            <p><strong>Trạng thái:</strong> ${escapeHTML(order.status)}</p>
            <p><strong>Tổng tiền:</strong> ${formatMoney(order.total_amount)}</p>
        </div>

        <div class="detail-products">
            <h3>Sản phẩm trong đơn</h3>

            ${products.length === 0
                ? "<p>Không có sản phẩm.</p>"
                : products.map(item => `
                    <div class="detail-product">
                        ${item.image
                            ? `<img src="${escapeHTML(item.image)}" alt="">`
                            : ""
                        }

                        <strong>${escapeHTML(item.product_name)}</strong>

                        <p>Giá: ${formatMoney(item.price)}</p>
                        <p>Số lượng: ${Number(item.quantity)}</p>
                        <p>Size: ${escapeHTML(item.size || "Không có")}</p>
                    </div>
                `).join("")
            }
        </div>
    `;

    document.getElementById("orderModal").hidden = false;
}

// =====================================
// ĐÓNG HỘP CHI TIẾT
// =====================================

document.getElementById("closeModal").addEventListener("click", () => {
    document.getElementById("orderModal").hidden = true;
});

document.getElementById("orderModal").addEventListener("click", event => {
    if (event.target.id === "orderModal") {
        event.currentTarget.hidden = true;
    }
});

// =====================================
// LẤY DANH SÁCH TÀI KHOẢN
// =====================================

async function loadUsers() {
    const tbody = document.getElementById("usersTableBody");

    try {
        const data = await callAPI("/auth/admin/users");

        allUsers = data.users || [];

        renderUsers();
        updateDashboard();

    } catch (error) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6">${escapeHTML(error.message)}</td>
            </tr>
        `;
    }
}


// =====================================
// QUẢN LÝ SẢN PHẨM
// =====================================

// Lấy danh sách sản phẩm từ Backend
async function loadProducts() {
    const tbody = document.getElementById("productsTableBody");

    try {
        const data = await callAPI("/products");

        allProducts = data.products || [];

        renderProducts();

    } catch (error) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6">${escapeHTML(error.message)}</td>
            </tr>
        `;
    }
}

// Hiển thị danh sách sản phẩm
function renderProducts() {
    const tbody = document.getElementById("productsTableBody");

    if (allProducts.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6">Chưa có sản phẩm nào.</td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = allProducts.map(product => `
        <tr>
            <td>${escapeHTML(product.id)}</td>

            <td>
                ${product.image
                    ? `<img src="${escapeHTML(product.image)}"
                        alt=""
                        style="width:50px;height:50px;object-fit:cover;">`
                    : "Chưa có ảnh"
                }
            </td>

            <td>${escapeHTML(product.name)}</td>

            <td>${escapeHTML(product.brand || "Chưa có")}</td>

            <td>${formatMoney(product.price)}</td>

            <td>
                <button class="action-btn"
                    data-product-action="edit"
                    data-product-id="${escapeHTML(product.id)}">
                    Sửa
                </button>

                <button class="action-btn"
                    data-product-action="delete"
                    data-product-id="${escapeHTML(product.id)}">
                    Xóa
                </button>
            </td>
        </tr>
    `).join("");
}

// Nhập thông tin sản phẩm
function getProductInput(product = null) {
    const id = product
        ? product.id
        : prompt("Nhập mã sản phẩm:");

    if (id === null) return null;

    const name = prompt(
        "Nhập tên sản phẩm:",
        product ? product.name : ""
    );

    if (name === null) return null;

    const brand = prompt(
        "Nhập thương hiệu:",
        product ? product.brand || "" : ""
    );

    if (brand === null) return null;

    const price = prompt(
        "Nhập giá sản phẩm:",
        product ? product.price : ""
    );

    if (price === null) return null;

    const image = prompt(
        "Nhập đường dẫn hình ảnh:",
        product ? product.image || "" : ""
    );

    if (image === null) return null;

    if (!id.trim() || !name.trim()) {
        alert("Mã và tên sản phẩm không được để trống!");
        return null;
    }

    if (price.trim() === "" ||
        !Number.isFinite(Number(price)) ||
        Number(price) < 0) {
        alert("Giá sản phẩm không hợp lệ!");
        return null;
    }

    return {
        id: id.trim(),
        name: name.trim(),
        brand: brand.trim(),
        price: Number(price),
        image: image.trim()
    };
}

// Thêm sản phẩm
async function addProduct() {
    const product = getProductInput();

    if (!product) return;

    try {
        const data = await callAPI("/products", {
            method: "POST",
            body: JSON.stringify(product)
        });

        showMessage("productsMessage", data.message, "success");

        await loadProducts();

    } catch (error) {
        showMessage("productsMessage", error.message, "error");
    }
}

// Sửa sản phẩm
async function editProduct(productId) {
    const product = allProducts.find(
        item => String(item.id) === String(productId)
    );

    if (!product) return;

    const updatedProduct = getProductInput(product);

    if (!updatedProduct) return;

    try {
        const data = await callAPI(
            `/products/${encodeURIComponent(productId)}`,
            {
                method: "PUT",
                body: JSON.stringify(updatedProduct)
            }
        );

        showMessage("productsMessage", data.message, "success");

        await loadProducts();

    } catch (error) {
        showMessage("productsMessage", error.message, "error");
    }
}

// Xóa sản phẩm
async function deleteProduct(productId) {
    const confirmed = confirm(
        `Bạn có chắc muốn xóa sản phẩm ${productId}?`
    );

    if (!confirmed) return;

    try {
        const data = await callAPI(
            `/products/${encodeURIComponent(productId)}`,
            {
                method: "DELETE"
            }
        );

        showMessage("productsMessage", data.message, "success");

        await loadProducts();

    } catch (error) {
        showMessage("productsMessage", error.message, "error");
    }
}

// Nút thêm sản phẩm
document.getElementById("addProductBtn")
    .addEventListener("click", addProduct);

// Xử lý nút sửa và xóa
document.getElementById("productsTableBody")
    .addEventListener("click", event => {
        const button = event.target.closest("button[data-product-action]");

        if (!button) return;

        const action = button.dataset.productAction;
        const productId = button.dataset.productId;

        if (action === "edit") {
            editProduct(productId);
        }

        if (action === "delete") {
            deleteProduct(productId);
        }
    });


// =====================================
// HIỂN THỊ TÀI KHOẢN
// =====================================

function renderUsers() {
    const tbody = document.getElementById("usersTableBody");

    if (allUsers.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6">Chưa có tài khoản nào.</td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = allUsers.map(item => `
        <tr>
            <td>${Number(item.id)}</td>
            <td>${escapeHTML(item.fullname)}</td>
            <td>${escapeHTML(item.email)}</td>
            <td>${escapeHTML(item.phone || "Chưa có")}</td>
            <td>${item.role === "admin" ? "Admin" : "Khách hàng"}</td>
            <td>${escapeHTML(formatDate(item.created_at))}</td>
        </tr>
    `).join("");
}

// =====================================
// CẬP NHẬT THỐNG KÊ
// =====================================

function updateDashboard() {
    document.getElementById("totalOrders").textContent =
        allOrders.length;

    document.getElementById("totalUsers").textContent =
        allUsers.length;

    const pending = allOrders.filter(order =>
        order.status === "Chờ xác nhận"
    ).length;

    document.getElementById("pendingOrders").textContent =
        pending;

    const revenue = allOrders
        .filter(order => order.status === "Đã giao")
        .reduce((total, order) => {
            return total + Number(order.total_amount || 0);
        }, 0);

    document.getElementById("totalRevenue").textContent =
        formatMoney(revenue);
}

// =====================================
// CHUYỂN CÁC MỤC QUẢN LÝ
// =====================================

document.querySelectorAll(".menu-item[data-section]").forEach(item => {
    item.addEventListener("click", event => {
        event.preventDefault();

        const sectionId = item.dataset.section;

        document.querySelectorAll(".admin-section").forEach(section => {
            section.hidden = section.id !== sectionId;
        });

        document.querySelectorAll(".menu-item").forEach(menu => {
            menu.classList.remove("active");
        });

        item.classList.add("active");

        if (sectionId === "orders") {
            loadOrders();
        }

        if (sectionId === "users") {
            loadUsers();
        }
        if (sectionId === "products") {
            loadProducts();
        }

        if (sectionId === "dashboard") {
            loadOrders();
            loadUsers();
        }
    });
});

// =====================================
// ĐĂNG XUẤT
// =====================================

document.getElementById("logoutBtn").addEventListener("click", () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    window.location.href = "login.html";
});

// =====================================
// KHỞI ĐỘNG TRANG ADMIN
// =====================================

if (token && user && user.role === "admin") {
    loadOrders();
    loadUsers();
}
