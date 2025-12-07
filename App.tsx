
import React, { useState, useEffect } from 'react';
import { DiagnosisCard } from './components/DiagnosisCard';
import { diagnoseError } from './services/geminiService';
import { DiagnosisResult, SearchFormData, HistoryItem, User, ApplianceCategory } from './types';
import { Search, Loader2, RefreshCw, ChevronRight, History, Trash2, Clock, ArrowDownUp, LayoutGrid, X, AlertTriangle, Lock, Fan, Snowflake, Waves, Droplets, Flame, ChefHat, Tv, Menu, AlertOctagon, Lightbulb, Hash, ShieldCheck, PhoneCall, UserCircle, Save } from 'lucide-react';
import { authService } from './services/authService';
import { Auth } from './components/Auth';
import { AdminPanel } from './components/AdminPanel';
import { Sidebar } from './components/Sidebar';
import { BRAND_DATA, APPLIANCE_TYPES, APPLIANCE_LABELS } from './data/appData';
import { HeroHeader } from './components/HeroHeader';

const App: React.FC = () => {
  // Auth State
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  
  // App View State
  const [currentView, setCurrentView] = useState<'DIAGNOSIS' | 'ADMIN'>('DIAGNOSIS');
  const [activeCategory, setActiveCategory] = useState<ApplianceCategory>('AC');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Form & Diagnosis State
  const [inputMode, setInputMode] = useState<'CODE' | 'LED'>('CODE'); 
  const [formData, setFormData] = useState<SearchFormData>({
    brand: '',
    model: '',
    type: '',
    errorCode: '',
    isLedDiagnosis: false,
    ledOperationBlinks: '',
    ledTimerBlinks: '',
    ledEconomyBlinks: ''
  });
  
  const [result, setResult] = useState<DiagnosisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest' | 'brand'>('newest');

  // Modal State for Brand Selection
  const [showBrandModal, setShowBrandModal] = useState(false);
  const [brandSearch, setBrandSearch] = useState('');

  // Modal State for Access Denied
  const [showAccessDeniedModal, setShowAccessDeniedModal] = useState(false);

  // Modal State for Profile
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [profileForm, setProfileForm] = useState<Partial<User>>({});

  // Initial Auth Check with Firebase Listener
  useEffect(() => {
    const unsubscribe = authService.init((user) => {
        setCurrentUser(user);
        if (user) {
            // Yetkisi varsa ilk kategoriyi seç
            if (user.permissions && user.permissions.length > 0) {
                // Eğer mevcut aktif kategori yetkilerde yoksa, ilkiyle değiştir
                if (!user.permissions.includes(activeCategory)) {
                    setActiveCategory(user.permissions[0]);
                }
            }
        }
        setAuthLoading(false);
    });

    // Cleanup subscription
    return () => unsubscribe();
  }, []); // Remove dependencies to run only once on mount

  // Load history from LocalStorage (History is still local to device for now for simplicity, or could move to Firestore too)
  useEffect(() => {
    if (currentUser) {
        const savedHistory = localStorage.getItem(`klima_asistan_history_${currentUser.id}`);
        if (savedHistory) {
          try {
            setHistory(JSON.parse(savedHistory));
          } catch (e) {
            console.error('Failed to parse history', e);
          }
        }
    }
  }, [currentUser]);

  const handleCategoryChange = (cat: ApplianceCategory) => {
      setActiveCategory(cat);
      setCurrentView('DIAGNOSIS');
      handleReset(); 
      setIsMobileMenuOpen(false); 
      setInputMode('CODE'); 
  };

  const handleViewChange = (view: 'DIAGNOSIS' | 'ADMIN') => {
      if (view === 'ADMIN' && currentUser?.role !== 'ADMIN') {
          setShowAccessDeniedModal(true);
          return;
      }
      setCurrentView(view);
      setIsMobileMenuOpen(false);
  };

  const saveToHistory = (data: SearchFormData, diagnosis: DiagnosisResult) => {
    if (!currentUser) return;
    const newItem: HistoryItem = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      formData: { ...data },
      category: activeCategory,
      result: diagnosis,
      timestamp: Date.now()
    };

    const updatedHistory = [newItem, ...history].slice(50);
    setHistory(updatedHistory);
    localStorage.setItem(`klima_asistan_history_${currentUser.id}`, JSON.stringify(updatedHistory));
  };

  const clearHistory = () => {
    if (!currentUser) return;
    if (window.confirm('Tüm arama geçmişini silmek istediğinize emin misiniz?')) {
      setHistory([]);
      localStorage.removeItem(`klima_asistan_history_${currentUser.id}`);
    }
  };

  const restoreHistoryItem = (item: HistoryItem) => {
    if (currentUser?.role !== 'ADMIN' && !currentUser?.permissions.includes(item.category)) {
        setShowAccessDeniedModal(true);
        return;
    }
    setActiveCategory(item.category);
    setCurrentView('DIAGNOSIS');
    setFormData(item.formData);
    if (item.formData.isLedDiagnosis) {
        setInputMode('LED');
    } else {
        setInputMode('CODE');
    }
    setResult(item.result);
    setError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleBrandSelect = (brandName: string) => {
    setFormData(prev => ({ ...prev, brand: brandName, model: '' }));
    setShowBrandModal(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.brand) {
        setError('Lütfen bir marka seçin.');
        return;
    }

    if (inputMode === 'CODE' && !formData.errorCode) {
      setError('Lütfen Hata Kodu alanını doldurun.');
      return;
    }

    if (inputMode === 'LED') {
        if (!formData.ledOperationBlinks && !formData.ledTimerBlinks) {
            setError('Lütfen en az bir LED (Operation veya Timer) yanıp sönme sayısı girin.');
            return;
        }
    }

    // Check Limits
    if (currentUser && currentUser.role !== 'ADMIN') {
        if ((currentUser.queryUsage || 0) >= (currentUser.queryLimit || 2)) {
            setError('Günlük sorgulama limitiniz doldu. Lütfen yönetici ile iletişime geçin.');
            return;
        }
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      let errorCodeFinal = formData.errorCode;
      if (inputMode === 'LED') {
          const parts = [];
          if (formData.ledOperationBlinks) parts.push(`Operation: ${formData.ledOperationBlinks} defa`);
          if (formData.ledTimerBlinks) parts.push(`Timer: ${formData.ledTimerBlinks} defa`);
          if (formData.ledEconomyBlinks) parts.push(`Economy/Defrost: ${formData.ledEconomyBlinks} defa`);
          errorCodeFinal = `[LED GÖSTERGE ANALİZİ] ${parts.join(', ')}`;
      }

      const diagnosis = await diagnoseError(
        activeCategory,
        formData.brand,
        formData.model,
        formData.type,
        errorCodeFinal
      );

      setResult(diagnosis);
      saveToHistory({ ...formData, errorCode: errorCodeFinal, isLedDiagnosis: inputMode === 'LED' }, diagnosis);

      // Increment Usage (Async)
      if (currentUser && currentUser.role !== 'ADMIN') {
          await authService.incrementQueryUsage(currentUser.id);
      }
      
      // Global Log (Async)
      if (currentUser) {
          await authService.logGlobalQuery(currentUser, activeCategory, { ...formData, errorCode: errorCodeFinal, isLedDiagnosis: inputMode === 'LED' });
      }

    } catch (err: any) {
      setError(err.message || 'Bir hata oluştu. Lütfen tekrar deneyin.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFormData({
      brand: '',
      model: '',
      type: '',
      errorCode: '',
      isLedDiagnosis: false,
      ledOperationBlinks: '',
      ledTimerBlinks: '',
      ledEconomyBlinks: ''
    });
    setResult(null);
    setError(null);
    setInputMode('CODE');
  };
  
  // Profile Logic
  const handleOpenProfile = () => {
      if(currentUser) {
          setProfileForm({...currentUser});
          setShowProfileModal(true);
      }
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
      e.preventDefault();
      if(!currentUser) return;

      const safeUpdates = {
          name: profileForm.name,
          username: profileForm.username,
          email: profileForm.email,
          // Note: Password update is handled differently in Firebase, handled by service mostly or ignored here
      };
      
      await authService.updateUserDetails(currentUser.id, safeUpdates);
      setShowProfileModal(false);
  }

  if (authLoading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-blue-600" /></div>;

  if (!currentUser) {
    return (
        <div className="min-h-screen bg-gray-50 p-4">
             <Auth onLoginSuccess={() => {
                 // Login success is handled by onAuthStateChanged in useEffect
             }} />
        </div>
    );
  }

  // --- RENDER HELPERS ---
  const currentBrands = BRAND_DATA[activeCategory] || [];
  const popularBrands = currentBrands.slice(0, 6);
  const filteredBrands = currentBrands.filter(b => {
      const search = brandSearch.toLowerCase();
      return b.name.toLowerCase().includes(search) || 
             b.models.some(m => m.toLowerCase().includes(search));
  });
  const selectedBrandData = currentBrands.find(b => b.name === formData.brand);
  const availableModels = selectedBrandData ? selectedBrandData.models : [];

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar 
        user={currentUser}
        activeCategory={activeCategory}
        currentView={currentView}
        onCategoryChange={handleCategoryChange}
        onViewChange={handleViewChange}
        onLogout={() => { authService.logout(); }}
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        onAccessDenied={() => setShowAccessDeniedModal(true)}
        onOpenProfile={handleOpenProfile}
      />

      <div className="flex-1 md:ml-64 transition-all duration-300">
        {/* Mobile Header */}
        <div className="md:hidden bg-white p-4 flex justify-between items-center shadow-sm sticky top-0 z-20">
            <div className="font-bold text-gray-800 flex items-center gap-2">
                <ShieldCheck className="w-6 h-6 text-blue-600" />
                Akkaya Soft
            </div>
            <button onClick={() => setIsMobileMenuOpen(true)} className="p-2 text-gray-600">
                <Menu className="w-6 h-6" />
            </button>
        </div>

        <main className="p-4 md:p-8 max-w-5xl mx-auto">
            {currentView === 'ADMIN' && currentUser.role === 'ADMIN' ? (
                <AdminPanel />
            ) : (
                <div className="space-y-6">
                    {/* Header Section */}
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div>
                            <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                                {APPLIANCE_LABELS[activeCategory]} Asistanı
                            </h2>
                            <p className="text-gray-500 text-sm">Arıza tespiti ve çözüm önerileri için bilgileri girin.</p>
                        </div>
                        <div className="hidden md:block bg-white px-4 py-2 rounded-full shadow-sm text-sm font-medium text-blue-600 border border-blue-100">
                             Kalan Sorgu Hakkı: <span className="font-bold text-lg">{currentUser.queryLimit !== undefined ? (currentUser.queryLimit - (currentUser.queryUsage || 0)) : 'Limitsiz'}</span>
                        </div>
                    </div>

                    <HeroHeader />

                    <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
                        <div className="p-6 md:p-8">
                            <form onSubmit={handleSubmit} className="space-y-6">
                                {/* Type Selection */}
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Cihaz Tipi</label>
                                    <select
                                        name="type"
                                        value={formData.type}
                                        onChange={handleInputChange}
                                        className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all text-gray-900"
                                    >
                                        <option value="">Seçiniz...</option>
                                        {APPLIANCE_TYPES[activeCategory]?.map(t => (
                                            <option key={t} value={t}>{t}</option>
                                        ))}
                                    </select>
                                </div>

                                {/* Brand Selection */}
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Marka</label>
                                    <div 
                                        onClick={() => setShowBrandModal(true)}
                                        className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl cursor-pointer hover:bg-gray-100 transition-colors flex justify-between items-center group"
                                    >
                                        <span className={formData.brand ? 'text-gray-900 font-medium' : 'text-gray-400'}>
                                            {formData.brand || 'Marka Seçin...'}
                                        </span>
                                        <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-blue-500 transition-colors" />
                                    </div>
                                </div>

                                {/* Model Input */}
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Model</label>
                                    <input
                                        type="text"
                                        name="model"
                                        list="model-options"
                                        value={formData.model}
                                        onChange={handleInputChange}
                                        placeholder="Model seçin veya yazın..."
                                        className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all text-gray-900"
                                    />
                                    <datalist id="model-options">
                                        {availableModels.map(model => (
                                            <option key={model} value={model} />
                                        ))}
                                    </datalist>
                                </div>

                                {/* Input Mode Toggle */}
                                <div className="bg-gray-50 p-1 rounded-xl flex">
                                    <button
                                        type="button"
                                        onClick={() => setInputMode('CODE')}
                                        className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2 ${inputMode === 'CODE' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                                    >
                                        <Hash className="w-4 h-4" />
                                        Hata Kodu
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setInputMode('LED')}
                                        className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2 ${inputMode === 'LED' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                                    >
                                        <Lightbulb className="w-4 h-4" />
                                        LED Gösterge
                                    </button>
                                </div>

                                {inputMode === 'CODE' ? (
                                    <div className="animate-fade-in">
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">Hata Kodu</label>
                                        <div className="relative">
                                            <input
                                                type="text"
                                                name="errorCode"
                                                value={formData.errorCode}
                                                onChange={handleInputChange}
                                                placeholder="Örn: E4, F1, U0..."
                                                className="w-full p-4 pl-4 text-lg font-mono bg-white border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all text-gray-900"
                                            />
                                        </div>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fade-in">
                                        <div>
                                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Operation / Power LED</label>
                                            <input
                                                type="number"
                                                name="ledOperationBlinks"
                                                value={formData.ledOperationBlinks}
                                                onChange={handleInputChange}
                                                placeholder="Kaç kere yanıp sönüyor?"
                                                className="w-full p-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-gray-900"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Timer LED</label>
                                            <input
                                                type="number"
                                                name="ledTimerBlinks"
                                                value={formData.ledTimerBlinks}
                                                onChange={handleInputChange}
                                                placeholder="Kaç kere yanıp sönüyor?"
                                                className="w-full p-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-gray-900"
                                            />
                                        </div>
                                    </div>
                                )}

                                {error && (
                                    <div className="bg-red-50 text-red-600 p-4 rounded-xl flex items-center gap-3 animate-shake">
                                        <AlertTriangle className="w-5 h-5 flex-shrink-0" />
                                        <p className="text-sm font-medium">{error}</p>
                                    </div>
                                )}

                                <div className="flex gap-4 pt-2">
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 text-white p-4 rounded-xl font-bold text-lg hover:shadow-lg hover:shadow-blue-500/30 transition-all flex items-center justify-center gap-3 disabled:opacity-70 disabled:cursor-not-allowed transform active:scale-[0.98]"
                                    >
                                        {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Search className="w-6 h-6" />}
                                        {loading ? 'Analiz Ediliyor...' : 'Arızayı Analiz Et'}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleReset}
                                        disabled={loading}
                                        className="px-6 bg-gray-100 text-gray-600 rounded-xl font-medium hover:bg-gray-200 transition-colors flex items-center justify-center"
                                    >
                                        <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>

                    {result && (
                        <div id="result-section">
                            <DiagnosisCard data={result} />
                        </div>
                    )}

                    {/* History Section */}
                    {history.length > 0 && (
                        <div className="mt-12">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                                    <History className="w-5 h-5 text-gray-500" />
                                    Son Aramalar (Cihaz Geçmişi)
                                </h3>
                                <button onClick={clearHistory} className="text-red-500 text-sm hover:underline flex items-center gap-1">
                                    <Trash2 className="w-4 h-4" /> Temizle
                                </button>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {history.map(item => (
                                    <div 
                                        key={item.id} 
                                        onClick={() => restoreHistoryItem(item)}
                                        className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-all cursor-pointer group"
                                    >
                                        <div className="flex justify-between items-start mb-2">
                                            <span className="text-xs font-bold bg-blue-50 text-blue-600 px-2 py-1 rounded">
                                                {item.formData.brand}
                                            </span>
                                            <span className="text-[10px] text-gray-400 flex items-center gap-1">
                                                <Clock className="w-3 h-3" />
                                                {new Date(item.timestamp).toLocaleDateString('tr-TR')}
                                            </span>
                                        </div>
                                        <div className="font-bold text-gray-800 mb-1 line-clamp-1">
                                            {item.formData.isLedDiagnosis ? `LED Arızası` : `${item.formData.errorCode} Hatası`}
                                        </div>
                                        <p className="text-xs text-gray-500 line-clamp-2">{item.result.title}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </main>
      </div>

      {showAccessDeniedModal && (
          <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-md animate-fade-in">
              <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden animate-bounce-in relative">
                  <div className="p-8 flex flex-col items-center text-center">
                      <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
                          <Lock className="w-8 h-8 text-red-600" />
                      </div>
                      <h3 className="text-2xl font-bold text-gray-900 mb-2">Erişim Engellendi</h3>
                      <p className="text-gray-600 mb-6">
                          Bu bölüme erişim yetkiniz bulunmamaktadır. Erişim açtırmak için lütfen yönetici ile iletişime geçin.
                      </p>
                      
                      <div className="w-full bg-gray-50 p-4 rounded-xl border border-gray-100 flex flex-col items-center gap-2 mb-6">
                          <span className="text-xs font-bold text-gray-500 uppercase tracking-wide">Yönetici İletişim</span>
                          <a href="tel:+905425757098" className="text-xl font-bold text-blue-600 flex items-center gap-2 hover:text-blue-700 transition-colors">
                              <PhoneCall className="w-5 h-5" />
                              +90 (542) 575 70-98
                          </a>
                      </div>

                      <button 
                          onClick={() => setShowAccessDeniedModal(false)}
                          className="w-full bg-gray-900 text-white font-bold py-3 rounded-xl hover:bg-gray-800 transition-colors"
                      >
                          Anlaşıldı, Kapat
                      </button>
                  </div>
              </div>
          </div>
      )}

      {showProfileModal && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-md animate-fade-in">
              <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-fade-in">
                  <div className="bg-gray-900 px-6 py-4 flex justify-between items-center text-white">
                      <h3 className="font-bold text-lg flex items-center gap-2">
                          <UserCircle className="w-5 h-5" />
                          Profilim
                      </h3>
                      <button onClick={() => setShowProfileModal(false)} className="hover:bg-gray-800 p-1 rounded-full"><X className="w-5 h-5" /></button>
                  </div>
                  
                  <div className="p-6">
                      <form onSubmit={handleSaveProfile} className="space-y-4">
                          <div>
                              <label className="text-xs font-semibold text-gray-500 uppercase">Ad Soyad</label>
                              <input 
                                  required 
                                  type="text" 
                                  value={profileForm.name || ''} 
                                  onChange={e => setProfileForm({...profileForm, name: e.target.value})} 
                                  className="w-full mt-1 p-2 border border-gray-300 rounded-lg outline-none focus:border-blue-500 text-gray-900" 
                              />
                          </div>
                          <div>
                                <label className="text-xs font-semibold text-gray-500 uppercase">Kullanıcı Adı</label>
                                <input 
                                    required 
                                    type="text" 
                                    value={profileForm.username || ''} 
                                    onChange={e => setProfileForm({...profileForm, username: e.target.value})} 
                                    className="w-full mt-1 p-2 border border-gray-300 rounded-lg outline-none focus:border-blue-500 text-gray-900" 
                                />
                          </div>
                          <div>
                              <label className="text-xs font-semibold text-gray-500 uppercase">E-posta</label>
                              <input 
                                  required 
                                  type="email" 
                                  value={profileForm.email || ''} 
                                  onChange={e => setProfileForm({...profileForm, email: e.target.value})} 
                                  className="w-full mt-1 p-2 border border-gray-300 rounded-lg outline-none focus:border-blue-500 text-gray-900" 
                              />
                          </div>
                          
                          <div className="bg-yellow-50 p-3 rounded-lg border border-yellow-100 text-yellow-800 text-xs mt-4">
                              <p className="font-bold flex items-center gap-1 mb-1"><Lock className="w-3 h-3"/> Şifre Değişikliği</p>
                              <p>Şifrenizi güncellemek için lütfen giriş ekranındaki "Şifremi Unuttum" (Firebase) özelliğini kullanın veya yöneticinizle iletişime geçin.</p>
                          </div>

                          <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl mt-2 transition-colors flex items-center justify-center gap-2">
                              <Save className="w-4 h-4" />
                              Değişiklikleri Kaydet
                          </button>
                      </form>
                  </div>
              </div>
          </div>
      )}

      {showBrandModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-md animate-fade-in">
            <div className="bg-white rounded-2xl w-full max-w-2xl h-[80vh] flex flex-col shadow-2xl overflow-hidden">
                <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-white z-10">
                    <h3 className="font-bold text-lg text-gray-800">Marka Seçimi</h3>
                    <button 
                        onClick={() => setShowBrandModal(false)}
                        className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                    >
                        <X className="w-6 h-6 text-gray-500" />
                    </button>
                </div>

                <div className="p-4 bg-gray-50 border-b border-gray-100">
                    <div className="relative">
                        <Search className="absolute left-4 top-3.5 text-gray-400 w-5 h-5" />
                        <input 
                            autoFocus
                            type="text"
                            placeholder={`${APPLIANCE_LABELS[activeCategory]} markası veya modeli ara...`}
                            value={brandSearch}
                            onChange={(e) => setBrandSearch(e.target.value)}
                            className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm text-base text-gray-900"
                        />
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
                    {brandSearch ? (
                        <div className="space-y-2">
                             <p className="text-xs font-semibold text-gray-400 uppercase mb-2">Arama Sonuçları</p>
                             {filteredBrands.length > 0 ? (
                                 filteredBrands.map(brand => (
                                     <button
                                         key={brand.name}
                                         onClick={() => handleBrandSelect(brand.name)}
                                         className="w-full text-left p-4 rounded-xl border border-gray-100 hover:border-blue-300 hover:bg-blue-50 transition-all group"
                                     >
                                         <div className="font-bold text-gray-800 group-hover:text-blue-700">{brand.name}</div>
                                         <div className="text-xs text-gray-500 mt-1 truncate">
                                             {brand.models.filter(m => m.toLowerCase().includes(brandSearch.toLowerCase())).join(', ')}
                                         </div>
                                     </button>
                                 ))
                             ) : (
                                 <div className="text-center py-12 text-gray-400">
                                     <p>Sonuç bulunamadı.</p>
                                 </div>
                             )}
                        </div>
                    ) : (
                        <div className="space-y-6">
                            <div>
                                <h4 className="flex items-center gap-2 text-sm font-bold text-gray-800 mb-3">
                                    <Flame className="w-4 h-4 text-orange-500" />
                                    Popüler Markalar
                                </h4>
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                    {popularBrands.map(brand => (
                                        <button
                                            key={brand.name}
                                            onClick={() => handleBrandSelect(brand.name)}
                                            className="p-3 rounded-xl border border-gray-100 bg-gradient-to-br from-white to-gray-50 hover:to-blue-50 hover:border-blue-200 hover:shadow-md transition-all text-center"
                                        >
                                            <span className="font-bold text-gray-700">{brand.name}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <h4 className="flex items-center gap-2 text-sm font-bold text-gray-800 mb-3">
                                    <LayoutGrid className="w-4 h-4 text-blue-500" />
                                    Tüm Markalar (A-Z)
                                </h4>
                                <div className="space-y-1">
                                    {currentBrands.sort((a,b) => a.name.localeCompare(b.name)).map(brand => (
                                        <button
                                            key={brand.name}
                                            onClick={() => handleBrandSelect(brand.name)}
                                            className="w-full text-left px-4 py-3 rounded-lg hover:bg-gray-50 flex justify-between items-center group transition-colors"
                                        >
                                            <span className="text-gray-600 font-medium group-hover:text-blue-600 transition-colors">{brand.name}</span>
                                            <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-blue-400" />
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default App;
