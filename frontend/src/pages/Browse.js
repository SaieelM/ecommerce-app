import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { browseApi } from '../api';

export default function Browse() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    browseApi.getCategories().then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    setError(null);
    const timeout = setTimeout(() => {
      browseApi
        .getProducts({ search, category, sort })
        .then(setProducts)
        .catch((e) => setError(e.message))
        .finally(() => setLoading(false));
    }, 250); // debounce search typing
    return () => clearTimeout(timeout);
  }, [search, category, sort]);

  return (
    <div className="browse-page">
      <aside className="filter-rail">
        <h2>Find something good</h2>
        <input
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="search-input"
        />

        <div className="filter-group">
          <span className="filter-label">Category</span>
          <button className={category === '' ? 'chip active' : 'chip'} onClick={() => setCategory('')}>
            All
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              className={category === c.name ? 'chip active' : 'chip'}
              onClick={() => setCategory(c.name)}
            >
              {c.name}
            </button>
          ))}
        </div>

        <div className="filter-group">
          <span className="filter-label">Sort by</span>
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="">Newest</option>
            <option value="price_asc">Price: low to high</option>
            <option value="price_desc">Price: high to low</option>
          </select>
        </div>
      </aside>

      <section className="product-grid-wrap">
        {error && <p className="error-text">Couldn't load products: {error}</p>}
        {loading && <p className="muted">Loading products&hellip;</p>}
        {!loading && !error && products.length === 0 && (
          <p className="muted">Nothing matches yet &mdash; try a different search or category.</p>
        )}
        <div className="product-grid">
          {products.map((p) => (
            <Link to={`/product/${p.id}`} className="product-card" key={p.id}>
              <div className="product-image-wrap">
                <img src={p.image_url} alt={p.name} loading="lazy" />
                <span className="price-tag">
                  <span className="price-tag-hole" />${Number(p.price).toFixed(2)}
                </span>
              </div>
              <h3>{p.name}</h3>
              <p className="product-category">{p.category}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
