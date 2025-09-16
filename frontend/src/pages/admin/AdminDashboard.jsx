import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import AdminSidebar from '../../components/admin/AdminSidebar'
import Dashboard from '../../components/admin/Dashboard'
import ProductManagement from '../../components/admin/ProductManagement'
import UserManagement from '../../components/admin/UserManagement'
import OrderManagement from '../../components/admin/OrderManagement'
import Analytics from '../../components/admin/Analytics'

const AdminDashboard = () => {
  return (
    <div className="flex h-screen bg-gray-100">
      <AdminSidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100">
          <div className="container mx-auto px-6 py-8">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/products" element={<ProductManagement />} />
              <Route path="/users" element={<UserManagement />} />
              <Route path="/orders" element={<OrderManagement />} />
              <Route path="/analytics" element={<Analytics />} />
              <Route path="*" element={<Navigate to="/admin" replace />} />
            </Routes>
          </div>
        </main>
      </div>
    </div>
  )
}

export default AdminDashboard
