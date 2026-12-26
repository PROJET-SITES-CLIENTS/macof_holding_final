import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { Button } from '../ui/Button';
import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { CartNavbarLink } from '../restauration/CartNavbarLink';

const NAV_LINKS = [
  { to: '/', label: 'Accueil' },
  { to: '/about', label: 'À propos' },
  { to: "/domaines", label: "Domaines d'Activité" },
  { to: '/galerie', label: 'Galerie' },
  { to: '/partenaires', label: 'Partenaires' },
  { to: '/catalogues', label: 'Documents' },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setScrolled(window.scrollY > 50);
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Fermer le menu sur changement de route
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  // Verrouille le scroll de la page tant que le menu mobile est ouvert
  useEffect(() => {
    document.body.style.overflow = isMobileMenuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileMenuOpen]);

  return (
    <>
      <nav className={cn(
        "fixed top-0 w-full transition-all duration-700 ease-in-out border-b",
        // z-50 uniquement menu ouvert pour garder le burger cliquable au-dessus
        // de l'overlay ; sinon z-40 libère z-50+ pour les modales.
        isMobileMenuOpen ? "z-50" : "z-40",
        scrolled || isMobileMenuOpen
          ? "bg-night/90 backdrop-blur-md py-4 border-white/10 shadow-sm"
          : "bg-transparent py-8 border-transparent"
      )}>
        <div className="container-x">
          <div className="flex justify-between items-center">

            <div className="flex-shrink-0">
              <Link to="/" className="flex items-center">
                <img src="/logo-macof.png" alt="MACOF HOLDING" className="h-10 md:h-14 w-auto object-contain" />
              </Link>
            </div>

            <div className="hidden lg:flex items-center gap-12">
              {NAV_LINKS.map((link) => {
                const isActive = location.pathname === link.to;
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    className={cn(
                      'text-[10px] font-sans transition-colors tracking-[0.2em] uppercase border-b-2',
                      isActive
                        ? 'text-white border-gold pb-0.5'
                        : 'text-white/80 hover:text-[#cda434] border-transparent'
                    )}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </div>

            <div className="hidden lg:flex items-center gap-6">
              <CartNavbarLink />
              <Link to="/contact">
                <Button variant="outline" size="sm" className="text-[10px] tracking-widest uppercase px-6 border-white/50 text-white hover:bg-white hover:text-black">
                  Contact
                </Button>
              </Link>
            </div>

            <div className="lg:hidden flex items-center">
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="text-white hover:text-red-500 transition-colors p-2.5"
                aria-label="Toggle menu"
              >
                {isMobileMenuOpen ? <X className="h-6 w-6 stroke-1" /> : <Menu className="h-6 w-6 stroke-1" />}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-40 bg-night/95 backdrop-blur-xl lg:hidden flex flex-col items-center justify-center pt-20"
          >
            <div className="flex flex-col items-center space-y-8 w-full px-6">
              {NAV_LINKS.map((link) => {
                const isActive = location.pathname === link.to;
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    className={cn(
                      'text-sm font-sans transition-colors tracking-[0.2em] uppercase w-full text-center py-4 border-b',
                      isActive
                        ? 'text-white border-gold'
                        : 'text-white hover:text-[#cda434] border-white/10'
                    )}
                  >
                    {link.label}
                  </Link>
                );
              })}

              <Link to="/contact" className="pt-8">
                <Button variant="outline" size="lg" className="text-xs tracking-widest uppercase px-12 border-white/50 text-white hover:bg-white hover:text-black">
                  Contactez-nous
                </Button>
              </Link>
              <CartNavbarLink />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
