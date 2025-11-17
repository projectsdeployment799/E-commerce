import React, { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import api from '../../utils/api';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../../components/ui/dialog';
import { Button } from '../../components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';

const CMSManager = () => {
  const [pages, setPages] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('page');
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({ title: '', slug: '', content: '', question: '', answer: '', order: 0 });

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    try {
      const [pagesRes, faqsRes] = await Promise.all([
        api.get('/pages'),
        api.get('/faqs')
      ]);
      setPages(pagesRes.data);
      setFaqs(faqsRes.data);
    } catch (error) {
      toast.error('Failed to fetch data');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (modalType === 'page') {
        const pageData = { title: formData.title, slug: formData.slug, content: formData.content };
        if (editingItem) {
          await api.put(`/pages/${editingItem.id}`, pageData);
          toast.success('Page updated');
        } else {
          await api.post('/pages', pageData);
          toast.success('Page created');
        }
      } else {
        const faqData = { question: formData.question, answer: formData.answer, order: parseInt(formData.order) };
        if (editingItem) {
          await api.put(`/faqs/${editingItem.id}`, faqData);
          toast.success('FAQ updated');
        } else {
          await api.post('/faqs', faqData);
          toast.success('FAQ created');
        }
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
      await api.delete(`/${type}s/${id}`);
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
      if (type === 'page') {
        setFormData({
          title: item.title,
          slug: item.slug,
          content: item.content,
          question: '',
          answer: '',
          order: 0
        });
      } else {
        setFormData({
          title: '',
          slug: '',
          content: '',
          question: item.question,
          answer: item.answer,
          order: item.order
        });
      }
    } else {
      resetForm();
    }
    setShowModal(true);
  };

  const resetForm = () => {
    setEditingItem(null);
    setFormData({ title: '', slug: '', content: '', question: '', answer: '', order: 0 });
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-white" data-testid="cms-title">CMS Management</h1>

        <Tabs defaultValue="pages" className="space-y-6">
          <TabsList className="bg-gray-800 border-gray-700">
            <TabsTrigger value="pages" data-testid="pages-tab">Pages</TabsTrigger>
            <TabsTrigger value="faqs" data-testid="faqs-tab">FAQs</TabsTrigger>
          </TabsList>

          <TabsContent value="pages" className="space-y-4">
            <Button onClick={() => openModal('page')} className="bg-gradient-to-r from-cyan-500 to-teal-500" data-testid="add-page-button">
              <Plus className="w-5 h-5 mr-2" />Add Page
            </Button>
            <div className="grid gap-4">
              {pages.map((page) => (
                <div key={page.id} className="bg-gray-800/50 rounded-xl border border-gray-700 p-4 flex justify-between items-center" data-testid={`page-${page.id}`}>
                  <div>
                    <h3 className="text-white font-semibold">{page.title}</h3>
                    <p className="text-gray-400 text-sm">{page.slug}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button onClick={() => openModal('page', page)} variant="outline" size="sm" data-testid={`edit-page-${page.id}`}>
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button onClick={() => handleDelete('page', page.id)} variant="outline" size="sm" className="text-red-400" data-testid={`delete-page-${page.id}`}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="faqs" className="space-y-4">
            <Button onClick={() => openModal('faq')} className="bg-gradient-to-r from-cyan-500 to-teal-500" data-testid="add-faq-button">
              <Plus className="w-5 h-5 mr-2" />Add FAQ
            </Button>
            <div className="grid gap-4">
              {faqs.map((faq) => (
                <div key={faq.id} className="bg-gray-800/50 rounded-xl border border-gray-700 p-4 flex justify-between items-center" data-testid={`faq-${faq.id}`}>
                  <div>
                    <h3 className="text-white font-semibold">{faq.question}</h3>
                    <p className="text-gray-400 text-sm">{faq.answer}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button onClick={() => openModal('faq', faq)} variant="outline" size="sm" data-testid={`edit-faq-${faq.id}`}>
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button onClick={() => handleDelete('faq', faq.id)} variant="outline" size="sm" className="text-red-400" data-testid={`delete-faq-${faq.id}`}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>

        <Dialog open={showModal} onOpenChange={setShowModal}>
          <DialogContent className="bg-gray-800 border-gray-700 text-white max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingItem ? 'Edit' : 'Add'} {modalType}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              {modalType === 'page' ? (
                <>
                  <div>
                    <label className="text-sm text-gray-300 mb-2 block">Title</label>
                    <input
                      type="text"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') })}
                      className="w-full px-4 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white focus:border-cyan-500 focus:outline-none"
                      required
                      data-testid="modal-title-input"
                    />
                  </div>
                  <div>
                    <label className="text-sm text-gray-300 mb-2 block">Content</label>
                    <textarea
                      value={formData.content}
                      onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                      className="w-full px-4 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white focus:border-cyan-500 focus:outline-none"
                      rows="8"
                      required
                      data-testid="modal-content-input"
                    />
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label className="text-sm text-gray-300 mb-2 block">Question</label>
                    <input
                      type="text"
                      value={formData.question}
                      onChange={(e) => setFormData({ ...formData, question: e.target.value })}
                      className="w-full px-4 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white focus:border-cyan-500 focus:outline-none"
                      required
                      data-testid="modal-question-input"
                    />
                  </div>
                  <div>
                    <label className="text-sm text-gray-300 mb-2 block">Answer</label>
                    <textarea
                      value={formData.answer}
                      onChange={(e) => setFormData({ ...formData, answer: e.target.value })}
                      className="w-full px-4 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white focus:border-cyan-500 focus:outline-none"
                      rows="4"
                      required
                      data-testid="modal-answer-input"
                    />
                  </div>
                  <div>
                    <label className="text-sm text-gray-300 mb-2 block">Order</label>
                    <input
                      type="number"
                      value={formData.order}
                      onChange={(e) => setFormData({ ...formData, order: e.target.value })}
                      className="w-full px-4 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white focus:border-cyan-500 focus:outline-none"
                      required
                      data-testid="modal-order-input"
                    />
                  </div>
                </>
              )}

              <div className="flex gap-4">
                <Button type="submit" className="flex-1 bg-gradient-to-r from-cyan-500 to-teal-500" data-testid="submit-cms-button">
                  {editingItem ? 'Update' : 'Create'}
                </Button>
                <Button type="button" variant="outline" onClick={() => setShowModal(false)} data-testid="cancel-cms-button">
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

export default CMSManager;