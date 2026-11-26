
const CART_KEY = "thinhdev_cart";

// Lấy dữ liệu giỏ hàng
function getCart() {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
}

// Lưu dữ liệu giỏ hàng
function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

// Định dạng giá tiền
function formatPrice(price) {
    return "$" + Number(price).toFixed(2);
}

// Chống chèn HTML khi hiển thị dữ liệu
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}



// ADD TO CART
const addButton = document.getElementById("addToCart");

if (addButton) {
    addButton.addEventListener("click", function() {

        // Lấy sản phẩm đang xem
        const product = window.currentProduct;

        if (!product) {
            alert("Không tìm thấy thông tin sản phẩm!");
            return;
        }

        // Lấy size và số lượng
        const size = document.getElementById("productSize").value;
        const quantity = Number(
            document.getElementById("productQuantity").value
        );

        const message = document.getElementById("cartMessage");

        // Kiểm tra size
        if (!size) {
            message.textContent = "Vui lòng chọn kích cỡ!";
            return;
        }

        // Kiểm tra số lượng
        if (!Number.isInteger(quantity) || quantity < 1) {
            message.textContent = "Số lượng phải lớn hơn 0!";
            return;
        }

        // Lấy giỏ hàng hiện tại
        const cart = getCart();

        // Kiểm tra sản phẩm đã tồn tại chưa
        const existingProduct = cart.find(item =>
            item.id === product.id && item.size === size
        );

        if (existingProduct) {
            existingProduct.quantity += quantity;
        } else {
            cart.push({
                id: product.id,
                name: product.name,
                price: product.price,
                image: product.image,
                size: size,
                quantity: quantity
            });
        }

        // Lưu giỏ hàng
        saveCart(cart);

        message.textContent = "Đã thêm sản phẩm vào giỏ hàng!";
    });
}


// ================================
// 2. HIỂN THỊ GIỎ HÀNG
// ================================

function renderCart() {

    const cartItems = document.getElementById("cartItems");

    if (!cartItems) return;

    const cart = getCart();

    if (cart.length === 0) {
        cartItems.innerHTML = `
            <tr>
                <td colspan="6">Giỏ hàng của bạn đang trống!</td>
            </tr>
        `;
    } else {

        cartItems.innerHTML = cart.map((item, index) => `
            <tr>
                <td>
                    <a href="#" data-remove="${index}">
                        <i class="far fa-times-circle"></i>
                    </a>
                </td>

                <td>
                    <img src="${escapeHTML(item.image)}" alt="">
                </td>

                <td>
                    ${escapeHTML(item.name)}
                    <br>
                    Size: ${escapeHTML(item.size)}
                </td>

                <td>${formatPrice(item.price)}</td>

                <td>
                    <input
                        type="number"
                        min="1"
                        value="${item.quantity}"
                        data-quantity="${index}"
                    >
                </td>

                <td>
                    ${formatPrice(item.price * item.quantity)}
                </td>
            </tr>
        `).join("");
    }

    // Tính tổng tiền
    const subtotal = cart.reduce((total, item) => {
        return total + item.price * item.quantity;
    }, 0);

    document.getElementById("cartSubtotal").textContent =
        formatPrice(subtotal);

    document.getElementById("cartTotal").textContent =
        formatPrice(subtotal);
}


// ================================
// 3. XÓA SẢN PHẨM
// ================================

const cartTable = document.getElementById("cartItems");

if (cartTable) {

    cartTable.addEventListener("click", function(event) {

        const removeButton = event.target.closest("[data-remove]");

        if (!removeButton) return;

        event.preventDefault();

        const index = Number(removeButton.dataset.remove);

        const cart = getCart();

        cart.splice(index, 1);

        saveCart(cart);

        renderCart();
    });


    // ================================
    // 4. CẬP NHẬT SỐ LƯỢNG
    // ================================

    cartTable.addEventListener("change", function(event) {

        if (!event.target.matches("[data-quantity]")) return;

        const index = Number(event.target.dataset.quantity);

        const quantity = Number(event.target.value);

        if (!Number.isInteger(quantity) || quantity < 1) {
            alert("Số lượng phải lớn hơn 0!");
            renderCart();
            return;
        }

        const cart = getCart();

        cart[index].quantity = quantity;

        saveCart(cart);

        renderCart();
    });
}

// Khởi tạo hiển thị giỏ hàng
renderCart();
