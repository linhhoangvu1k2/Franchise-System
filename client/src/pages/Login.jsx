import { useState } from 'react';
import axiosClient from '../api/axiosClient';
import { useNavigate, Link } from 'react-router-dom'; // Thêm Link
import { toast } from 'react-toastify';

const Login = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            const res = await axiosClient.post('/auth/login', { username, password });
            
            // Lưu token & user info
            localStorage.setItem('token', res.data.token);
            localStorage.setItem('user', JSON.stringify(res.data.user));

            toast.success("Đăng nhập thành công! 🚀");

            // Chuyển hướng dựa trên Role
            if (res.data.user.role === 'admin') {
                navigate('/admin/dashboard');
            } else {
                navigate('/portal/dashboard');
            }

        } catch (error) {
            toast.error(error.response?.data?.message || "Đăng nhập thất bại!");
        }
    };

    return (
        <div style={styles.container}>
            <form onSubmit={handleLogin} style={styles.formCard}>
                <h2 style={styles.title}>🔐 Đăng Nhập</h2>
                <p style={styles.subtitle}>Hệ thống Quản lý Nhượng quyền</p>
                
                <div style={styles.inputGroup}>
                    <label style={styles.label}>Tên đăng nhập</label>
                    <input 
                        type="text" 
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        style={styles.input}
                        placeholder="Nhập username..."
                        required
                    />
                </div>

                <div style={styles.inputGroup}>
                    <label style={styles.label}>Mật khẩu</label>
                    <input 
                        type="password" 
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        style={styles.input}
                        placeholder="Nhập mật khẩu..."
                        required
                    />
                </div>

                <button type="submit" style={styles.button}>
                    Đăng Nhập
                </button>

            </form>
        </div>
    );
};

// CSS styles (viết dạng Object để code gọn hơn)
const styles = {
    container: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh', // Full màn hình
        backgroundColor: '#f0f2f5', // Màu nền xám nhẹ
    },
    formCard: {
        background: 'white',
        padding: '40px',
        borderRadius: '10px',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)', // Đổ bóng đẹp
        width: '100%',
        maxWidth: '400px',
    },
    title: {
        textAlign: 'center',
        color: '#333',
        marginBottom: '10px',
    },
    subtitle: {
        textAlign: 'center',
        color: '#666',
        marginBottom: '30px',
        fontSize: '14px'
    },
    inputGroup: {
        marginBottom: '20px',
    },
    label: {
        display: 'block',
        marginBottom: '8px',
        fontWeight: '500',
        color: '#333',
    },
    input: {
        width: '100%',
        padding: '12px',
        borderRadius: '6px',
        border: '1px solid #ddd',
        fontSize: '16px',
        boxSizing: 'border-box', // Để padding không làm vỡ layout
        outline: 'none',
        transition: 'border-color 0.3s',
    },
    button: {
        width: '100%',
        padding: '12px',
        background: '#007bff',
        color: 'white',
        border: 'none',
        borderRadius: '6px',
        fontSize: '16px',
        fontWeight: 'bold',
        cursor: 'pointer',
        marginTop: '10px',
        transition: 'background 0.3s',
    },
    footer: {
        marginTop: '20px',
        textAlign: 'center',
        fontSize: '14px',
    },
    link: {
        color: '#007bff',
        textDecoration: 'none',
        fontWeight: 'bold',
        marginLeft: '5px'
    }
};

export default Login;