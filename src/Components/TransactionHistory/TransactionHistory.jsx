import React, { useEffect, useState } from 'react';
import './TransactionHistory.css';
import { useNavigate } from 'react-router-dom';
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

const TransactionAdmin = () => {
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [updatingStatus, setUpdatingStatus] = useState(false);
    const [currentTransactionId, setCurrentTransactionId] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchTransactions = async () => {
            try {
                setLoading(true);
                const response = await fetch(`${API_URL}/alltransactions`, {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                    }
                });
                
                const data = await response.json();
                if (data.success) {
                    setTransactions(data.transactions);
                } else {
                    console.error('Failed to fetch transactions:', data.message);
                    setTransactions([]);
                }
            } catch (error) {
                console.error('Error fetching transactions:', error);
                setTransactions([]);
            } finally {
                setLoading(false);
            }
        };
        
        fetchTransactions();
    }, []);

    const formatDate = (dateString) => {
        try {
            const options = { 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            };
            return new Date(dateString).toLocaleDateString('id-ID', options);
        } catch (error) {
            return 'Invalid Date';
        }
    };

    const updateTransactionStatus = async (transactionId, newStatus) => {
        try {
            setUpdatingStatus(true);
            setCurrentTransactionId(transactionId);
            
            const response = await fetch(`${API_URL}/update-transaction-status`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                'admin-token': localStorage.getItem('admin-token')
                },
                body: JSON.stringify({ transactionId, status: newStatus })
            });
            
            const data = await response.json();
            if (data.success) {
                // Update status in local state
                setTransactions(transactions.map(t => 
                    t._id === transactionId ? { ...t, status: newStatus } : t
                ));
            } else {
                alert(`Failed to update status: ${data.message}`);
            }
        } catch (error) {
            console.error('Error updating status:', error);
            alert('Terjadi kesalahan saat mengupdate status');
        } finally {
            setUpdatingStatus(false);
            setCurrentTransactionId(null);
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'pending': return '#FFA000';
            case 'processing': return '#2196F3';
            case 'completed': return '#4CAF50';
            case 'cancelled': return '#F44336';
            default: return '#9E9E9E';
        }
    };

    const getStatusLabel = (status) => {
        switch (status) {
            case 'pending': return 'Menunggu Konfirmasi';
            case 'processing': return 'Pesanan Dalam Proses';
            case 'completed': return 'Pesanan Selesai';
            case 'cancelled': return 'Dibatalkan';
            default: return status;
        }
    };

    // Fungsi untuk menampilkan alamat dengan penanganan null
    const renderAddress = (transaction) => {
        if (!transaction.address) {
            return <p>Alamat tidak tersedia</p>;
        }

        return (
            <div className="address-details">
                <p><strong>Jalan:</strong> {transaction.address.street || '-'}</p>
                <p><strong>Kota:</strong> {transaction.address.city || '-'}</p>
                <p><strong>Provinsi:</strong> {transaction.address.province || '-'}</p>
                <p><strong>Kode Pos:</strong> {transaction.address.postalCode || '-'}</p>
                {transaction.address.notes && (
                    <p><strong>Catatan:</strong> {transaction.address.notes}</p>
                )}
            </div>
        );
    };

    if (loading) {
        return (
            <div className="transaction-admin">
                <div className="loading">
                    <div className="loader"></div>
                    <p>Memuat data transaksi...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="transaction-admin">
            <div className="admin-header">
                <h1>Admin Panel - Manajemen Transaksi</h1>
                <button onClick={() => navigate('/')} className="back-btn">
                    Kembali ke Beranda
                </button>
            </div>

            {transactions.length === 0 ? (
                <div className="no-transactions">
                    <h3>Belum Ada Transaksi</h3>
                    <p>Tidak ada transaksi yang ditemukan dalam sistem.</p>
                </div>
            ) : (
                <div className="transactions-container">
                    <div className="admin-transactions-list">
                        {transactions.map(transaction => (
                            <div key={transaction._id} className="admin-transaction-card">
                                <div className="transaction-header">
                                    <h3>ID: {transaction._id ? transaction._id.substring(0, 8) : 'N/A'}...</h3>
                                    <span 
                                        className="status-badge"
                                        style={{ backgroundColor: getStatusColor(transaction.status) }}
                                    >
                                        {getStatusLabel(transaction.status)}
                                    </span>
                                </div>
                                
                                <div className="transaction-details">
                                    <div className="detail-row">
                                        <span>Tanggal:</span>
                                        <span>{formatDate(transaction.date)}</span>
                                    </div>
                                    <div className="detail-row">
                                        <span>Nomor Telepon:</span>
                                        <span>{transaction.userPhone || 'Tidak tersedia'}</span>
                                    </div>
                                    <div className="detail-row">
                                        <span>Bank:</span>
                                        <span>{transaction.bank || 'Tidak tersedia'}</span>
                                    </div>
                                    <div className="detail-row">
                                        <span>Total:</span>
                                        <span className="total-amount">
                                            Rp {transaction.totalAmount ? transaction.totalAmount.toLocaleString('id-ID') : '0'}
                                        </span>
                                    </div>
                                </div>

                                {/* Bagian Alamat */}
                                <div className="transaction-address">
                                    <h4>Alamat Pengiriman:</h4>
                                    {renderAddress(transaction)}
                                </div>
                                
                                <div className="transaction-items">
                                    <h4>Produk:</h4>
                                    <ul>
                                        {transaction.items && transaction.items.map((item, index) => (
                                            <li key={index}>
                                                <div className="item-info">
                                                    <div className="item-name">{item.name || 'Produk tidak tersedia'}</div>
                                                    <div className="item-quantity">
                                                        {item.quantity || 0} x Rp {item.price ? item.price.toLocaleString('id-ID') : '0'}
                                                    </div>
                                                </div>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                                
                                <div className="admin-actions">
                                    {transaction.status === 'pending' && (
                                        <button 
                                            className="confirm-btn"
                                            onClick={() => updateTransactionStatus(transaction._id, 'processing')}
                                            disabled={updatingStatus && currentTransactionId === transaction._id}
                                        >
                                            {updatingStatus && currentTransactionId === transaction._id 
                                                ? 'Memproses...' 
                                                : 'Konfirmasi Pesanan'}
                                        </button>
                                    )}
                                    
                                    {transaction.status === 'processing' && (
                                        <button 
                                            className="complete-btn"
                                            onClick={() => updateTransactionStatus(transaction._id, 'completed')}
                                            disabled={updatingStatus && currentTransactionId === transaction._id}
                                        >
                                            {updatingStatus && currentTransactionId === transaction._id 
                                                ? 'Memproses...' 
                                                : 'Tandai Selesai'}
                                        </button>
                                    )}
                                    
                                    <button 
                                        className="cancel-btn"
                                        onClick={() => updateTransactionStatus(transaction._id, 'cancelled')}
                                        disabled={updatingStatus && currentTransactionId === transaction._id || 
                                                 transaction.status === 'completed' || 
                                                 transaction.status === 'cancelled'}
                                    >
                                        Batalkan Pesanan
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default TransactionAdmin;