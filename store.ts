interface Product {
    id: number;
    title: string;
    price: number;
}

type OrderStatus = "pending" | "shipping" | "done" | "cancelled";

interface Order {
    id: number;
    customer: string;
    status: OrderStatus;
}

// Kiểu kết quả thành công hoặc thất bại
type Result<T> = { status: "success"; data: T } | { status: "error"; message: string };

// Kiểm tra dữ liệu có đúng kiểu Product không
function isProduct(value: unknown): value is Product {
    // Loại bỏ dữ liệu không phải object hoặc null
    if (typeof value !== "object" || value === null) {
        return false;
    }

    // Kiểm tra trường tồn tại và đúng kiểu dữ liệu
    return (
        "id" in value &&
        typeof value.id === "number" &&
        "title" in value &&
        typeof value.title === "string" &&
        "price" in value &&
        typeof value.price === "number"
    );
}

// Tạo class lỗi riêng kế thừa Error
class DataError extends Error {
    constructor(message: string) {
        super(message);
        this.name = "DataError";
    }
}

// Chuyển JSON thành mảng sản phẩm hợp lệ
function parseProducts(json: string): Result<Product[]> {
    try {
        // Chưa biết kiểu dữ liệu nên dùng unknown
        const data: unknown = JSON.parse(json);

        // Nếu không phải mảng thì ném lỗi
        if (!Array.isArray(data)) {
            throw new DataError("Dữ liệu không phải mảng");
        }

        // Lọc các sản phẩm hợp lệ
        const products = data.filter(isProduct);

        return {
            status: "success",
            data: products,
        };
    } catch (error) {
        // Kiểm tra lỗi có thuộc DataError không
        if (error instanceof DataError) {
            return {
                status: "error",
                message: error.message,
            };
        }

        return {
            status: "error",
            message: "JSON không hợp lệ",
        };
    }
}

// Hiển thị kết quả dựa vào status
function showResult(result: Result<Product[]>): string {
    if (result.status === "success") {
        return `Có ${result.data.length} sản phẩm`;
    }

    return `Lỗi: ${result.message}`;
}

// Tìm phần tử theo id
// T bắt buộc phải có id kiểu number
function findById<T extends { id: number }>(items: T[], id: number): T | undefined {
    return items.find((item) => item.id === id);
}

// Cập nhật phần tử theo id
// Partial cho phép chỉ truyền những trường cần sửa
function updateById<T extends { id: number }>(items: T[], id: number, changes: Partial<T>): T[] {
    // Dùng map để tạo mảng mới, không sửa mảng cũ
    return items.map((item) => {
        if (item.id === id) {
            return { ...item, ...changes };
        }

        return item;
    });
}

// Lấy giá trị theo tên trường của Product
// keyof giới hạn key là id, title hoặc price
function getField<K extends keyof Product>(product: Product, key: K): Product[K] {
    return product[key];
}

// Record bắt buộc khai báo đủ các trạng thái
const statusLabels: Record<OrderStatus, string> = {
    pending: "Chờ xử lý",
    shipping: "Đang giao hàng",
    done: "Hoàn thành",
    cancelled: "Đã hủy",
};

// Đếm số lượng đơn hàng theo trạng thái
function countByStatus(orders: Order[]): Record<OrderStatus, number> {
    const counts: Record<OrderStatus, number> = {
        pending: 0,
        shipping: 0,
        done: 0,
        cancelled: 0,
    };

    // Duyệt từng đơn hàng và tăng số lượng tương ứng
    for (const order of orders) {
        counts[order.status]++;
    }

    return counts;
}

// Dữ liệu mẫu

const products: Product[] = [
    { id: 1, title: "Áo", price: 200000 },
    { id: 2, title: "Quần", price: 300000 },
];

const orders: Order[] = [
    { id: 1, customer: "Nguyễn Văn An", status: "pending" },
    { id: 2, customer: "Trần Văn Bình", status: "done" },
    { id: 3, customer: "Lê Văn Nam", status: "pending" },
    { id: 4, customer: "Phạm Văn Hòa", status: "shipping" },
];

const product: Product = {
    id: 1,
    title: "Áo",
    price: 200000,
};

// Kiểm tra kết quả

// Test 1: JSON có sản phẩm thiếu trường
console.log("\n--- Test 1 ---");

const result1 = parseProducts('[{"id":1,"title":"Áo","price":200000},{"id":2,"title":"Quần"}]');

console.log(result1);
console.log(showResult(result1));

// Test 2: Mảng chứa dữ liệu không hợp lệ
console.log("\n--- Test 2 ---");

const result2 = parseProducts("[null, 5]");

console.log(result2);
console.log(showResult(result2));

// Test 3: Dữ liệu không phải mảng
console.log("\n--- Test 3 ---");

const result3 = parseProducts('{"id":1}');

console.log(result3);
console.log(showResult(result3));

// Test 4: JSON không hợp lệ
console.log("\n--- Test 4 ---");

const result4 = parseProducts("abc");

console.log(result4);
console.log(showResult(result4));

// Test 5: Cập nhật giá sản phẩm
console.log("\n--- Test 5 ---");

const updatedProducts = updateById(products, 1, {
    price: 250000,
});

console.log("Mảng ban đầu:", products);
console.log("Mảng sau cập nhật:", updatedProducts);

// Test 6: Tìm sản phẩm và đơn hàng theo id
console.log("\n--- Test 6 ---");

const foundProduct = findById(products, 1);
const foundOrder = findById(orders, 2);

console.log("Sản phẩm:", foundProduct);
console.log("Đơn hàng:", foundOrder);
console.log("Khách hàng:", foundOrder?.customer);
console.log("Trạng thái:", foundOrder?.status);

// Test 7: Lấy giá trị theo tên trường
console.log("\n--- Test 7 ---");

console.log(getField(product, "id"));
console.log(getField(product, "title"));
console.log(getField(product, "price"));

// Bỏ comment để kiểm tra lỗi sai tên trường
// console.log(getField(product, "color"));

// Test 8: Hiển thị nhãn trạng thái
console.log("\n--- Test 8 ---");

console.log(statusLabels);

// Thử xóa một trạng thái trong statusLabels để kiểm tra lỗi

// Test 9: Thống kê đơn hàng theo trạng thái
console.log("\n--- Test 9 ---");

console.log(countByStatus(orders));
