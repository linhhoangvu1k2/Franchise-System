import { useEffect, useState } from 'react';
import axiosClient from '../../api/axiosClient';
import { toast } from 'react-toastify';

const ContractManager = () => {
    const [contracts, setContracts] = useState([]);
    const [stores, setStores] = useState([]); // Dùng để đổ dữ liệu vào ô chọn quán
    const [loading, setLoading] = useState(false);

    // State cho Form thêm mới
    const [newContract, setNewContract] = useState({
        store_id: '',
        start_date: '',
        end_date: '',
        royalty_percent: 5.0 // Mặc định 5%
    });

    // 1. Hàm tải dữ liệu (Hợp đồng + Cửa hàng)
    const fetchData = async () => {
        try {
            setLoading(true);
            const [resContracts, resStores] = await Promise.all([
                axiosClient.get('/contracts'),
                axiosClient.get('/stores')
            ]);
            setContracts(resContracts.data);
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

    // 2. Xử lý tạo hợp đồng mới
    const handleCreateContract = async (e) => {
        e.preventDefault();
        try {
            await axiosClient.post('/contracts', newContract);
            toast.success("Tạo hợp đồng thành công! ✍️");
            
            // Reset form
            setNewContract({ ...newContract, store_id: '' });
            fetchData(); // Tải lại danh sách
        } catch (error) {
            toast.error(error.response?.data?.message || "Lỗi tạo hợp đồng!");
        }
    };

    return (
        <div style={{ padding: '20px' }}>
            <h2>📜 Quản lý Hợp đồng Nhượng quyền</h2>

            {/* --- PHẦN 1: FORM TẠO HỢP ĐỒNG --- */}
            <div style={{ background: '#eef', padding: '15px', borderRadius: '8px', marginBottom: '20px', border: '1px solid #ccd' }}>
                <h4>Thiết lập Hợp đồng Mới</h4>
                <form onSubmit={handleCreateContract} style={{ display: 'flex', gap: '15px', flexWrap: 'wrap', alignItems: 'flex-end' }}>
                    
                    {/* Chọn Cửa hàng (Dropdown) */}
                    <div>
                        <label>Chọn Cửa hàng:</label><br/>
                        <select 
                            style={{ padding: '8px', width: '200px' }}
                            value={newContract.store_id}
                            onChange={e => setNewContract({...newContract, store_id: e.target.value})}
                            required
                        >
                            <option value="">-- Chọn quán --</option>
                            {stores.map(store => (
                                <option key={store.id} value={store.id}>
                                    {store.name} ({store.store_code})
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label>Ngày bắt đầu:</label><br/>
                        <input type="date" style={{ padding: '7px' }}
                            value={newContract.start_date}
                            onChange={e => setNewContract({...newContract, start_date: e.target.value})}
                            required 
                        />
                    </div>

                    <div>
                        <label>Ngày kết thúc:</label><br/>
                        <input type="date" style={{ padding: '7px' }}
                            value={newContract.end_date}
                            onChange={e => setNewContract({...newContract, end_date: e.target.value})}
                            required 
                        />
                    </div>

                    <div>
                        <label>Phí (%) :</label><br/>
                        <input type="number" step="0.1" style={{ padding: '7px', width: '80px' }}
                            value={newContract.royalty_percent}
                            onChange={e => setNewContract({...newContract, royalty_percent: e.target.value})}
                            required 
                        />
                    </div>

                    <button type="submit" style={{ background: '#007bff', color: 'white', border: 'none', padding: '10px 20px', cursor: 'pointer', borderRadius: '4px' }}>
                        Ký Hợp Đồng
                    </button>
                </form>
            </div>

            {/* --- PHẦN 2: DANH SÁCH HỢP ĐỒNG --- */}
            <table border="1" cellPadding="10" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                    <tr style={{ background: '#343a40', color: 'white' }}>
                        <th>ID</th>
                        <th>Cửa Hàng</th>
                        <th>Hiệu Lực Từ</th>
                        <th>Đến Ngày</th>
                        <th>Phí (%)</th>
                        <th>Trạng Thái</th>
                    </tr>
                </thead>
                <tbody>
                    {contracts.map((c) => (
                        <tr key={c.id}>
                            <td>{c.id}</td>
                            <td><strong>{c.store_name}</strong></td>
                            <td>{new Date(c.start_date).toLocaleDateString('vi-VN')}</td>
                            <td>{new Date(c.end_date).toLocaleDateString('vi-VN')}</td>
                            <td style={{ color: 'red', fontWeight: 'bold' }}>{c.royalty_percent}%</td>
                            <td>
                                <span style={{ 
                                    padding: '5px 10px', borderRadius: '15px', fontSize: '12px',
                                    background: c.status === 'active' ? '#d4edda' : '#f8d7da',
                                    color: c.status === 'active' ? '#155724' : '#721c24'
                                }}>
                                    {c.status.toUpperCase()}
                                </span>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default ContractManager;