import React, { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import api from '../../utils/api';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../../components/ui/dialog';
import { Button } from '../../components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';

const CategoriesManager = () => {
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [collections, setCollections] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('category');
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({ name: '', slug: '', description: '', category_id: '' });

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    try {
      const [catRes, subRes, colRes] = await Promise.all([
        api.get('/categories'),
        api.get('/subcategories'),
        api.get('/collections')
      ]);
      setCategories(catRes.data);
      setSubcategories(subRes.data);
      setCollections(colRes.data);
    } catch (error) {
      toast.error('Failed to fetch data');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const endpoints = {
        category: '/categories',
        subcategory: '/subcategories',
        collection: '/collections'
      };

      if (editingItem) {
        await api.put(`${endpoints[modalType]}/${editingItem.id}`, formData);
        toast.success(`${modalType} updated`);
      } else {
        await api.post(endpoints[modalType], formData);
        toast.success(`${modalType} created`);
      }
      setShowModal(false);
      resetForm();
      fetchAll();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Operation failed');
    }
  };

  const handleDelete = async (type, id) => {
    if (!window.confirm('Delete this item?')) return;

    try {
      const endpoints = {
        category: '/categories',
        subcategory: '/subcategories',
        collection: '/collections'
      };
      await api.delete(`${endpoints[type]}/${id}`);
      toast.success(`${type} deleted`);
      fetchAll();
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  const openModal = (type, item = null) => {
    setModalType(type);
    if (item) {
      setEditingItem(item);
      setFormData({
        name: item.name,
        slug: item.slug,
        description: item.description || '',
        category_id: item.category_id || ''
      });
    } else {
      resetForm();
    }
    setShowModal(true);
  };

  const resetForm = () => {
    setEditingItem(null);
    setFormData({ name: '', slug: '', description: '', category_id: '' });
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-white" data-testid="categories-title">Categories Management</h1>

        <Tabs defaultValue="categories" className="space-y-6">
          <TabsList className="bg-gray-800 border-gray-700">
            <TabsTrigger value="categories" data-testid="categories-tab">Categories</TabsTrigger>
            <TabsTrigger value="subcategories" data-testid="subcategories-tab">Subcategories</TabsTrigger>
            <TabsTrigger value="collections" data-testid="collections-tab">Collections</TabsTrigger>
          </TabsList>

          <TabsContent value="categories" className="space-y-4">
            <Button onClick={() => openModal('category')} className="bg-gradient-to-r from-cyan-500 to-teal-500" data-testid="add-category-button">
              <Plus className="w-5 h-5 mr-2" />Add Category
            </Button>
            <div className="grid gap-4">
              {categories.map((cat) => (
                <div key={cat.id} className="bg-gray-800/50 rounded-xl border border-gray-700 p-4 flex justify-between items-center" data-testid={`category-${cat.id}`}>
                  <div>
                    <h3 className="text-white font-semibold">{cat.name}</h3>
                    <p className="text-gray-400 text-sm">{cat.description}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button onClick={() => openModal('category', cat)} variant="outline" size="sm" data-testid={`edit-category-${cat.id}`}>
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button onClick={() => handleDelete('category', cat.id)} variant="outline" size="sm" className="text-red-400" data-testid={`delete-category-${cat.id}`}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="subcategories" className="space-y-4">
            <Button onClick={() => openModal('subcategory')} className="bg-gradient-to-r from-cyan-500 to-teal-500" data-testid="add-subcategory-button">
              <Plus className="w-5 h-5 mr-2" />Add Subcategory
            </Button>
            <div className="grid gap-4">
              {subcategories.map((sub) => (
                <div key={sub.id} className="bg-gray-800/50 rounded-xl border border-gray-700 p-4 flex justify-between items-center" data-testid={`subcategory-${sub.id}`}>
                  <div>
                    <h3 className="text-white font-semibold">{sub.name}</h3>
                    <p className="text-gray-400 text-sm">{sub.description}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button onClick={() => openModal('subcategory', sub)} variant="outline" size="sm" data-testid={`edit-subcategory-${sub.id}`}>
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button onClick={() => handleDelete('subcategory', sub.id)} variant="outline" size="sm" className="text-red-400" data-testid={`delete-subcategory-${sub.id}`}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="collections" className="space-y-4">
            <Button onClick={() => openModal('collection')} className="bg-gradient-to-r from-cyan-500 to-teal-500" data-testid="add-collection-button">
              <Plus className="w-5 h-5 mr-2" />Add Collection
            </Button>
            <div className="grid gap-4">
              {collections.map((col) => (
                <div key={col.id} className="bg-gray-800/50 rounded-xl border border-gray-700 p-4 flex justify-between items-center" data-testid={`collection-${col.id}`}>
                  <div>
                    <h3 className="text-white font-semibold">{col.name}</h3>
                    <p className="text-gray-400 text-sm">{col.description}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button onClick={() => openModal('collection', col)} variant="outline" size="sm" data-testid={`edit-collection-${col.id}`}>
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button onClick={() => handleDelete('collection', col.id)} variant="outline" size="sm" className="text-red-400" data-testid={`delete-collection-${col.id}`}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>

        <Dialog open={showModal} onOpenChange={setShowModal}>
          <DialogContent className="bg-gray-800 border-gray-700 text-white">
            <DialogHeader>
              <DialogTitle>{editingItem ? 'Edit' : 'Add'} {modalType}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-sm text-gray-300 mb-2 block">Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') })}
                  className="w-full px-4 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white focus:border-cyan-500 focus:outline-none"
                  required
                  data-testid="modal-name-input"
                />
              </div>

              <div>
                <label className="text-sm text-gray-300 mb-2 block">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white focus:border-cyan-500 focus:outline-none"
                  rows="3"
                  data-testid="modal-description-input"
                />
              </div>

              {modalType === 'subcategory' && (
                <div>
                  <label className="text-sm text-gray-300 mb-2 block">Parent Category</label>
                  <select
                    value={formData.category_id}
                    onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                    className="w-full px-4 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white focus:border-cyan-500 focus:outline-none"
                    required
                    data-testid="modal-category-select"
                  >
                    <option value="">Select Category</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="flex gap-4">
                <Button type="submit" className="flex-1 bg-gradient-to-r from-cyan-500 to-teal-500" data-testid="submit-modal-button">
                  {editingItem ? 'Update' : 'Create'}
                </Button>
                <Button type="button" variant="outline" onClick={() => setShowModal(false)} data-testid="cancel-modal-button">
                  Cancel
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
};

export default CategoriesManager;