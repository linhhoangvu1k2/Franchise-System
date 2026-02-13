import { useEffect, useState } from 'react';
import axiosClient from '../../api/axiosClient';
import { toast } from 'react-toastify';

const InvoiceManager = () => {
    const [invoices, setInvoices] = useState([]);
    const [loading, setLoading] = useState(false);

    // State cho việc chọn tháng/năm để chốt sổ
    const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth()); // Mặc định tháng trước (hoặc tháng hiện tại - 1)
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

    // Tải danh sách tất cả hóa đơn
    const fetchInvoices = async () => {
        try {
            setLoading(true);
            const res = await axiosClient.get('/invoices'); // Gọi API lấy tất cả
            setInvoices(res.data);
        } catch (error) {
            toast.error("Lỗi tải danh sách hóa đơn!");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchInvoices();
    }, []);

    // Xử lý bấm nút "Xác nhận thanh toán"
    const handleConfirmPayment = async (invoiceId) => {
        if (!window.confirm("Bạn chắc chắn đã nhận được tiền của hóa đơn này chưa?")) return;

        try {
            await axiosClient.put(`/invoices/${invoiceId}/pay`);
            toast.success("Đã cập nhật trạng thái: ĐÃ THANH TOÁN ✅");
            fetchInvoices(); // Tải lại danh sách để thấy thay đổi
        } catch (error) {
            toast.error("Lỗi cập nhật!");
        }
    };

    // Xử lý nút Chốt sổ (Generate)
    const handleGenerate = async () => {
        if (!window.confirm(`Bạn có chắc chắn muốn chốt sổ cho Tháng ${selectedMonth}/${selectedYear}? \nHành động này sẽ tạo hóa đơn cho TẤT CẢ các cửa hàng.`)) {
            return;
        }

        try {
            const res = await axiosClient.post('/invoices/generate', { 
                month: selectedMonth, 
                year: selectedYear 
            });
            toast.success(res.data.message);
            fetchInvoices(); // Tải lại bảng để thấy hóa đơn mới
        } catch (error) {
            toast.error(error.response?.data?.message || "Lỗi tạo hóa đơn");
        }
    }

    return (
        <div style={{ padding: '20px' }}>
            <div style={{ background: '#fff', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', marginBottom: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                    <h2 style={{ margin: 0, color: '#333' }}>💸 Quản lý Tài chính & Thu phí</h2>
                </div>

                {/* --- KHU VỰC CHỐT SỔ (CONTROL PANEL) --- */}
                <div style={{ background: '#f8f9fa', padding: '15px', borderRadius: '6px', border: '1px solid #e9ecef', display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <span style={{ fontWeight: 'bold', color: '#495057' }}>🔧 Công cụ Chốt sổ tháng:</span>
                    
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <label>Tháng:</label>
                        <select 
                            value={selectedMonth} 
                            onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
                            style={{ padding: '5px', borderRadius: '4px', border: '1px solid #ced4da' }}
                        >
                            {Array.from({ length: 12 }, (_, i) => i + 1).map(m => (
                                <option key={m} value={m}>Tháng {m}</option>
                            ))}
                        </select>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <label>Năm:</label>
                        <input 
                            type="number" 
                            value={selectedYear}
                            onChange={(e) => setSelectedYear(e.target.value)}
                            style={{ padding: '5px', borderRadius: '4px', border: '1px solid #ced4da', width: '70px' }}
                        />
                    </div>

                    <button 
                        onClick={handleGenerate} 
                        style={{ 
                            background: '#6610f2', 
                            color: 'white', 
                            border: 'none', 
                            padding: '8px 20px', 
                            cursor: 'pointer', 
                            borderRadius: '4px',
                            fontWeight: 'bold',
                            marginLeft: 'auto' // Đẩy nút sang phải cùng
                        }}
                    >
                        ⚡ Chốt Sổ & Tạo Hóa Đơn
                    </button>
                </div>
            </div>

            {/* --- DANH SÁCH HÓA ĐƠN --- */}
            <div style={{ background: 'white', borderRadius: '8px', overflow: 'hidden', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                <table border="0" cellPadding="15" cellSpacing="0" style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ background: '#343a40', color: 'white', textAlign: 'left' }}>
                            <th>ID</th>
                            <th>Cửa Hàng</th>
                            <th>Kỳ Hóa Đơn</th>
                            <th>Tổng Doanh Thu</th>
                            <th>Phí Phải Thu</th>
                            <th>Trạng Thái</th>
                            <th>Hành Động</th>
                        </tr>
                    </thead>
                    <tbody>
                        {invoices.length === 0 ? (
                            <tr><td colSpan="7" style={{ textAlign: 'center', padding: '30px', color: '#6c757d' }}>Chưa có hóa đơn nào được tạo.</td></tr>
                        ) : (
                            invoices.map((inv) => (
                                <tr key={inv.id} style={{ borderBottom: '1px solid #dee2e6' }}>
                                    <td>#{inv.id}</td>
                                    <td>
                                        <div style={{ fontWeight: 'bold', color: '#007bff' }}>{inv.store_name}</div>
                                        <small style={{ color: '#6c757d' }}>ID Store: {inv.store_id}</small>
                                    </td>
                                    <td>
                                        <span style={{ background: '#e9ecef', padding: '4px 8px', borderRadius: '4px', fontSize: '0.9em' }}>
                                            T{inv.month}/{inv.year}
                                        </span>
                                    </td>
                                    <td>{new Intl.NumberFormat('vi-VN').format(inv.total_revenue)} đ</td>
                                    <td style={{ fontWeight: 'bold', color: '#dc3545', fontSize: '1.1em' }}>
                                        {new Intl.NumberFormat('vi-VN').format(inv.fee_amount)} đ
                                    </td>
                                    <td>
                                        <span style={{ 
                                            padding: '6px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold',
                                            background: inv.status === 'paid' ? '#d4edda' : '#fff3cd',
                                            color: inv.status === 'paid' ? '#155724' : '#856404',
                                            border: inv.status === 'paid' ? '1px solid #c3e6cb' : '1px solid #ffeeba'
                                        }}>
                                            {inv.status === 'paid' ? 'ĐÃ THANH TOÁN' : 'CHỜ THANH TOÁN'}
                                        </span>
                                    </td>
                                    <td>
                                        {inv.status === 'unpaid' && (
                                            <button 
                                                onClick={() => handleConfirmPayment(inv.id)}
                                                style={{ 
                                                    background: '#28a745', 
                                                    color: 'white', 
                                                    border: 'none', 
                                                    padding: '6px 12px', 
                                                    cursor: 'pointer', 
                                                    borderRadius: '4px',
                                                    fontSize: '13px',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '5px'
                                                }}
                                                title="Xác nhận đã nhận được tiền chuyển khoản"
                                            >
                                                ✅ Xác nhận thu
                                            </button>
                                        )}
                                        {inv.status === 'paid' && <span style={{ color: '#28a745', fontSize: '20px' }}>✓</span>}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default InvoiceManager;