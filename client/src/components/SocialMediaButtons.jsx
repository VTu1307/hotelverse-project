import { Facebook } from "lucide-react";

export function SocialMediaButtons() {
  return (
    <div className="fixed right-6 bottom-20 flex flex-col gap-4 z-40">
      {/* Facebook Button */}
      <a
        href="https://www.facebook.com/tran.van.tu.529785"
        target="_blank"
        rel="noopener noreferrer"
        className="w-14 h-14 bg-blue-600 rounded-full flex items-center justify-center text-white shadow-lg hover:bg-blue-700 hover:shadow-xl transition-all duration-300 hover:scale-110 group"
        title="Truy cập Facebook"
      >
        <Facebook className="w-7 h-7" />
      </a>

      {/* Zalo Button */}
      <a
        href="Http://zaloapp.com/qr/p/cmsyivxuf137"
        target="_blank"
        rel="noopener noreferrer"
        className="w-14 h-14 bg-blue-400 rounded-full flex items-center justify-center text-white shadow-lg hover:bg-blue-500 hover:shadow-xl transition-all duration-300 hover:scale-110"
        title="Truy cập Zalo"
      >
        <svg
          className="w-7 h-7"
          viewBox="0 0 24 24"
          fill="currentColor"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M12 0C5.37 0 0 4.77 0 10.67c0 3.09 1.27 5.95 3.53 8.07V24l4.86-3.27c1.44.39 2.96.6 4.61.6 6.63 0 12-4.77 12-10.66C24 4.77 18.63 0 12 0z" />
        </svg>
      </a>
    </div>
  );
}
