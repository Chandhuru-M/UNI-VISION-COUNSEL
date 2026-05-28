import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-white pt-12 pb-8 mt-20">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <h3 className="font-bold text-2xl text-white mb-4">Univision Counsel</h3>
          <p className="text-gray-400">Making quality education accessible to every student at an affordable cost, and in many cases, completely free of charge.</p>
        </div>
        <div>
          <h4 className="font-semibold text-lg mb-4">Quick Links</h4>
          <ul className="space-y-2">
            <li><Link href="#courses" className="text-gray-400 hover:text-white">Courses</Link></li>
            <li><Link href="/about" className="text-gray-400 hover:text-white">About Us</Link></li>
            <li><Link href="#careers" className="text-gray-400 hover:text-white">Careers</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold text-lg mb-4">Support</h4>
          <ul className="space-y-2">
            <li><Link href="#faq" className="text-gray-400 hover:text-white">FAQ</Link></li>
            <li><Link href="/support" className="text-gray-400 hover:text-white">Contact Us</Link></li>
            <li><Link href="#help" className="text-gray-400 hover:text-white">Help Center</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold text-lg mb-4">Legal</h4>
          <ul className="space-y-2">
            <li><Link href="#privacy" className="text-gray-400 hover:text-white">Privacy Policy</Link></li>
            <li><Link href="#terms" className="text-gray-400 hover:text-white">Terms of Service</Link></li>
          </ul>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-6 mt-12 pt-8 border-t border-gray-800 text-center text-gray-400">
        <p>&copy; {new Date().getFullYear()} Univision Counsel. All rights reserved.</p>
      </div>
    </footer>
  );
}
