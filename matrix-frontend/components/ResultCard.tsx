'use client';

import React from 'react';
import { AlertCircle, CheckCircle } from 'lucide-react';

interface ResultCardProps {
  title: string;
  success: boolean;
  processingTime?: number;
  children: React.ReactNode;
}

export const ResultCard: React.FC<ResultCardProps> = ({ 
  title, 
  success, 
  processingTime,
  children 
}) => {
  return (
    <div className={`border rounded-lg overflow-hidden ${success ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}`}>
      <div className={`flex items-center gap-2 p-4 ${success ? 'bg-green-100' : 'bg-red-100'}`}>
        {success ? (
          <CheckCircle className="w-5 h-5 text-green-600" />
        ) : (
          <AlertCircle className="w-5 h-5 text-red-600" />
        )}
        <h3 className={`font-semibold ${success ? 'text-green-900' : 'text-red-900'}`}>
          {title}
        </h3>
        {processingTime !== undefined && (
          <span className="ml-auto text-xs text-gray-600">
            {processingTime}ms
          </span>
        )}
      </div>

      <div className="p-4 space-y-4">
        {children}
      </div>
    </div>
  );
};
