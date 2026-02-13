import axios from 'axios';

const axiosClient = axios.create({
    baseURL: 'http://localhost:5000/api',
    headers: {
        'Content-Type': 'application/json',
    },
});

// Interceptor: Tự động chèn Token vào mỗi Request
axiosClient.interceptors.request.use((config) => {
    const token = localStorage.getItem('token'); // Lấy token từ bộ nhớ
    if (token) {
        // Gắn vào Header theo chuẩn: "Bearer <token>"
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Interceptor: Tự động xử lý khi Token hết hạn (Lỗi 401)
axiosClient.interceptors.response.use(
    (response) => {
        return response;
    },
    (error) => {
        if (error.response && error.response.status === 401) {
            // Nếu Server báo lỗi 401 (Chưa đăng nhập/Hết hạn)
            // Thì xóa token cũ và đá về trang login
            localStorage.clear();
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export default axiosClient;