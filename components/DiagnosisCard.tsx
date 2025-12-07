import React from 'react';
import { DiagnosisResult } from '../types';
import { AlertTriangle, CheckCircle2, Thermometer, Zap, AlertOctagon } from 'lucide-react';

interface DiagnosisCardProps {
  data: DiagnosisResult;
}

export const DiagnosisCard: React.FC<DiagnosisCardProps> = ({ data }) => {
  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'LOW': return 'bg-green-100 text-green-800 border-green-200';
      case 'MEDIUM': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'HIGH': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'CRITICAL': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden animate-fade-in-up">
      {/* Header */}
      <div className="bg-gray-50 px-6 py-4 border-b border-gray-100 flex justify-between items-start">
        <div>
          <h2 className="text-xl font-bold text-gray-900">{data.title}</h2>
          <p className="text-gray-500 text-sm mt-1">Teknik Analiz Raporu</p>
        </div>
        <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getSeverityColor(data.severity)}`}>
          {data.severity === 'CRITICAL' ? 'KRİTİK' : 
           data.severity === 'HIGH' ? 'YÜKSEK' : 
           data.severity === 'MEDIUM' ? 'ORTA' : 'DÜŞÜK'} ÖNCELİK
        </span>
      </div>

      <div className="p-6 space-y-6">
        {/* Description */}
        <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
            <h3 className="text-blue-900 font-semibold flex items-center mb-2">
                <Thermometer className="w-5 h-5 mr-2" />
                Arıza Tanımı
            </h3>
            <p className="text-blue-800 text-sm leading-relaxed">{data.description}</p>
        </div>

        {/* Possible Causes */}
        <div>
            <h3 className="text-gray-900 font-semibold flex items-center mb-3">
                <Zap className="w-5 h-5 mr-2 text-yellow-500" />
                Olası Sebepler
            </h3>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {data.possibleCauses.map((cause, idx) => (
                    <li key={idx} className="flex items-center text-sm text-gray-600 bg-gray-50 px-3 py-2 rounded-lg">
                        <span className="w-2 h-2 bg-yellow-400 rounded-full mr-2"></span>
                        {cause}
                    </li>
                ))}
            </ul>
        </div>

        {/* Steps */}
        <div>
            <h3 className="text-gray-900 font-semibold flex items-center mb-4">
                <CheckCircle2 className="w-5 h-5 mr-2 text-green-600" />
                Müdahale Adımları
            </h3>
            <div className="space-y-4">
                {data.repairSteps.map((step, idx) => (
                    <div key={idx} className="flex group">
                        <div className="flex-shrink-0 mr-4 flex flex-col items-center">
                            <div className="w-8 h-8 rounded-full bg-green-100 text-green-700 flex items-center justify-center font-bold text-sm border-2 border-green-200 group-hover:bg-green-600 group-hover:text-white transition-colors">
                                {idx + 1}
                            </div>
                            {idx !== data.repairSteps.length - 1 && (
                                <div className="h-full w-0.5 bg-gray-200 my-1"></div>
                            )}
                        </div>
                        <div className="bg-gray-50 hover:bg-white border border-gray-100 hover:border-green-200 p-3 rounded-lg w-full transition-all shadow-sm hover:shadow-md">
                            <p className="text-gray-700 text-sm">{step}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>

        {/* Safety Warning */}
        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-r-lg">
            <div className="flex">
                <div className="flex-shrink-0">
                    <AlertOctagon className="h-5 w-5 text-red-500" aria-hidden="true" />
                </div>
                <div className="ml-3">
                    <h3 className="text-sm font-medium text-red-800">Güvenlik Uyarısı</h3>
                    <div className="mt-2 text-sm text-red-700">
                        <p>{data.safetyWarning}</p>
                    </div>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};