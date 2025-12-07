
import React, { useState } from 'react';
import { authService } from '../services/authService';
import { UserRole } from '../types';
import { Lock, Mail, User, UserCircle, Eye, EyeOff, Loader2, ShieldCheck } from 'lucide-react';
import { isFirebaseConfigured } from '../firebase';

interface AuthProps {
  onLoginSuccess: () => void;
}

export const Auth: React.FC<AuthProps> = ({ onLoginSuccess }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'TECHNICIAN' as UserRole,
    username: ''
  });
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setIsLoading(true);

    // Firebase Config Kontrolü
    if (!isFirebaseConfigured()) {
        setError('Firebase bağlantı ayarları yapılmamış! Lütfen "firebase.ts" dosyasını düzenleyin.');
        setIsLoading(false);
        return;
    }

    try {
        if (isLogin) {
          const result = await authService.login(formData.email, formData.password);
          if (result.success) {
            onLoginSuccess();
          } else {
            setError(result.message || 'Giriş başarısız.');
          }
        } else {
          const result = await authService.register(
            formData.name, 
            formData.email, 
            formData.password, 
            formData.role, 
            formData.username
          );
          if (result.success) {
            setSuccess(result.message || 'Kayıt başarılı.');
            setTimeout(() => {
                setIsLogin(true);
                setSuccess(null);
            }, 2000);
          } else {
            setError(result.message || 'Kayıt başarısız.');
          }
        }
    } catch (err: any) {
        setError('Beklenmedik bir hata oluştu: ' + err.message);
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 px-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden animate-fade-in-up">
        
        {/* Header Section - Mavi Alan */}
        <div className="bg-blue-600 p-8 text-center">
            <div className="bg-white/20 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
                <ShieldCheck className="w-9 h-9 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight">Akkaya Soft</h1>
            <p className="text-blue-100 text-sm mt-1">Teknik Servis Yönetim Paneli</p>
        </div>

        <div className="p-8">
            {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded-xl text-sm mb-4 border border-red-100 flex items-start gap-2">
                <span className="mt-0.5">⚠️</span>
                <span>{error}</span>
            </div>
            )}
            
            {success && (
            <div className="bg-green-50 text-green-600 p-3 rounded-xl text-sm mb-4 border border-green-100">
                {success}
            </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
                <>
                <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1 ml-1">Ad Soyad</label>
                    <div className="relative">
                    <User className="w-5 h-5 text-gray-400 absolute left-3 top-3" />
                    <input
                        type="text"
                        name="name"
                        required
                        value={formData.name}
                        onChange={handleChange}
                        className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-gray-900 placeholder-gray-400"
                        placeholder="Adınız Soyadınız"
                    />
                    </div>
                </div>

                <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1 ml-1">Kullanıcı Adı</label>
                    <div className="relative">
                    <UserCircle className="w-5 h-5 text-gray-400 absolute left-3 top-3" />
                    <input
                        type="text"
                        name="username"
                        required
                        value={formData.username}
                        onChange={handleChange}
                        className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-gray-900 placeholder-gray-400"
                        placeholder="kullaniciadi"
                    />
                    </div>
                </div>
                </>
            )}

            <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1 ml-1">E-posta Adresi</label>
                <div className="relative">
                <Mail className="w-5 h-5 text-gray-400 absolute left-3 top-3" />
                <input
                    type="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-gray-900 placeholder-gray-400"
                    placeholder="ornek@sirket.com"
                />
                </div>
            </div>

            <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1 ml-1">Şifre</label>
                <div className="relative">
                <Lock className="w-5 h-5 text-gray-400 absolute left-3 top-3" />
                <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    required
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full pl-10 pr-12 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-gray-900 placeholder-gray-400"
                    placeholder="••••••"
                />
                <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3 text-gray-400 hover:text-gray-600 focus:outline-none"
                >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
                </div>
            </div>

            <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-blue-600 text-white py-3.5 rounded-xl font-bold text-lg hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-500/30 transition-all transform active:scale-[0.98] mt-4 flex justify-center items-center"
            >
                {isLoading ? <Loader2 className="animate-spin w-6 h-6" /> : (isLogin ? 'Giriş Yap' : 'Kayıt Ol')}
            </button>
            </form>

            <div className="mt-6 text-center">
            <button
                onClick={() => {
                setIsLogin(!isLogin);
                setError(null);
                setSuccess(null);
                setShowPassword(false);
                }}
                className="text-sm text-blue-600 hover:text-blue-800 font-semibold"
            >
                {isLogin ? 'Hesabınız yok mu? Kayıt Olun' : 'Zaten hesabınız var mı? Giriş Yapın'}
            </button>
            </div>

            {/* İstenilen Uyarı Mesajı */}
            <div className="mt-8 text-center">
                <p className="text-xs text-gray-400 font-medium">
                   Not: Firebase Config ayarlarınızı yapmayı unutmayın.
                </p>
            </div>
        </div>
      </div>
    </div>
  );
};
