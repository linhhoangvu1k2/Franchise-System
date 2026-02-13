import { useEffect, useState } from 'react';
import axiosClient from '../../api/axiosClient';
import { toast } from 'react-toastify';

const RevenueManager = () => {
    const [pendingList, setPendingList] = useState([]);

    // Tải danh sách đang chờ
    const fetchPending = async () => {
        try {
            const res = await axiosClient.get('/revenues/pending');
            setPendingList(res.data);
        } catch (error) {
            console.error(error);
        }
    };

    useEffect(() => {
        fetchPending();
    }, []);

    // Xử lý khi bấm nút DUYỆT
    const handleApprove = async (id) => {
        try {
            await axiosClient.put(`/revenues/${id}/approve`);
            toast.success("Đã duyệt doanh thu! ✅");
            fetchPending(); // Tải lại danh sách (dòng đó sẽ biến mất)
        } catch (error) {
            toast.error("Lỗi khi duyệt!");
        }
    };

    return (
        <div style={{ padding: '20px' }}>
            <h2>🕵️‍♂️ Duyệt Báo Cáo Doanh Thu</h2>
            <p>Danh sách các cửa hàng vừa gửi báo cáo, cần kiểm tra:</p>

            {pendingList.length === 0 ? (
                <p style={{ color: 'green', fontWeight: 'bold' }}>🎉 Tuyệt vời! Không có báo cáo nào tồn đọng.</p>
            ) : (
                <table border="1" cellPadding="10" style={{ width: '100%', borderCollapse: 'collapse', background: 'white' }}>
                    <thead>
                        <tr style={{ background: '#ffc107' }}>
                            <th>Cửa Hàng</th>
                            <th>Ngày Báo Cáo</th>
                            <th>Số Tiền</th>
                            <th>Hành Động</th>
                        </tr>
                    </thead>
                    <tbody>
                        {pendingList.map((item) => (
                            <tr key={item.id}>
                                <td><strong>{item.store_name}</strong></td>
                                <td>{new Date(item.report_date).toLocaleDateString('vi-VN')}</td>
                                <td style={{ fontWeight: 'bold', color: '#007bff' }}>
                                    {new Intl.NumberFormat('vi-VN').format(item.amount)} đ
                                </td>
                                <td>
                                    <button 
                                        onClick={() => handleApprove(item.id)}
                                        style={{ 
                                            background: '#28a745', color: 'white', border: 'none', 
                                            padding: '8px 15px', cursor: 'pointer', borderRadius: '4px', fontWeight: 'bold' 
                                        }}
                                    >
                                        ✅ Duyệt Ngay
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
};

export default RevenueManager;