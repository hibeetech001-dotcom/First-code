import { ArrowUp } from 'lucide-react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import { useScrolled } from './hooks/useScrolled';

export default function App() {
  const showBackToTop = useScrolled(640);

  const scrollToTop = () => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:inline-flex focus:h-12 focus:items-center focus:rounded-xl focus:bg-gold-400 focus:px-5 focus:text-sm focus:font-semibold focus:text-navy-900 focus:shadow-lift"
      >
        Skip to main content
      </a>

      <Navbar />

      <Home />

      <Footer />

      {showBackToTop ? (
        <button
          type="button"
          onClick={scrollToTop}
          aria-label="Back to top"
          className="card-enter fixed bottom-6 right-5 z-40 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-navy-800 text-white shadow-lift transition-colors duration-200 hover:bg-navy-700 sm:right-7"
        >
          <ArrowUp size={19} aria-hidden="true" />
        </button>
      ) : null}
    </>
  );
}
