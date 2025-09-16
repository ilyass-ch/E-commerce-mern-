import React, { useState } from 'react';
import { 
  Settings, 
  CheckCircle, 
  XCircle, 
  Info,
  Edit,
  Save,
  X
} from 'lucide-react';
import { paymentMethods, getAvailablePaymentMethods } from '../../utils/paymentMethods';

const PaymentMethods = () => {
  const [editingMethod, setEditingMethod] = useState(null);
  const [methods, setMethods] = useState(paymentMethods);

  const handleToggleAvailability = (methodId) => {
    setMethods(prev => ({
      ...prev,
      [methodId]: {
        ...prev[methodId],
        available: !prev[methodId].available
      }
    }));
  };

  const handleEditMethod = (methodId) => {
    setEditingMethod(methodId);
  };

  const handleSaveMethod = (methodId, updatedData) => {
    setMethods(prev => ({
      ...prev,
      [methodId]: {
        ...prev[methodId],
        ...updatedData
      }
    }));
    setEditingMethod(null);
  };

  const handleCancelEdit = () => {
    setEditingMethod(null);
  };

  const getStatusColor = (available) => {
    return available ? 'text-green-600' : 'text-red-600';
  };

  const getStatusBg = (available) => {
    return available ? 'bg-green-100' : 'bg-red-100';
  };

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-xl border border-white/50 p-8">
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Méthodes de paiement</h2>
            <p className="text-gray-600">Gérez les options de paiement disponibles pour vos clients</p>
          </div>
          <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl">
            <Settings className="w-6 h-6 text-white" />
          </div>
        </div>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-2xl p-6 border border-green-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-600 uppercase tracking-wide">Actives</p>
              <p className="text-3xl font-bold text-green-900">
                {Object.values(methods).filter(m => m.available).length}
              </p>
            </div>
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-2xl p-6 border border-red-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-red-600 uppercase tracking-wide">Inactives</p>
              <p className="text-3xl font-bold text-red-900">
                {Object.values(methods).filter(m => !m.available).length}
              </p>
            </div>
            <XCircle className="w-8 h-8 text-red-600" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl p-6 border border-blue-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-blue-600 uppercase tracking-wide">Total</p>
              <p className="text-3xl font-bold text-blue-900">
                {Object.keys(methods).length}
              </p>
            </div>
            <Settings className="w-8 h-8 text-blue-600" />
          </div>
        </div>
      </div>

      {/* Liste des méthodes de paiement */}
      <div className="space-y-4">
        {Object.entries(methods).map(([methodId, method]) => (
          <PaymentMethodCard
            key={methodId}
            methodId={methodId}
            method={method}
            isEditing={editingMethod === methodId}
            onToggleAvailability={handleToggleAvailability}
            onEdit={handleEditMethod}
            onSave={handleSaveMethod}
            onCancel={handleCancelEdit}
          />
        ))}
      </div>
    </div>
  );
};

const PaymentMethodCard = ({ 
  methodId, 
  method, 
  isEditing, 
  onToggleAvailability, 
  onEdit, 
  onSave, 
  onCancel 
}) => {
  const [editData, setEditData] = useState({
    name: method.name,
    description: method.description,
    fees: method.fees,
    processingTime: method.processingTime
  });

  const IconComponent = method.icon;

  const handleSave = () => {
    onSave(methodId, editData);
  };

  if (isEditing) {
    return (
      <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-6 border border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nom</label>
            <input
              type="text"
              value={editData.name}
              onChange={(e) => setEditData(prev => ({ ...prev, name: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <input
              type="text"
              value={editData.description}
              onChange={(e) => setEditData(prev => ({ ...prev, description: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Frais</label>
            <input
              type="text"
              value={editData.fees}
              onChange={(e) => setEditData(prev => ({ ...prev, fees: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Délai de traitement</label>
            <input
              type="text"
              value={editData.processingTime}
              onChange={(e) => setEditData(prev => ({ ...prev, processingTime: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>
        <div className="flex justify-end space-x-3 mt-4">
          <button
            onClick={onCancel}
            className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
          >
            <Save className="w-4 h-4" />
            <span>Sauvegarder</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-2xl p-6 border-2 transition-all duration-200 ${
      method.available ? 'border-green-200' : 'border-red-200'
    }`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className={`p-3 rounded-xl bg-${method.color}-100`}>
            <IconComponent className={`w-6 h-6 text-${method.color}-600`} />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">{method.name}</h3>
            <p className="text-sm text-gray-500">{method.description}</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="text-right">
            <div className="text-sm text-gray-500">Délai: {method.processingTime}</div>
            <div className="text-sm text-gray-500">Frais: {method.fees}</div>
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={() => onEdit(methodId)}
              className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
            >
              <Edit className="w-4 h-4" />
            </button>
            
            <button
              onClick={() => onToggleAvailability(methodId)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                method.available
                  ? 'bg-green-100 text-green-800 hover:bg-green-200'
                  : 'bg-red-100 text-red-800 hover:bg-red-200'
              }`}
            >
              {method.available ? 'Actif' : 'Inactif'}
            </button>
          </div>
        </div>
      </div>
      
      {method.id === 'cash_on_delivery' && method.available && (
        <div className="mt-4 p-3 bg-orange-50 border border-orange-200 rounded-lg">
          <div className="flex items-start">
            <Info className="w-4 h-4 text-orange-600 mr-2 mt-0.5" />
            <div className="text-sm text-orange-800">
              <p className="font-medium">Paiement à la livraison activé</p>
              <p>Frais supplémentaires de 2€ appliqués automatiquement</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PaymentMethods;
