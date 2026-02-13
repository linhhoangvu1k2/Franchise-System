import { useEffect, useState } from 'react';
import axiosClient from '../../api/axiosClient';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';

const FranchiseeDashboard = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [revenues, setRevenues] = useState([]);
    const [invoices, setInvoices] = useState([]); 

    // Form báo cáo
    const [reportDate, setReportDate] = useState('');
    const [amount, setAmount] = useState('');
    const [selectedFile, setSelectedFile] = useState(null); // <--- MỚI: State lưu file ảnh

    // 1. Khi trang vừa load: Lấy thông tin User từ LocalStorage
    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (!storedUser) {
            navigate('/login'); 
            return;
        }
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);

        if (parsedUser.store_id) {
            fetchHistory(parsedUser.store_id);
            fetchInvoices(parsedUser.store_id);
        }
    }, []);

    // Hàm tải lịch sử
    const fetchHistory = async (storeId) => {
        try {
            const res = await axiosClient.get(`/revenues/store/${storeId}`);
            setRevenues(res.data);
        } catch (error) {
            console.error("Lỗi tải lịch sử:", error);
        }
    };

    // Hàm tải hóa đơn công nợ
    const fetchInvoices = async (storeId) => {
        try {
            const res = await axiosClient.get(`/invoices/store/${storeId}`);
            setInvoices(res.data);
        } catch (error) {
            console.error("Lỗi tải hóa đơn:", error);
        }
    };

    // Hàm xử lý khi chọn file
    const handleFileChange = (e) => {
        setSelectedFile(e.target.files[0]);
    };

    // 2. Xử lý Gửi báo cáo
    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!user || !user.store_id) {
            toast.error("Tài khoản này chưa được gán vào cửa hàng nào!");
            return;
        }

        try {
            let imageUrl = '';

            // BƯỚC 1: Nếu có chọn file -> Upload trước
            if (selectedFile) {
                const formData = new FormData();
                formData.append('image', selectedFile);

                // Gọi API Upload
                const uploadRes = await axiosClient.post('/upload', formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                imageUrl = uploadRes.data.url; // Lấy đường dẫn ảnh server trả về
            }

            // BƯỚC 2: Gửi báo cáo kèm đường dẫn ảnh
            await axiosClient.post('/revenues', {
                store_id: user.store_id,
                report_date: reportDate,
                amount: parseFloat(amount),
                image_url: imageUrl // <--- Gửi kèm link ảnh
            });

            toast.success("Báo cáo thành công! 💰");
            
            // Reset form
            setAmount('');
            setSelectedFile(null);
            document.getElementById('fileInput').value = ""; // Xóa tên file trên input
            fetchHistory(user.store_id);

        } catch (error) {
            toast.error(error.response?.data?.message || "Lỗi gửi báo cáo!");
        }
    };

    const handleLogout = () => {
        localStorage.clear();
        navigate('/login');
    };

    if (!user) return <p>Đang tải...</p>;

    return (
        <div style={{ maxWidth: '900px', margin: '0 auto', padding: '20px' }}>
            {/* HEADER */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                <h2>👋 Xin chào, {user.full_name}</h2>
                <button onClick={handleLogout} style={{ background: '#dc3545', color: 'white', border: 'none', padding: '8px 15px', cursor: 'pointer', borderRadius: '4px' }}>
                    Đăng xuất
                </button>
            </div>

            {/* PHẦN 1: FORM BÁO CÁO */}
            <div style={{ background: '#e3f2fd', padding: '20px', borderRadius: '10px', marginBottom: '30px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
                <h3 style={{ marginTop: 0, color: '#0d47a1' }}>📅 Báo cáo Doanh thu Hôm nay</h3>
                <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: '15px', alignItems: 'end' }}>
                    <div>
                        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Ngày báo cáo:</label>
                        <input 
                            type="date" 
                            value={reportDate}
                            onChange={(e) => setReportDate(e.target.value)}
                            required
                            style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ccc', width: '100%' }}
                        />
                    </div>

                    <div>
                        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Doanh thu (VNĐ):</label>
                        <input 
                            type="number" 
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            placeholder="Nhập số tiền..."
                            required
                            style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ccc', width: '100%' }}
                        />
                    </div>

                    <div>
                        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Ảnh Bằng chứng:</label>
                        <input 
                            id="fileInput"
                            type="file" 
                            onChange={handleFileChange}
                            accept="image/*"
                            style={{ padding: '5px', background: 'white', borderRadius: '4px', width: '100%' }}
                        />
                    </div>

                    <button type="submit" style={{ background: '#0d47a1', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', height: '38px' }}>
                        Gửi Báo Cáo
                    </button>
                </form>
            </div>

            {/* PHẦN 2: HÓA ĐƠN CÔNG NỢ */}
            <div style={{ marginBottom: '30px' }}>
                <h3>🧾 Hóa Đơn Cần Thanh Toán</h3>
                <table border="1" cellPadding="10" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', background: '#fff3cd', border: '1px solid #ffeeba' }}>
                    <thead>
                        <tr style={{ background: '#ffecb5', color: '#856404' }}>
                            <th>Kỳ Hóa Đơn</th>
                            <th>Tổng Doanh Thu</th>
                            <th>Phí Phải Nộp</th>
                            <th>Trạng Thái</th>
                        </tr>
                    </thead>
                    <tbody>
                        {invoices.length === 0 ? (
                            <tr><td colSpan="4" style={{ textAlign: 'center', color: '#666' }}>Bạn không có hóa đơn nợ nào.</td></tr>
                        ) : (
                            invoices.map((inv) => (
                                <tr key={inv.id}>
                                    <td>Tháng {inv.month}/{inv.year}</td>
                                    <td>{new Intl.NumberFormat('vi-VN').format(inv.total_revenue)} đ</td>
                                    <td style={{ color: '#dc3545', fontWeight: 'bold', fontSize: '1.1em' }}>
                                        {new Intl.NumberFormat('vi-VN').format(inv.fee_amount)} đ
                                    </td>
                                    <td>
                                        <span style={{ 
                                            background: inv.status === 'paid' ? 'green' : '#dc3545', 
                                            color: 'white', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold'
                                        }}>
                                            {inv.status === 'paid' ? 'ĐÃ THANH TOÁN' : 'CHƯA THANH TOÁN'}
                                        </span>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* PHẦN 3: LỊCH SỬ BÁO CÁO */}
            <h3>📜 Lịch sử Báo cáo Gần đây</h3>
            <table border="1" cellPadding="10" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', background: 'white' }}>
                <thead>
                    <tr style={{ background: '#f8f9fa' }}>
                        <th>Ngày</th>
                        <th>Số Tiền (VNĐ)</th>
                        <th>Bằng chứng</th>
                        <th>Trạng Thái</th>
                        <th>Thời gian gửi</th>
                    </tr>
                </thead>
                <tbody>
                    {revenues.length === 0 ? (
                        <tr><td colSpan="5" style={{ textAlign: 'center' }}>Chưa có dữ liệu</td></tr>
                    ) : (
                        revenues.map((item) => (
                            <tr key={item.id}>
                                <td>{new Date(item.report_date).toLocaleDateString('vi-VN')}</td>
                                <td style={{ fontWeight: 'bold', color: '#28a745' }}>
                                    {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(item.amount)}
                                </td>
                                <td>
                                    {item.image_url ? (
                                        <a href={`http://localhost:5000${item.image_url}`} target="_blank" rel="noreferrer" style={{color: '#007bff'}}>
                                            Xem ảnh
                                        </a>
                                    ) : <span style={{color: '#999'}}>Không có</span>}
                                </td>
                                <td>
                                    <span style={{ 
                                        padding: '4px 8px', borderRadius: '12px', fontSize: '12px',
                                        background: item.status === 'approved' ? '#d4edda' : '#fff3cd',
                                        color: item.status === 'approved' ? '#155724' : '#856404'
                                    }}>
                                        {item.status === 'pending' ? 'Đang chờ duyệt' : 'Đã duyệt'}
                                    </span>
                                </td>
                                <td style={{ fontSize: '0.9em', color: '#666' }}>
                                    {new Date(item.created_at).toLocaleString('vi-VN')}
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
    );
};

export default FranchiseeDashboard;