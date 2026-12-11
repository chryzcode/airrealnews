import React from 'react';
import { X, Shield, Globe2, Radio, FileText, Megaphone, CheckCircle2, Tv, MapPin } from 'lucide-react';

export interface InfoModalContent {
  title: string;
  badge: string;
  type: 'bureau' | 'standards' | 'advertising' | 'satellite' | 'policy';
  subtitle?: string;
  body: React.ReactNode;
}

interface InfoModalProps {
  info: InfoModalContent;
  onClose: () => void;
  onOpenCMS?: () => void;
}

export const InfoModal: React.FC<InfoModalProps> = ({ info, onClose, onOpenCMS }) => {
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/85 backdrop-blur-md flex justify-center items-center p-3 sm:p-6 animate-fadeIn">
      <div className="bg-white dark:bg-neutral-900 w-full max-w-2xl rounded-sm overflow-hidden shadow-sm border border-wapo-rule dark:border-neutral-800 flex flex-col max-h-[88vh]">
        
        {/* Modal Header */}
        <div className="bg-wapo-cream dark:bg-neutral-950 px-6 py-4 border-b border-wapo-rule dark:border-neutral-800 flex items-center justify-between text-wapo-ink dark:text-white">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-sm bg-wapo-blue flex items-center justify-center font-headline font-bold text-sm text-white">
              ARN
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="font-headline font-bold text-base tracking-wide text-wapo-ink dark:text-white">
                  {info.title}
                </h3>
                <span className="bg-wapo-blue/10 dark:bg-wapo-blue/20 text-wapo-blue dark:text-wapo-blueLight text-[10px] font-bold px-1.5 py-0.5 rounded-sm border border-wapo-blue/30 dark:border-wapo-blue/40 uppercase">
                  {info.badge}
                </span>
              </div>
              {info.subtitle && (
                <p className="text-[11px] text-wapo-gray dark:text-neutral-400">{info.subtitle}</p>
              )}
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-sm text-wapo-gray dark:text-neutral-400 hover:text-wapo-ink dark:hover:text-white hover:bg-black/5 dark:hover:bg-neutral-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5 text-xs sm:text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed">
          {info.body}
        </div>

        {/* Modal Footer */}
        <div className="bg-wapo-cream dark:bg-neutral-950 px-6 py-3 border-t border-wapo-rule dark:border-neutral-800 flex items-center justify-between text-xs">
          <span className="text-wapo-gray dark:text-neutral-400 text-[11px]">
            Air Real News &bull; Verified Documentation
          </span>

          <div className="flex items-center space-x-3">
            {info.type === 'advertising' && onOpenCMS && (
              <button
                onClick={() => {
                  onClose();
                  onOpenCMS();
                }}
                className="bg-wapo-blue hover:bg-wapo-blueDark text-white px-3 py-1.5 rounded-sm font-bold flex items-center space-x-1"
              >
                <Megaphone className="w-3.5 h-3.5" />
                <span>Launch Ad Campaign</span>
              </button>
            )}

            <button
              onClick={onClose}
              className="px-4 py-1.5 rounded-sm bg-neutral-200 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-300 font-bold"
            >
              Close
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

