import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './LaporanPenjualan.css';
import { Bar, Pie } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement
} from 'chart.js';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';

// Register ChartJS components
ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement
);

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

const SalesReport = () => {
    const [reportData, setReportData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({
        period: 'monthly',
        year: new Date().getFullYear(),
        month: new Date().getMonth() + 1,
        startDate: '',
        endDate: ''
    });
    const navigate = useNavigate();

    const months = [
        { value: 1, label: 'Januari' },
        { value: 2, label: 'Februari' },
        { value: 3, label: 'Maret' },
        { value: 4, label: 'April' },
        { value: 5, label: 'Mei' },
        { value: 6, label: 'Juni' },
        { value: 7, label: 'Juli' },
        { value: 8, label: 'Agustus' },
        { value: 9, label: 'September' },
        { value: 10, label: 'Oktober' },
        { value: 11, label: 'November' },
        { value: 12, label: 'Desember' }
    ];

    const currentYear = new Date().getFullYear();
    const years = Array.from({ length: 5 }, (_, i) => currentYear - i);

    useEffect(() => {
        fetchReport();
    }, []);

    const fetchReport = async () => {
        try {
            setLoading(true);
            const params = new URLSearchParams();
            
            if (filters.period === 'monthly') {
                params.append('year', filters.year);
                params.append('month', filters.month);
            } else if (filters.period === 'custom' && filters.startDate && filters.endDate) {
                params.append('startDate', filters.startDate);
                params.append('endDate', filters.endDate);
            }

            const response = await fetch(`${API_URL}/laporanpenjualan?${params}`);
            const data = await response.json();

            if (data.success) {
                setReportData(data.report);
            } else {
                console.error('Failed to fetch report:', data.message);
            }
        } catch (error) {
            console.error('Error fetching report:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleFilterChange = (key, value) => {
        setFilters(prev => ({ ...prev, [key]: value }));
    };

    const handleApplyFilters = () => {
        fetchReport();
    };

    const exportToExcel = () => {
        if (!reportData) return;

        const workbook = XLSX.utils.book_new();

        const summaryData = [
            ['LAPORAN PENJUALAN'],
            ['Periode', getPeriodText()],
            [''],
            ['Ringkasan'],
            ['Total Pendapatan', `Rp ${reportData.summary.totalRevenue.toLocaleString('id-ID')}`],
            ['Total Transaksi', reportData.summary.totalTransactions],
            ['Rata-rata per Transaksi', `Rp ${reportData.summary.averageOrderValue.toLocaleString('id-ID')}`],
            ['Total Produk Terjual', reportData.summary.totalItemsSold],
            [''],
            ['Produk Terlaris'],
            ['No', 'Nama Produk', 'Terjual', 'Pendapatan']
        ];

        reportData.topProducts.forEach((product, index) => {
            summaryData.push([
                index + 1,
                product.name,
                product.quantity,
                `Rp ${product.revenue.toLocaleString('id-ID')}`
            ]);
        });

        const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);
        XLSX.utils.book_append_sheet(workbook, summarySheet, 'Ringkasan');

        const transactionData = [
            ['Detail Transaksi'],
            ['No', 'ID Transaksi', 'Tanggal', 'Total', 'Metode Bayar', 'Status']
        ];

        reportData.transactions.forEach((transaction, index) => {
            transactionData.push([
                index + 1,
                transaction._id,
                new Date(transaction.date).toLocaleDateString('id-ID'),
                `Rp ${transaction.totalAmount.toLocaleString('id-ID')}`,
                transaction.bank,
                transaction.status
            ]);
        });

        const transactionSheet = XLSX.utils.aoa_to_sheet(transactionData);
        XLSX.utils.book_append_sheet(workbook, transactionSheet, 'Detail Transaksi');

        XLSX.writeFile(workbook, `Laporan-Penjualan-${getPeriodText()}.xlsx`);
    };

    const exportToPdf = () => {
        if (!reportData) return;

        const doc = new jsPDF();
        const pageWidth = doc.internal.pageSize.getWidth();
        const margin = 16;
        const lineHeight = 10;
        let y = 20;

        doc.setFontSize(16);
        doc.setFont('helvetica', 'bold');
        doc.text('LAPORAN PENJUALAN', margin, y);
        y += 12;

        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.text(`Periode: ${getPeriodText()}`, margin, y);
        y += 8;
        doc.text(`Tanggal Export: ${new Date().toLocaleDateString('id-ID')}`, margin, y);
        y += 16;

        doc.setFont('helvetica', 'bold');
        doc.text('Ringkasan', margin, y);
        y += 8;
        doc.setFont('helvetica', 'normal');
        doc.text(`Total Pendapatan: Rp ${reportData.summary.totalRevenue.toLocaleString('id-ID')}`, margin, y);
        y += lineHeight;
        doc.text(`Total Transaksi: ${reportData.summary.totalTransactions}`, margin, y);
        y += lineHeight;
        doc.text(`Rata-rata per Transaksi: Rp ${reportData.summary.averageOrderValue.toLocaleString('id-ID')}`, margin, y);
        y += lineHeight;
        doc.text(`Total Produk Terjual: ${reportData.summary.totalItemsSold}`, margin, y);
        y += 16;

        doc.setFont('helvetica', 'bold');
        doc.text('Produk Terlaris', margin, y);
        y += 8;
        doc.setFont('helvetica', 'normal');

        reportData.topProducts.forEach((product, index) => {
            const line = `${index + 1}. ${product.name} | Terjual: ${product.quantity} | Pendapatan: Rp ${product.revenue.toLocaleString('id-ID')}`;
            const splitText = doc.splitTextToSize(line, pageWidth - margin * 2);
            doc.text(splitText, margin, y);
            y += splitText.length * 6 + 2;

            if (y > 260) {
                doc.addPage();
                y = 20;
            }
        });

        doc.save(`Laporan-Penjualan-${getPeriodText()}.pdf`);
    };

    const getPeriodText = () => {
        if (filters.period === 'monthly') {
            const month = months.find(m => m.value === parseInt(filters.month));
            return `${month?.label} ${filters.year}`;
        } else if (filters.period === 'custom' && filters.startDate && filters.endDate) {
            return `${filters.startDate} sampai ${filters.endDate}`;
        }
        return 'Bulan Ini';
    };

    // Chart data
    const monthlyChartData = {
        labels: reportData?.monthlyTrend.map(item => item.month) || [],
        datasets: [
            {
                label: 'Pendapatan (Rp)',
                data: reportData?.monthlyTrend.map(item => item.revenue) || [],
                backgroundColor: 'rgba(54, 162, 235, 0.6)',
                borderColor: 'rgba(54, 162, 235, 1)',
                borderWidth: 1,
            }
        ]
    };

    const paymentChartData = {
        labels: reportData ? Object.keys(reportData.paymentMethods) : [],
        datasets: [
            {
                data: reportData ? Object.values(reportData.paymentMethods) : [],
                backgroundColor: [
                    '#FF6384',
                    '#36A2EB',
                    '#FFCE56',
                    '#4BC0C0',
                    '#9966FF',
                    '#FF9F40'
                ],
            }
        ]
    };

    const chartOptions = {
        responsive: true,
        plugins: {
            legend: {
                position: 'top',
            },
        },
        scales: {
            y: {
                beginAtZero: true,
                ticks: {
                    callback: function(value) {
                        return 'Rp ' + value.toLocaleString('id-ID');
                    }
                }
            }
        }
    };

    if (loading) {
        return (
            <div className="sales-report">
                <div className="loading">
                    <div className="loader"></div>
                    <p>Memuat laporan penjualan...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="sales-report">
            <div className="report-header">
                <div className="header-title">
                    <h1>Laporan Penjualan</h1>
                    <p>Analisis performa penjualan bisnis Anda</p>
                </div>
                <button onClick={() => navigate('/admin/transactions')} className="back-btn">
                    Kembali ke Transaksi
                </button>
            </div>

            {/* Filters */}
            <div className="filters-section">
                <div className="filter-group">
                    <label>Periode:</label>
                    <select 
                        value={filters.period} 
                        onChange={(e) => handleFilterChange('period', e.target.value)}
                    >
                        <option value="monthly">Bulanan</option>
                        <option value="custom">Rentang Tanggal</option>
                    </select>
                </div>

                {filters.period === 'monthly' ? (
                    <>
                        <div className="filter-group">
                            <label>Tahun:</label>
                            <select 
                                value={filters.year} 
                                onChange={(e) => handleFilterChange('year', e.target.value)}
                            >
                                {years.map(year => (
                                    <option key={year} value={year}>{year}</option>
                                ))}
                            </select>
                        </div>
                        <div className="filter-group">
                            <label>Bulan:</label>
                            <select 
                                value={filters.month} 
                                onChange={(e) => handleFilterChange('month', e.target.value)}
                            >
                                {months.map(month => (
                                    <option key={month.value} value={month.value}>{month.label}</option>
                                ))}
                            </select>
                        </div>
                    </>
                ) : (
                    <>
                        <div className="filter-group">
                            <label>Dari:</label>
                            <input 
                                type="date" 
                                value={filters.startDate}
                                onChange={(e) => handleFilterChange('startDate', e.target.value)}
                            />
                        </div>
                        <div className="filter-group">
                            <label>Sampai:</label>
                            <input 
                                type="date" 
                                value={filters.endDate}
                                onChange={(e) => handleFilterChange('endDate', e.target.value)}
                            />
                        </div>
                    </>
                )}

                <button onClick={handleApplyFilters} className="apply-btn">
                    Terapkan Filter
                </button>

                <div className="export-actions">
                    <button onClick={exportToExcel} className="export-btn">
                        📊 Export Excel
                    </button>
                    <button onClick={exportToPdf} className="export-btn pdf-btn">
                        📄 Export PDF
                    </button>
                </div>
            </div>

            {reportData && (
                <>
                    {/* Summary Cards */}
                    <div className="summary-cards">
                        <div className="summary-card revenue">
                            <h3>Total Pendapatan</h3>
                            <div className="amount">
                                Rp {reportData.summary.totalRevenue.toLocaleString('id-ID')}
                            </div>
                            <small>Periode: {getPeriodText()}</small>
                        </div>
                        
                        <div className="summary-card transactions">
                            <h3>Total Transaksi</h3>
                            <div className="amount">{reportData.summary.totalTransactions}</div>
                            <small>Transaksi berhasil</small>
                        </div>
                        
                        <div className="summary-card average">
                            <h3>Rata-rata Transaksi</h3>
                            <div className="amount">
                                Rp {reportData.summary.averageOrderValue.toLocaleString('id-ID')}
                            </div>
                            <small>Per transaksi</small>
                        </div>
                        
                        <div className="summary-card items">
                            <h3>Produk Terjual</h3>
                            <div className="amount">{reportData.summary.totalItemsSold}</div>
                            <small>Total item terjual</small>
                        </div>
                    </div>

                    {/* Charts Section */}
                    <div className="charts-section">
                        <div className="chart-container">
                            <h3>Trend Pendapatan 6 Bulan Terakhir</h3>
                            <Bar data={monthlyChartData} options={chartOptions} />
                        </div>
                        
                        <div className="chart-container">
                            <h3>Metode Pembayaran</h3>
                            <Pie data={paymentChartData} />
                        </div>
                    </div>

                    {/* Top Products */}
                    <div className="top-products">
                        <h3>10 Produk Terlaris</h3>
                        <div className="products-table">
                            <table>
                                <thead>
                                    <tr>
                                        <th>No</th>
                                        <th>Nama Produk</th>
                                        <th>Terjual</th>
                                        <th>Pendapatan</th>
                                        <th>Persentase</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {reportData.topProducts.map((product, index) => {
                                        const percentage = (product.revenue / reportData.summary.totalRevenue) * 100;
                                        return (
                                            <tr key={index}>
                                                <td>{index + 1}</td>
                                                <td>{product.name}</td>
                                                <td>{product.quantity} pcs</td>
                                                <td>Rp {product.revenue.toLocaleString('id-ID')}</td>
                                                <td>
                                                    <div className="percentage-bar">
                                                        <div 
                                                            className="bar-fill"
                                                            style={{ width: `${percentage}%` }}
                                                        ></div>
                                                        <span>{percentage.toFixed(1)}%</span>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default SalesReport;