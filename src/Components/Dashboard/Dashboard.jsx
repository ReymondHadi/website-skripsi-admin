import React, { useEffect, useState } from 'react';
import './Dashboard.css';
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

const Dashboard = () => {
    const [products, setProducts] = useState([]);
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                setLoading(true);

                const [productsResponse, transactionsResponse] = await Promise.all([
                    fetch(`${API_URL}/allproducts`),
                    fetch(`${API_URL}/alltransactions`)
                ]);

                const productsData = await productsResponse.json();
                const transactionsData = await transactionsResponse.json();

                setProducts(Array.isArray(productsData) ? productsData : []);
                setTransactions(transactionsData.success ? transactionsData.transactions : []);
            } catch (error) {
                console.error('Error fetching dashboard data:', error);
                setProducts([]);
                setTransactions([]);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    const totalProducts = products.length;
    const lowStockProducts = products.filter((product) => Number(product.stock || 0) <= 5).length;

    const totalTransactions = transactions.length;
    const completedTransactions = transactions.filter((transaction) => transaction.status === 'completed').length;
    const pendingTransactions = transactions.filter((transaction) => transaction.status === 'pending').length;

    const totalRevenue = transactions.reduce((sum, transaction) => {
        return transaction.status === 'completed' ? sum + Number(transaction.totalAmount || 0) : sum;
    }, 0);

    const recentTransactions = [...transactions]
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 5);

    const monthlyRevenue = (() => {
        const grouped = {};

        transactions.forEach((transaction) => {
            if (transaction.status !== 'completed') return;

            const date = new Date(transaction.date);
            const monthLabel = date.toLocaleDateString('id-ID', { month: 'short', year: 'numeric' });
            grouped[monthLabel] = (grouped[monthLabel] || 0) + Number(transaction.totalAmount || 0);
        });

        return Object.entries(grouped)
            .slice(-6)
            .map(([label, value]) => ({ label, value }));
    })();

    const maxRevenue = Math.max(...monthlyRevenue.map((entry) => entry.value), 1);

    return (
        <div className="dashboard-page">
            <div className="dashboard-header">
                <div>
                    <h1>Dashboard Admin</h1>
                    <p>Ringkasan performa produk, transaksi, dan penjualan hari ini.</p>
                </div>
            </div>

            {loading ? (
                <div className="dashboard-loading">
                    <div className="loader"></div>
                    <p>Memuat statistik dashboard...</p>
                </div>
            ) : (
                <>
                    <div className="stats-grid">
                        <div className="stat-card stat-card-primary">
                            <p>Total Produk</p>
                            <h3>{totalProducts}</h3>
                            <span>{lowStockProducts} produk stok menipis</span>
                        </div>

                        <div className="stat-card stat-card-secondary">
                            <p>Total Transaksi</p>
                            <h3>{totalTransactions}</h3>
                            <span>{completedTransactions} selesai • {pendingTransactions} menunggu</span>
                        </div>

                        <div className="stat-card stat-card-accent">
                            <p>Revenue Selesai</p>
                            <h3>Rp {totalRevenue.toLocaleString('id-ID')}</h3>
                            <span>Nilai transaksi yang sudah selesai</span>
                        </div>
                    </div>

                    <div className="dashboard-grid">
                        <div className="panel-card">
                            <div className="panel-header">
                                <div>
                                    <h3>Ringkasan Penjualan</h3>
                                    <p>Tren penjualan dari transaksi yang sudah selesai</p>
                                </div>
                            </div>

                            {monthlyRevenue.length > 0 ? (
                                <div className="sales-bars">
                                    {monthlyRevenue.map((entry) => (
                                        <div key={entry.label} className="sales-bar-item">
                                            <div className="sales-bar-track">
                                                <div
                                                    className="sales-bar-fill"
                                                    style={{ height: `${(entry.value / maxRevenue) * 100}%` }}
                                                ></div>
                                            </div>
                                            <span>{entry.label}</span>
                                            <strong>Rp {entry.value.toLocaleString('id-ID')}</strong>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="empty-state">
                                    <p>Belum ada data penjualan untuk ditampilkan.</p>
                                </div>
                            )}
                        </div>

                        <div className="panel-card">
                            <div className="panel-header">
                                <div>
                                    <h3>Transaksi Terbaru</h3>
                                    <p>Aktivitas penjualan paling baru</p>
                                </div>
                            </div>

                            {recentTransactions.length > 0 ? (
                                <div className="transactions-list">
                                    {recentTransactions.map((transaction) => (
                                        <div key={transaction._id} className="transaction-item">
                                            <div>
                                                <strong>{transaction.userPhone || 'Tanpa nomor'}</strong>
                                                <p>{new Date(transaction.date).toLocaleDateString('id-ID')}</p>
                                            </div>
                                            <div className="transaction-meta">
                                                <span className={`status-pill ${transaction.status}`}>{transaction.status}</span>
                                                <strong>Rp {Number(transaction.totalAmount || 0).toLocaleString('id-ID')}</strong>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="empty-state">
                                    <p>Belum ada transaksi yang tercatat.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default Dashboard;
