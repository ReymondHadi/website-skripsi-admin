// import React, { useEffect, useState } from 'react'
// import './ListProduct.css'
// import cross_icon from '../../assets/cross_icon.png'

// const ListProduct = () => {

//     const [allproducts, setAllProducts] = useState([]);

//     const fetchInfo = async () => {
//       await fetch('http://localhost:4000/allproducts').then((res)=>res.json()).then((data)=>{setAllProducts(data)});
//     }

//     useEffect(()=>{
//       fetchInfo();
//     }, [])

//     const remove_product = async (id) => {
//       await fetch('http://localhost:4000/removeproduct', {
//         method: 'POST',
//         headers: {
//           Accept: 'application/json',
//           'Content-Type': 'application/json',
//         },
//         body: JSON.stringify({id:id})
//       })
//       await fetchInfo();
//     }

//   return (
//     <div className='list-product'>
//       <h1>All Products List</h1>
//       <div className="listproduct-format-main">
//         <p>Products</p>
//         <p>Title</p>
//         {/* <p>Old Price</p> */}
//         <p>Price</p>
//         <p>Category</p>
//         <p>Stock</p>
//         <p>Remove</p>
//       </div>
//       <div className="listproduct-allproducts">
//         <hr />
//         {allproducts.map((product,index)=>{
//           return <><div key={index} className="listproduct-format-main listproduct-format">
//             <img className="listproduct-product-icon" src={product.image} alt="" />
//             <p>{product.name}</p>
//             {/* <p>Rp {product.old_price}</p> */}
//             <p>Rp {product.new_price}</p>
//             <p>{product.category}</p>
//             <p>{product.stock}</p>
//             <img onClick={()=>{remove_product(product.id)}} className='listproduct-remove-icon' src={cross_icon} alt="" />
//           </div>
//           <hr />
//           </>
//         })}
//       </div>
//     </div>
//   )
// }

// export default ListProduct

import React, { useEffect, useState } from 'react'
import './ListProduct.css'
import cross_icon from '../../assets/cross_icon.png'
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

const ListProduct = () => {
    const [allproducts, setAllProducts] = useState([]);
    const [editingProduct, setEditingProduct] = useState(null);
    const [editFormData, setEditFormData] = useState({
        new_price: '',
        old_price: '',
        stock: ''
    });

    const fetchInfo = async () => {
        await fetch(`${API_URL}/allproducts`)
            .then((res)=>res.json())
            .then((data)=>{setAllProducts(data)});
    }

    useEffect(()=>{
        fetchInfo();
    }, [])

    const remove_product = async (id) => {
        await fetch(`${API_URL}/removeproduct`, {
            method: 'POST',
            headers: {
                Accept: 'application/json',
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({id:id})
        })
        await fetchInfo();
    }

    const startEdit = (product) => {
        setEditingProduct(product.id);
        setEditFormData({
            new_price: product.new_price,
            old_price: product.old_price,
            stock: product.stock
        });
    }

    const cancelEdit = () => {
        setEditingProduct(null);
        setEditFormData({
            new_price: '',
            old_price: '',
            stock: ''
        });
    }

    const handleEditChange = (e) => {
        const { name, value } = e.target;
        setEditFormData(prev => ({
            ...prev,
            [name]: value
        }));
    }

    const updateProduct = async (productId) => {
        try {
            const response = await fetch(`${API_URL}/updateproduct`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    id: productId,
                    new_price: parseFloat(editFormData.new_price),
                    old_price: parseFloat(editFormData.old_price),
                    stock: parseInt(editFormData.stock)
                })
            });

            const data = await response.json();
            if (data.success) {
                alert('Product updated successfully');
                setEditingProduct(null);
                fetchInfo(); // Refresh the list
            } else {
                alert('Failed to update product: ' + data.message);
            }
        } catch (error) {
            console.error('Error updating product:', error);
            alert('Error updating product');
        }
    }

    const getStockStatus = (stock) => {
        if (stock === 0) return 'out-of-stock';
        if (stock < 10) return 'low-stock';
        return 'in-stock';
    }

    const getStockStatusText = (stock) => {
        if (stock === 0) return 'Habis';
        if (stock < 10) return 'Sedikit';
        return 'Tersedia';
    }

  return (
    <div className='list-product'>
      <h1>All Products List</h1>
      <div className="listproduct-format-main">
        <p>Products</p>
        <p>Title</p>
        {/* <p>Old Price</p> */}
        <p>New Price</p>
        <p>Category</p>
        <p>Stock</p>
        <p>Status</p>
        <p>Actions</p>
      </div>
      <div className="listproduct-allproducts">
        <hr />
        {allproducts.map((product,index)=>{
          return (
            <React.Fragment key={index}>
                <div className="listproduct-format-main listproduct-format">
                    <img className="listproduct-product-icon" src={product.image} alt="" />
                    <p>{product.name}</p>
                    
                    {/* Old Price */}
                    {/* <p>
                        {editingProduct === product.id ? (
                            <input
                                type="number"
                                name="old_price"
                                value={editFormData.old_price}
                                onChange={handleEditChange}
                                className="edit-input"
                            />
                        ) : (
                            `Rp ${product.old_price.toLocaleString('id-ID')}`
                        )}
                    </p> */}
                    
                    {/* New Price */}
                    <p>
                        {editingProduct === product.id ? (
                            <input
                                type="number"
                                name="new_price"
                                value={editFormData.new_price}
                                onChange={handleEditChange}
                                className="edit-input"
                            />
                        ) : (
                            `Rp ${product.new_price.toLocaleString('id-ID')}`
                        )}
                    </p>
                    
                    <p>{product.category}</p>
                    
                    {/* Stock */}
                    <p>
                        {editingProduct === product.id ? (
                            <input
                                type="number"
                                name="stock"
                                value={editFormData.stock}
                                onChange={handleEditChange}
                                className="edit-input stock-input"
                                min="0"
                            />
                        ) : (
                            product.stock
                        )}
                    </p>
                    
                    {/* Stock Status */}
                    <p className={`stock-status ${getStockStatus(product.stock)}`}>
                        {getStockStatusText(product.stock)}
                    </p>
                    
                    {/* Actions */}
                    <div className="product-actions">
                        {editingProduct === product.id ? (
                            <>
                                <button 
                                    onClick={() => updateProduct(product.id)}
                                    className="save-btn"
                                >
                                    Save
                                </button>
                                <button 
                                    onClick={cancelEdit}
                                    className="cancel-btn"
                                >
                                    Cancel
                                </button>
                            </>
                        ) : (
                            <>
                                <button 
                                    onClick={() => startEdit(product)}
                                    className="edit-btn"
                                >
                                    Edit
                                </button>
                                <img 
                                    onClick={()=>{remove_product(product.id)}} 
                                    className='listproduct-remove-icon' 
                                    src={cross_icon} 
                                    alt="Remove" 
                                />
                            </>
                        )}
                    </div>
                </div>
                <hr />
            </React.Fragment>
          )
        })}
      </div>
    </div>
  )
}

export default ListProduct