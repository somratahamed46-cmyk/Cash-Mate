import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, ArrowLeft } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  closeAction?: 'close' | 'back'; // 'close' shows X on right, 'back' shows ArrowLeft on left
}

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children, closeAction = 'close' }) => {
  const [show, setShow] = useState(isOpen);

  useEffect(() => {
    if (isOpen) {
        setShow(true);
        // Lock body scroll
        document.body.style.overflow = 'hidden';
    } else {
        const timer = setTimeout(() => setShow(false), 300); // Wait for animation
        document.body.style.overflow = '';
        return () => clearTimeout(timer);
    }
  }, [isOpen]);

  // Cleanup on unmount
  useEffect(() => {
      return () => { document.body.style.overflow = ''; };
  }, []);

  if (!show) return null;

  return createPortal(
    <div className={`fixed inset-0 z-[100] flex items-center justify-center p-4 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0'}`}>
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm" 
        // onClick={onClose} // DISABLED BACKGROUND CLICK
      ></div>
      <div className={`relative bg-white dark:bg-dark-card w-full max-w-md rounded-2xl shadow-2xl p-6 transform transition-transform duration-300 ${isOpen ? 'scale-100' : 'scale-95'} max-h-[85vh] flex flex-col`}>
        
        {/* Header Logic */}
        <div className={`flex items-center mb-4 shrink-0 ${closeAction === 'back' ? 'justify-start gap-3' : 'justify-between'}`}>
          {closeAction === 'back' && (
             <button 
                onClick={onClose} 
                className="p-1.5 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 dark:bg-gray-700 dark:hover:bg-gray-600 dark:text-gray-300 transition-colors"
             >
                <ArrowLeft size={20} />
             </button>
          )}
          
          <h3 className="text-xl font-bold text-gray-800 dark:text-white flex-1">{title}</h3>
          
          {closeAction === 'close' && (
             <button 
                onClick={onClose} 
                className="p-1.5 rounded-full bg-red-50 hover:bg-red-100 text-red-500 transition-colors"
             >
                <X size={20} />
             </button>
          )}
        </div>

        <div className="overflow-y-auto no-scrollbar flex-1">
            {children}
        </div>
      </div>
    </div>,
    document.body
  );
};

export default Modal;