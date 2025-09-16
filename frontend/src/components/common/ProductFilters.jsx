import React, { useState, useEffect } from 'react';
import api from '../../services/api';

const ProductFilters = ({ filters, onFiltersChange, onClearFilters }) => {
  const [categories, setCategories] = useState([]);
  const [priceRange, setPriceRange] = useState({ min: 0, max: 1000 });

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await api.get('/categories');
      setCategories(response.data.data.categories || []);
    } catch (error) {
      console.error('Erreur lors du chargement des catégories:', error);
    }
  };

  const handleFilterChange = (key, value) => {
    onFiltersChange({
      ...filters,
      [key]: value
    });
  };

  const handlePriceChange = (type, value) => {
    const newPriceRange = {
      ...priceRange,
      [type]: parseFloat(value) || 0
    };
    setPriceRange(newPriceRange);
    onFiltersChange({
      ...filters,
      minPrice: newPriceRange.min,
      maxPrice: newPriceRange.max
    });
  };

  const sortOptions = [
    { value: '', label: 'Tri par défaut' },
    { value: 'name_asc', label: 'Nom A-Z' },
    { value: 'name_desc', label: 'Nom Z-A' },
    { value: 'price_asc', label: 'Prix croissant' },
    { value: 'price_desc', label: 'Prix décroissant' },
    { value: 'rating_desc', label: 'Mieux notés' },
    { value: 'newest', label: 'Plus récents' }
  ];

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold">Filtres</h3>
        <button
          onClick={onClearFilters}
          className="text-sm text-primary-600 hover:text-primary-700"
        >
          Effacer tout
        </button>
      </div>

      {/* Recherche */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Rechercher
        </label>
        <input
          type="text"
          placeholder="Nom du produit..."
          value={filters.search || ''}
          onChange={(e) => handleFilterChange('search', e.target.value)}
          className="input w-full"
        />
      </div>

      {/* Catégorie */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Catégorie
        </label>
        <select
          value={filters.category || ''}
          onChange={(e) => handleFilterChange('category', e.target.value)}
          className="input w-full"
        >
          <option value="">Toutes les catégories</option>
          {categories.map((category) => (
            <option key={category._id} value={category._id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>

      {/* Prix */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Fourchette de prix
        </label>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-xs text-gray-500 mb-1">Min (€)</label>
            <input
              type="number"
              min="0"
              placeholder="0"
              value={priceRange.min || ''}
              onChange={(e) => handlePriceChange('min', e.target.value)}
              className="input w-full"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Max (€)</label>
            <input
              type="number"
              min="0"
              placeholder="1000"
              value={priceRange.max || ''}
              onChange={(e) => handlePriceChange('max', e.target.value)}
              className="input w-full"
            />
          </div>
        </div>
      </div>

      {/* Disponibilité */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Disponibilité
        </label>
        <div className="space-y-2">
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={filters.inStock || false}
              onChange={(e) => handleFilterChange('inStock', e.target.checked)}
              className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
            />
            <span className="ml-2 text-sm">En stock uniquement</span>
          </label>
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={filters.featured || false}
              onChange={(e) => handleFilterChange('featured', e.target.checked)}
              className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
            />
            <span className="ml-2 text-sm">Produits vedettes</span>
          </label>
        </div>
      </div>

      {/* Note minimum */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Note minimum
        </label>
        <select
          value={filters.minRating || ''}
          onChange={(e) => handleFilterChange('minRating', e.target.value)}
          className="input w-full"
        >
          <option value="">Toutes les notes</option>
          <option value="4">4 étoiles et plus</option>
          <option value="3">3 étoiles et plus</option>
          <option value="2">2 étoiles et plus</option>
          <option value="1">1 étoile et plus</option>
        </select>
      </div>

      {/* Tri */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Trier par
        </label>
        <select
          value={filters.sort || ''}
          onChange={(e) => handleFilterChange('sort', e.target.value)}
          className="input w-full"
        >
          {sortOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};

export default ProductFilters;
