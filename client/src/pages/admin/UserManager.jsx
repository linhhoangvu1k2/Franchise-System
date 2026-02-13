import { useEffect, useState } from 'react';
import axiosClient from '../../api/axiosClient';
import { toast } from 'react-toastify';

const UserManager = () => {
    const [users, setUsers] = useState([]);
    const [stores, setStores] = useState([]);
    const [loading, setLoading] = useState(false);

    // Mode: 'list' (xem), 'create' (tạo mới), 'edit' (sửa)
    const [viewMode, setViewMode] = useState('list');

    // Dữ liệu cho Form (Dùng chung cho cả Tạo và Sửa)
    const [formData, setFormData] = useState({
        id: null,
        username: '',
        password: '',
        full_name: '',
        role: 'franchisee',
        store_id: ''
    });

    // 1. Tải dữ liệu
    const fetchData = async () => {
        try {
            setLoading(true);
            const [resUsers, resStores] = await Promise.all([
                axiosClient.get('/users'),
                axiosClient.get('/stores')
            ]);
            setUsers(resUsers.data);
            setStores(resStores.data);
        } catch (error) {
            toast.error("Lỗi tải dữ liệu!");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    // 2. Xử lý khi bấm nút "Thêm mới"
    const handleCreateClick = () => {
        setFormData({
            id: null,
            username: '',
            password: '', // Tạo mới bắt buộc có pass
            full_name: '',
            role: 'franchisee',
            store_id: ''
        });
        setViewMode('create');
    };

    // 3. Xử lý khi bấm nút "Sửa"
    const handleEditClick = (user) => {
        setFormData({
            id: user.id,
            username: user.username, // Username thường không cho sửa, nhưng hiện để biết đang sửa ai
            password: '', // Để trống nếu không đổi
            full_name: user.full_name,
            role: user.role,
            store_id: user.store_id || ''
        });
        setViewMode('edit');
    };

    // 4. Xử lý LƯU (Chung cho cả Tạo và Sửa)
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            if (viewMode === 'create') {
                // --- LOGIC TẠO MỚI (Gọi API Register cũ) ---
                if (!formData.username || !formData.password || !formData.full_name) {
                    toast.warning("Vui lòng nhập đủ thông tin!");
                    return;
                }
                // Gọi API Register (tận dụng API cũ)
                await axiosClient.post('/auth/register', formData);
                toast.success("Tạo tài khoản thành công! 🎉");

            } else if (viewMode === 'edit') {
                // --- LOGIC CẬP NHẬT (Gọi API User Update) ---
                await axiosClient.put(`/users/${formData.id}`, formData);
                toast.success("Cập nhật thành công! ✅");
            }

            // Reset và quay về danh sách
            setViewMode('list');
            fetchData();

        } catch (error) {
            toast.error(error.response?.data?.message || "Có lỗi xảy ra!");
        }
    };

    // Xử lý Xóa
    const handleDelete = async (id) => {
        if (!window.confirm("Xóa user này? Hành động không thể hoàn tác!")) return;
        try {
            await axiosClient.delete(`/users/${id}`);
            toast.success("Đã xóa user! 🗑️");
            fetchData();
        } catch (error) {
            toast.error("Lỗi xóa user!");
        }
    };

    return (
        <div style={{ padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h2>👥 Quản lý Tài khoản (User)</h2>
                {viewMode === 'list' && (
                    <button 
                        onClick={handleCreateClick} 
                        style={{ background: '#28a745', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}
                    >
                        + Tạo Tài Khoản Mới
                    </button>
                )}
            </div>

            {/* --- FORM NHẬP LIỆU (Hiện khi mode là create hoặc edit) --- */}
            {viewMode !== 'list' && (
                <div style={{ background: '#f8f9fa', padding: '20px', borderRadius: '8px', marginBottom: '20px', border: '1px solid #ddd', boxShadow: '0 2px 5px rgba(0,0,0,0.1)' }}>
                    <h3 style={{ marginTop: 0 }}>
                        {viewMode === 'create' ? '✨ Tạo Tài Khoản Mới' : `✏️ Chỉnh sửa: ${formData.username}`}
                    </h3>
                    
                    <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                        
                        {/* Chỉ hiện Username khi tạo mới (Sửa thì disable hoặc ẩn input) */}
                        {viewMode === 'create' && (
                            <div>
                                <label>Username (Tên đăng nhập):</label>
                                <input 
                                    style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                                    value={formData.username}
                                    onChange={e => setFormData({...formData, username: e.target.value})}
                                    placeholder="VD: staff_hanoi"
                                    required 
                                />
                            </div>
                        )}

                        <div>
                            <label>Họ và tên:</label>
                            <input 
                                style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                                value={formData.full_name}
                                onChange={e => setFormData({...formData, full_name: e.target.value})}
                                required 
                            />
                        </div>

                        <div>
                            <label>
                                {viewMode === 'create' ? 'Mật khẩu:' : 'Mật khẩu mới (Để trống nếu không đổi):'}
                            </label>
                            <input 
                                type="text" // Để text cho Admin dễ nhìn khi tạo hộ
                                style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                                value={formData.password}
                                onChange={e => setFormData({...formData, password: e.target.value})}
                                placeholder={viewMode === 'create' ? "Nhập mật khẩu..." : "******"}
                                required={viewMode === 'create'} // Bắt buộc khi tạo mới
                            />
                        </div>

                        <div>
                            <label>Vai trò (Role):</label>
                            <select 
                                style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                                value={formData.role}
                                onChange={e => setFormData({...formData, role: e.target.value})}
                            >
                                <option value="franchisee">Chủ quán (Franchisee)</option>
                                <option value="admin">Quản trị viên (Admin)</option>
                                <option value="accountant">Kế toán (Accountant)</option>
                            </select>
                        </div>

                        <div>
                            <label>Gán Cửa hàng (Nếu là Chủ quán):</label>
                            <select 
                                style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                                value={formData.store_id}
                                onChange={e => setFormData({...formData, store_id: e.target.value})}
                            >
                                <option value="">-- Không gán --</option>
                                {stores.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                            </select>
                        </div>

                        <div style={{ gridColumn: 'span 2', marginTop: '10px' }}>
                            <button type="submit" style={{ background: '#007bff', color: 'white', border: 'none', padding: '10px 25px', borderRadius: '4px', cursor: 'pointer', marginRight: '10px' }}>
                                💾 Lưu lại
                            </button>
                            <button type="button" onClick={() => setViewMode('list')} style={{ background: '#6c757d', color: 'white', border: 'none', padding: '10px 25px', borderRadius: '4px', cursor: 'pointer' }}>
                                ❌ Hủy bỏ
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* --- DANH SÁCH USER --- */}
            <table border="1" cellPadding="10" style={{ width: '100%', borderCollapse: 'collapse', background: 'white' }}>
                <thead>
                    <tr style={{ background: '#343a40', color: 'white' }}>
                        <th>ID</th>
                        <th>Username</th>
                        <th>Họ tên</th>
                        <th>Vai trò</th>
                        <th>Cửa hàng</th>
                        <th>Hành động</th>
                    </tr>
                </thead>
                <tbody>
                    {users.map((u) => (
                        <tr key={u.id}>
                            <td>{u.id}</td>
                            <td><strong>{u.username}</strong></td>
                            <td>{u.full_name}</td>
                            <td>
                                <span style={{ 
                                    padding: '5px 10px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold', color: 'white',
                                    background: u.role === 'admin' ? '#dc3545' : '#007bff'
                                }}>
                                    {u.role.toUpperCase()}
                                </span>
                            </td>
                            <td>{u.store_name || '-'}</td>
                            <td>
                                <button onClick={() => handleEditClick(u)} style={{ background: '#ffc107', border: 'none', padding: '5px 10px', cursor: 'pointer', marginRight: '5px', borderRadius: '4px' }}>✏️ Sửa</button>
                                <button onClick={() => handleDelete(u.id)} style={{ background: '#dc3545', color: 'white', border: 'none', padding: '5px 10px', cursor: 'pointer', borderRadius: '4px' }}>🗑️ Xóa</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default UserManager;