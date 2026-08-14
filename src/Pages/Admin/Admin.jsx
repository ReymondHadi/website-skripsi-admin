import React from 'react'
import './Admin.css'
import Sidebar from '../../Components/Sidebar/Sidebar'
import {Routes, Route, Navigate} from 'react-router-dom'
import AddProduct from '../../Components/AddProduct/AddProduct'
import ListProduct from '../../Components/ListProduct/ListProduct'
import TransactionHistory from '../../Components/TransactionHistory/TransactionHistory'
import LaporanPenjualan from '../../Components/LaporanPenjualan/LaporanPenjualan'
import Dashboard from '../../Components/Dashboard/Dashboard'

const Admin = () => {
  return (
    <div className='admin'>
        <Sidebar/>
        <Routes>
          <Route path='/' element={<Dashboard/>}/>
          <Route path='/dashboard' element={<Dashboard/>}/>
          <Route path='/addproduct' element={<AddProduct/>}/>
          <Route path='/listproduct' element={<ListProduct/>}/>
          <Route path='/transactions' element={<TransactionHistory/>}/>
          <Route path='/laporanpenjualan' element={<LaporanPenjualan/>}/>
          <Route path='*' element={<Navigate to='/dashboard' replace />} />
        </Routes>
    </div>
  )
}

export default Admin