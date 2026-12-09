import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Briefcase, Menu, X, Shield, Search, ChevronDown } from 'lucide-react';

export const Navbar: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const location = useLocation();

  const navLinks = [
    { label: 'Home', path: '/' },
    { label: 'Latest Jobs', path: '/latest-jobs/' },
    { label: 'Career Guidance', path: '/guidance/' },
    { label: 'About', path: '/about/' },
    { label: 'Contact', path: '/contact/' },
  ];

  const categoryLinks = [
    { label: 'IT & Software', path: '/category/it-software/' },
    { label: 'Cybersecurity & SOC', path: '/category/cybersecurity/' },
    { label: 'Freshers (0 Exp)', path: '/category/freshers/' },
    { label: 'Paid Internships', path: '/category/internships/' },
    { label: 'Government & PSU', path: '/category/government-jobs/' },
    { label: 'Remote / WFH', path: '/category/work-from-home/' },
    { label: 'Banking & Finance', path: '/category/banking-finance/' },
    { label: 'Core Engineering', path: '/category/core-engineering/' },
  ];

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    const base = path.replace(/\/+$/, '');
    return location.pathname.startsWith(base);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-surface-border shadow-sm">
      {/* Top verified alert ticker */}
      <div className="bg-navy-700 text-white text-xs py-1.5 px-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-teal-400 animate-pulse"></span>
            <span className="font-medium">Direct Official Application Links Only • 100% Free • No Resumes Stored</span>
          </div>
          <div className="hidden md:flex items-center gap-4 text-slate-300">
            <span className="flex items-center gap-1 text-[11px]">
              <Shield className="w-3.5 h-3.5 text-teal-400" />
              Verified Employer Notices
            </span>
          </div>
        </div>
      </div>

      {/* Main navigation bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-navy-700 flex items-center justify-center text-white shadow-md group-hover:bg-navy-800 transition-colors relative">
              <Briefcase className="w-5 h-5 text-teal-400" />
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-teal-500 rounded-full border-2 border-white"></span>
            </div>
            <div>
              <span className="text-2xl font-extrabold tracking-tight text-navy-700">
                Career<span className="text-teal-500">ping</span>
              </span>
              <span className="block text-[10px] uppercase font-bold tracking-widest text-slate-400 -mt-1">
                India Job Alerts
              </span>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden lg:flex items-center space-x-1">
            {navLinks.slice(0, 2).map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive(link.path)
                    ? 'text-teal-600 bg-teal-50 font-semibold'
                    : 'text-surface-text hover:text-navy-700 hover:bg-slate-100'
                }`}
              >
                {link.label}
              </Link>
            ))}

            {/* All 8 Categories Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setCategoriesOpen(true)}
              onMouseLeave={() => setCategoriesOpen(false)}
            >
              <button
                type="button"
                onClick={() => setCategoriesOpen(!categoriesOpen)}
                className={`inline-flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  location.pathname.startsWith('/category')
                    ? 'text-teal-600 bg-teal-50 font-semibold'
                    : 'text-surface-text hover:text-navy-700 hover:bg-slate-100'
                }`}
              >
                <span>Job Categories</span>
                <ChevronDown className="w-4 h-4" />
              </button>

              {categoriesOpen && (
                <div className="absolute left-0 top-full pt-1 w-56 z-50">
                  <div className="bg-white rounded-xl border border-slate-200 shadow-xl py-2">
                    {categoryLinks.map((cat) => (
                      <Link
                        key={cat.path}
                        to={cat.path}
                        onClick={() => setCategoriesOpen(false)}
                        className={`block px-4 py-2 text-xs font-semibold transition-colors ${
                          isActive(cat.path)
                            ? 'text-teal-700 bg-teal-50'
                            : 'text-slate-700 hover:bg-slate-50 hover:text-teal-600'
                        }`}
                      >
                        {cat.label}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {navLinks.slice(2).map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive(link.path)
                    ? 'text-teal-600 bg-teal-50 font-semibold'
                    : 'text-surface-text hover:text-navy-700 hover:bg-slate-100'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right Action */}
          <div className="hidden sm:flex items-center gap-3">
            <Link
              to="/latest-jobs/"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-teal-500 text-white hover:bg-teal-600 transition-all shadow-sm hover:shadow"
            >
              <Search className="w-4 h-4" />
              Explore Jobs
            </Link>
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center lg:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-600 hover:text-navy-700 hover:bg-slate-100 focus:outline-none"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu dropdown */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 pt-2 pb-6 space-y-1 shadow-lg max-h-[85vh] overflow-y-auto">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              onClick={() => setMobileMenuOpen(false)}
              className={`block px-3 py-2.5 rounded-lg text-base font-medium ${
                isActive(link.path)
                  ? 'text-teal-600 bg-teal-50 font-semibold'
                  : 'text-surface-text hover:bg-slate-50'
              }`}
            >
              {link.label}
            </Link>
          ))}

          <div className="pt-2 pb-1 px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Categories
          </div>
          <div className="grid grid-cols-2 gap-1 px-1">
            {categoryLinks.map((cat) => (
              <Link
                key={cat.path}
                to={cat.path}
                onClick={() => setMobileMenuOpen(false)}
                className="px-2.5 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-teal-600"
              >
                {cat.label}
              </Link>
            ))}
          </div>

          <div className="pt-4 border-t border-slate-100 flex flex-col gap-2">
            <Link
              to="/latest-jobs/"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full text-center py-2.5 px-4 rounded-lg bg-teal-500 text-white font-semibold text-sm hover:bg-teal-600"
            >
              Explore All Jobs
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
