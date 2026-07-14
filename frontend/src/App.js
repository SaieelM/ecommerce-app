import React, { useEffect, useState, createContext, useContext } from 'react';
import { BrowserRouter, Routes, Route, Link, useNavigate } from 'react-router-dom';
import { cartApi } from './api';
import Browse from './pages/Browse';
import ProductListing from './pages/ProductListing';
import Cart from './pages/Cart';
import Payment from './pages/Payment';
import Confirmation from './pages/Confirmation';

export const CartContext = createContext(null);
export function useCart() {
  return useContext(CartContext);
}

function Header() {
  const { cartCount } = useCart();
  return (
    <header className="site-header">
      <Link to="/" className="brand">
        <span className="brand-mark">FG</span>
        <span className="brand-name">Fieldstone Goods</span>
      </Link>
      <nav className="main-nav">
        <Link to="/">Browse</Link>
        <Link to="/cart" className="cart-link">
          Cart
          {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
        </Link>
      </nav>
    </header>
  );
}

function AppShell() {
  const [cartId, setCartId] = useState(null);
  const [cartCount, setCartCount] = useState(0);

  const refreshCartCount = async (id) => {
    if (!id) return;
    try {
      const cart = await cartApi.getCart(id);
      const count = cart.items.reduce((s, i) => s + i.quantity, 0);
      setCartCount(count);
    } catch (e) {
      // cart may not exist yet, that's fine
    }
  };

  useEffect(() => {
    (async () => {
      let id = localStorage.getItem('cartId');
      if (!id) {
        const created = await cartApi.createCart();
        id = created.cartId;
        localStorage.setItem('cartId', id);
      }
      setCartId(id);
      refreshCartCount(id);
    })();
  }, []);

  return (
    <CartContext.Provider value={{ cartId, cartCount, refreshCartCount: () => refreshCartCount(cartId) }}>
      <Header />
      <main className="site-main">
        <Routes>
          <Route path="/" element={<Browse />} />
          <Route path="/product/:id" element={<ProductListing />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/payment" element={<Payment />} />
          <Route path="/confirmation/:orderId" element={<Confirmation />} />
        </Routes>
      </main>
      <footer className="site-footer">
        <p>Fieldstone Goods &mdash; demo storefront running on independent microservices.</p>
      </footer>
    </CartContext.Provider>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}
