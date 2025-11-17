import React, { useEffect, useState } from 'react';
import { Check, X, Star } from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import api from '../../utils/api';
import { toast } from 'sonner';
import { Button } from '../../components/ui/button';

const ReviewsManager = () => {
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    try {
      const response = await api.get('/reviews');
      setReviews(response.data);
    } catch (error) {
      toast.error('Failed to fetch reviews');
    }
  };

  const approveReview = async (reviewId) => {
    try {
      await api.put(`/reviews/${reviewId}/approve`);
      toast.success('Review approved');
      fetchReviews();
    } catch (error) {
      toast.error('Failed to approve review');
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-white" data-testid="reviews-title">Reviews Management</h1>

        <div className="grid gap-6">
          {reviews.map((review) => (
            <div key={review.id} className="bg-gray-800/50 backdrop-blur-md rounded-xl border border-gray-700 p-6" data-testid={`review-${review.id}`}>
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-2">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-5 h-5 ${
                        i < review.rating ? 'text-cyan-400 fill-cyan-400' : 'text-gray-600'
                      }`}
                    />
                  ))}
                </div>
                {review.is_approved ? (
                  <span className="px-4 py-2 bg-green-500/20 text-green-400 rounded-lg text-sm font-semibold" data-testid={`review-approved-${review.id}`}>Approved</span>
                ) : (
                  <Button
                    onClick={() => approveReview(review.id)}
                    size="sm"
                    className="bg-gradient-to-r from-cyan-500 to-teal-500"
                    data-testid={`approve-review-${review.id}`}
                  >
                    <Check className="w-4 h-4 mr-2" />Approve
                  </Button>
                )}
              </div>
              <p className="text-gray-300 mb-2">{review.comment}</p>
              <p className="text-gray-500 text-sm">Product ID: {review.product_id}</p>
            </div>
          ))}
        </div>

        {reviews.length === 0 && (
          <div className="text-center py-24">
            <p className="text-gray-400 text-xl" data-testid="no-reviews-message">No reviews yet</p>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default ReviewsManager;