export default function Footer() {
  return (
    <footer className="bg-stone-900 text-stone-400 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-lg font-semibold text-white mb-3">Zanzibar Tours</h3>
            <p className="text-sm leading-relaxed">
              Discover the magic of Zanzibar — pristine beaches, rich culture,
              and unforgettable adventures.
            </p>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">
              Explore
            </h4>
            <ul className="space-y-2 text-sm">
              <li><a href="/places" className="hover:text-amber-400 transition-colors">Places</a></li>
              <li><a href="/tours" className="hover:text-amber-400 transition-colors">Tours</a></li>
              <li><a href="/blog" className="hover:text-amber-400 transition-colors">Blog</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">
              Contact
            </h4>
            <ul className="space-y-2 text-sm">
              <li>info@zanzibartours.com</li>
              <li>+255 123 456 789</li>
              <li>Stone Town, Zanzibar</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-stone-700 mt-8 pt-6 text-center text-xs">
          &copy; {new Date().getFullYear()} Zanzibar Tourism Advertisement System.
        </div>
      </div>
    </footer>
  );
}
