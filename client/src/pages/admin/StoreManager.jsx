import { useEffect, useState } from 'react';
import axiosClient from '../../api/axiosClient';
import { toast } from 'react-toastify';

const StoreManager = () => {
    const [stores, setStores] = useState([]);
    const [loading, setLoading] = useState(false);

    // State cho Form thêm mới
    const [newStore, setNewStore] = useState({
        store_code: '',
        name: '',
        address: '',
        owner_id: '' // Tạm thời nhập ID user thủ công (VD: 2)
    });

    // 1. Hàm lấy danh sách cửa hàng từ Backend
    const fetchStores = async () => {
        try {
            setLoading(true);
            const res = await axiosClient.get('/stores');
            setStores(res.data);
        } catch (error) {
            toast.error("Lỗi tải danh sách cửa hàng!");
        } finally {
            setLoading(false);
        }
    };

    // Gọi hàm fetchStores khi trang vừa load xong
    useEffect(() => {
        fetchStores();
    }, []);

    // 2. Hàm xử lý khi bấm nút "Thêm cửa hàng"
    const handleAddStore = async (e) => {
        e.preventDefault();
        try {
            await axiosClient.post('/stores', newStore);
            toast.success("Thêm cửa hàng thành công! 🎉");
            
            // Reset form và tải lại danh sách
            setNewStore({ store_code: '', name: '', address: '', owner_id: '' });
            fetchStores(); 
        } catch (error) {
            toast.error(error.response?.data?.message || "Lỗi thêm cửa hàng!");
        }
    };

    return (
        <div style={{ padding: '20px' }}>
            <h2>🏪 Quản lý Cửa hàng Nhượng quyền</h2>
            
            {/* --- PHẦN 1: FORM THÊM MỚI --- */}
            <div style={{ background: '#f9f9f9', padding: '15px', borderRadius: '8px', marginBottom: '20px' }}>
                <h4>Thêm Cửa hàng Mới</h4>
                <form onSubmit={handleAddStore} style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    <input 
                        placeholder="Mã quán (VD: DN01)" 
                        value={newStore.store_code}
                        onChange={e => setNewStore({...newStore, store_code: e.target.value})}
                        required
                    />
                    <input 
                        placeholder="Tên quán" 
                        value={newStore.name}
                        onChange={e => setNewStore({...newStore, name: e.target.value})}
                        required
                    />
                    <input 
                        placeholder="Địa chỉ" 
                        value={newStore.address}
                        onChange={e => setNewStore({...newStore, address: e.target.value})}
                    />
                    <input 
                        placeholder="ID Chủ quán (VD: 2)" 
                        type="number"
                        value={newStore.owner_id}
                        onChange={e => setNewStore({...newStore, owner_id: e.target.value})}
                    />
                    <button type="submit" style={{ background: '#28a745', color: 'white', border: 'none', padding: '5px 15px', cursor: 'pointer' }}>
                        + Thêm
                    </button>
                </form>
            </div>

            {/* --- PHẦN 2: DANH SÁCH HIỂN THỊ --- */}
            {loading ? <p>Đang tải dữ liệu...</p> : (
                <table border="1" cellPadding="10" style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ background: '#007bff', color: 'white' }}>
                            <th>ID</th>
                            <th>Mã</th>
                            <th>Tên Cửa Hàng</th>
                            <th>Địa Chỉ</th>
                            <th>Chủ Sở Hữu</th>
                            <th>Trạng Thái</th>
                        </tr>
                    </thead>
                    <tbody>
                        {stores.map((store) => (
                            <tr key={store.id}>
                                <td>{store.id}</td>
                                <td><strong>{store.store_code}</strong></td>
                                <td>{store.name}</td>
                                <td>{store.address}</td>
                                <td>{store.owner_name || 'Chưa gán'} (ID: {store.owner_id})</td>
                                <td>
                                    <span style={{ 
                                        color: store.status === 'active' ? 'green' : 'red',
                                        fontWeight: 'bold' 
                                    }}>
                                        {store.status === 'active' ? 'Đang hoạt động' : 'Đóng cửa'}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
};

export default StoreManager;