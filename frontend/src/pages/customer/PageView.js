import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../utils/api';

const PageView = () => {
  const { slug } = useParams();
  const [page, setPage] = useState(null);

  useEffect(() => {
    fetchPage();
  }, [slug]);

  const fetchPage = async () => {
    try {
      const response = await api.get(`/pages/${slug}`);
      setPage(response.data);
    } catch (error) {
      console.error('Error fetching page:', error);
    }
  };

  if (!page) {
    return (
      <div className="min-h-screen w-full bg-black flex items-center justify-center">
        <p className="text-white">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full relative bg-black">
      <div
        className="absolute inset-0 z-0"
        style={{
          background: "radial-gradient(ellipse 80% 60% at 50% 0%, rgba(6, 182, 212, 0.25), transparent 70%), #000000",
        }}
      />

      {/* Navigation */}
      <nav className="relative z-50 px-6 py-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link to="/" className="text-3xl font-bold bg-gradient-to-r from-cyan-400 to-teal-400 bg-clip-text text-transparent">
            LUXE
          </Link>
        </div>
      </nav>

      {/* Content */}
      <div className="relative z-10 px-6 py-12">
        <div className="max-w-4xl mx-auto">
          <div className="backdrop-blur-md bg-white/5 rounded-2xl border border-cyan-500/20 p-8">
            <h1 className="text-4xl lg:text-5xl font-bold text-white mb-8">{page.title}</h1>
            <div className="text-gray-300 prose prose-invert max-w-none">
              {page.content.split('\n').map((paragraph, index) => (
                <p key={index} className="mb-4">{paragraph}</p>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PageView;