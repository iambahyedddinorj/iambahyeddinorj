
import React, { useState, useEffect } from 'react';
import { authService } from '../services/authService';
import { User, ApplianceCategory, UserRole, QueryLog } from '../types';
import { CheckCircle, XCircle, User as UserIcon, Fan, Snowflake, Waves, Droplets, Save, Search, Trash2, Shield, Plus, X, Flame, ChefHat, Tv, Filter, Pencil, ShieldCheck, Activity, Database, Clock, Lock, AlertOctagon, Loader2 } from 'lucide-react';
import { APPLIANCE_LABELS } from '../data/appData';

export const AdminPanel: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'USERS' | 'LOGS'>('USERS');

  const [users, setUsers] = useState<User[]>([]);
  const [logs, setLogs] = useState<QueryLog[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  
  const [editingPermissions, setEditingPermissions] = useState<string | null>(null);
  const [tempPermissions, setTempPermissions] = useState<ApplianceCategory[]>([]);
  const [tempErrorCodes, setTempErrorCodes] = useState<string>('');
  const [tempDeviceTypes, setTempDeviceTypes] = useState<string>('');
  
  const [searchTerm, setSearchTerm] = useState('');
  const [logSearchTerm, setLogSearchTerm] = useState('');
  const [isLoadingData, setIsLoadingData] = useState(false);
  
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [newUser, setNewUser] = useState({
      name: '',
      email: '',
      username: '',
      password: '',
      role: 'TECHNICIAN' as UserRole,
      permissions: ['AC'] as ApplianceCategory[],
      queryLimit: 2
  });
  const [addUserMessage, setAddUserMessage] = useState<{type: 'success'|'error', text: string} | null>(null);

  const [showEditUserModal, setShowEditUserModal] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  
  useEffect(() => {
    const user = authService.getCurrentUser();
    setCurrentUser(user);
    
    // Subscribe to Realtime Updates
    const unsubscribeUsers = authService.subscribeToAllUsers((updatedUsers) => {
        setUsers(updatedUsers);
    });

    return () => {
        unsubscribeUsers();
    };
  }, []);

  useEffect(() => {
      if (activeTab === 'LOGS') {
          setIsLoadingData(true);
          const unsubscribeLogs = authService.subscribeToLogs((updatedLogs) => {
              setLogs(updatedLogs);
              setIsLoadingData(false);
          });
          return () => unsubscribeLogs();
      }
  }, [activeTab]);

  if (currentUser && currentUser.role !== 'ADMIN') {
      return (
          <div className="flex flex-col items-center justify-center min-h-[50vh] text-center p-8 bg-red-50 rounded-2xl border-2 border-red-100 animate-shake">
              <div className="bg-red-100 p-4 rounded-full mb-4">
                  <AlertOctagon className="w-12 h-12 text-red-600" />
              </div>
              <h2 className="text-2xl font-bold text-red-800 mb-2">YETKİSİZ ERİŞİM</h2>
              <p className="text-red-600 max-w-md">
                  Bu alana sadece <strong>Sistem Yöneticileri</strong> erişebilir. Giriş yapma yetkiniz bulunmuyor.
              </p>
          </div>
      );
  }

  const handleApprove = async (id: string) => {
    await authService.approveUser(id);
  };

  const handleReject = async (id: string) => {
    if (window.confirm('Bu başvuru reddedilecek ve silinecek. Emin misiniz?')) {
        await authService.rejectUser(id);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Bu kullanıcıyı kalıcı olarak silmek istediğinize emin misiniz?')) {
        await authService.deleteUser(id);
    }
  };
  
  const handleClearLogs = async () => {
      if(window.confirm('Tüm sorgu kayıtlarını temizlemek istediğinize emin misiniz?')) {
          await authService.clearGlobalLogs();
      }
  }

  const startEditing = (user: User) => {
      setEditingPermissions(user.id);
      setTempPermissions(user.permissions || []);
      setTempErrorCodes(user.allowedErrorCodes?.join(', ') || '');
      setTempDeviceTypes(user.allowedDeviceTypes?.join(', ') || '');
  };

  const togglePermission = (category: ApplianceCategory) => {
      setTempPermissions(prev => 
        prev.includes(category) 
            ? prev.filter(p => p !== category)
            : [...prev, category]
      );
  };

  const savePermissions = async (userId: string) => {
      const errorCodes = tempErrorCodes.split(',').map(s => s.trim()).filter(s => s.length > 0);
      const deviceTypes = tempDeviceTypes.split(',').map(s => s.trim()).filter(s => s.length > 0);

      await authService.updatePermissions(userId, tempPermissions, errorCodes, deviceTypes);
      setEditingPermissions(null);
  };

  const handleAddUserSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      const result = await authService.adminCreateUser(newUser);
      if (result.success) {
          setAddUserMessage({ type: 'success', text: result.message || 'Kullanıcı eklendi.' });
          setTimeout(() => {
              setShowAddUserModal(false);
              setAddUserMessage(null);
          }, 1500);
      } else {
          setAddUserMessage({ type: 'error', text: result.message || 'Hata oluştu.' });
      }
  };

  const openEditUserModal = (user: User) => {
      setEditingUser({ ...user }); 
      setShowEditUserModal(true);
  };

  const handleEditUserSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      if (editingUser) {
          await authService.updateUserFull(editingUser);
          setShowEditUserModal(false);
          setEditingUser(null);
      }
  };

  const otherUsers = users.filter(u => u.id !== currentUser?.id);

  const filteredUsers = otherUsers.filter(u => 
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (u.username && u.username.toLowerCase().includes(searchTerm.toLowerCase()))
  );
  
  const filteredLogs = logs.filter(l => 
    l.userName.toLowerCase().includes(logSearchTerm.toLowerCase()) ||
    l.formData.brand.toLowerCase().includes(logSearchTerm.toLowerCase()) ||
    l.formData.errorCode.toLowerCase().includes(logSearchTerm.toLowerCase())
  );

  const pendingUsers = filteredUsers.filter(u => u.status === 'PENDING');
  const activeUsers = filteredUsers.filter(u => u.status === 'APPROVED');

  const categories: ApplianceCategory[] = ['AC', 'BOILER', 'FRIDGE', 'WASHING_MACHINE', 'DISHWASHER', 'OVEN', 'TV'];
  
  const getCategoryIcon = (cat: ApplianceCategory) => {
      switch(cat) {
          case 'AC': return <Fan className="w-4 h-4" />;
          case 'FRIDGE': return <Snowflake className="w-4 h-4" />;
          case 'WASHING_MACHINE': return <Waves className="w-4 h-4" />;
          case 'DISHWASHER': return <Droplets className="w-4 h-4" />;
          case 'BOILER': return <Flame className="w-4 h-4" />;
          case 'OVEN': return <ChefHat className="w-4 h-4" />;
          case 'TV': return <Tv className="w-4 h-4" />;
      }
  };

  return (
    <div className="max-w-6xl mx-auto pb-20">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
            <div>
                <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                    <Shield className="w-6 h-6 text-blue-600" />
                    Yönetim Paneli
                </h1>
                <p className="text-gray-500 text-sm">Gerçek zamanlı kullanıcı ve aktivite yönetimi.</p>
            </div>
            
            <div className="flex bg-gray-100 p-1 rounded-xl">
                <button 
                    onClick={() => setActiveTab('USERS')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === 'USERS' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                >
                    Kullanıcılar
                </button>
                <button 
                    onClick={() => setActiveTab('LOGS')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === 'LOGS' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                >
                    Sorgu Kayıtları
                </button>
            </div>
      </header>

      {/* --- USERS TAB --- */}
      {activeTab === 'USERS' && (
          <>
            <div className="flex gap-4 mb-6">
                <div className="flex-1 bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center gap-3">
                    <Search className="w-5 h-5 text-gray-400" />
                    <input 
                        type="text" 
                        placeholder="İsim, kullanıcı adı veya e-posta ile ara..." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="flex-1 outline-none text-gray-700 placeholder-gray-400 min-w-0"
                    />
                </div>
                <button 
                    onClick={() => setShowAddUserModal(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 rounded-xl flex items-center justify-center gap-2 font-medium shadow-lg shadow-blue-200 transition-colors whitespace-nowrap"
                >
                    <Plus className="w-4 h-4" />
                    <span className="hidden md:inline">Kullanıcı Ekle</span>
                </button>
            </div>

            {/* Pending Approvals */}
            {pendingUsers.length > 0 && (
                <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden mb-8 animate-fade-in-up">
                    <div className="bg-gradient-to-r from-yellow-50 to-orange-50 px-6 py-4 border-b border-yellow-100 flex justify-between items-center">
                        <h3 className="text-yellow-800 font-bold flex items-center gap-2 text-sm md:text-base">
                            Onay Bekleyenler
                            <span className="bg-yellow-200 text-yellow-800 text-xs px-2 py-0.5 rounded-full font-bold ml-2">{pendingUsers.length}</span>
                        </h3>
                    </div>
                    
                    <div className="divide-y divide-gray-100">
                        {pendingUsers.map(user => (
                            <div key={user.id} className="p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:bg-gray-50">
                                <div className="flex items-center gap-3 w-full">
                                    <div className={`w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center ${user.role === 'TECHNICIAN' ? 'bg-blue-100 text-blue-600' : 'bg-green-100 text-green-600'}`}>
                                        <UserIcon className="w-5 h-5" />
                                    </div>
                                    <div className="min-w-0">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <p className="font-semibold text-gray-900 truncate">{user.name}</p>
                                            <span className="text-xs bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded truncate">@{user.username || 'yok'}</span>
                                        </div>
                                        <p className="text-sm text-gray-500 truncate">{user.email}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2 w-full sm:w-auto mt-2 sm:mt-0">
                                    <button 
                                        onClick={() => handleApprove(user.id)}
                                        className="flex-1 sm:flex-none flex items-center justify-center gap-1 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors text-sm font-medium shadow-sm"
                                    >
                                        <CheckCircle className="w-4 h-4" />
                                        Onayla
                                    </button>
                                    <button 
                                        onClick={() => handleReject(user.id)}
                                        className="flex-1 sm:flex-none flex items-center justify-center gap-1 bg-white text-red-600 border border-red-200 px-4 py-2 rounded-lg hover:bg-red-50 transition-colors text-sm font-medium"
                                    >
                                        <XCircle className="w-4 h-4" />
                                        Reddet
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* User List */}
            <div className="hidden md:block bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-gray-600">
                        <thead className="bg-gray-50 border-b border-gray-100">
                            <tr>
                                <th className="px-6 py-3 font-semibold w-1/4">Kullanıcı</th>
                                <th className="px-2 py-3 font-semibold text-center w-24">Sorgu</th>
                                {categories.map(cat => (
                                    <th key={cat} className="px-2 py-3 font-semibold text-center">
                                        <div className="flex flex-col items-center gap-1" title={APPLIANCE_LABELS[cat]}>
                                            {getCategoryIcon(cat)}
                                            <span className="text-[10px] uppercase hidden md:inline">{APPLIANCE_LABELS[cat].split(' ')[0]}</span>
                                        </div>
                                    </th>
                                ))}
                                <th className="px-6 py-3 font-semibold text-right w-24">İşlemler</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {activeUsers.map(user => {
                                const isEditing = editingPermissions === user.id;

                                return (
                                    <React.Fragment key={user.id}>
                                        <tr className={`hover:bg-gray-50 ${isEditing ? 'bg-blue-50/50' : ''}`}>
                                        <td className="px-6 py-4">
                                            <div className="font-medium text-gray-900 flex items-center gap-2">
                                                {user.name} 
                                                {user.role === 'ADMIN' && <ShieldCheck className="w-4 h-4 text-purple-600" />}
                                            </div>
                                            <div className="text-xs text-gray-400">@{user.username}</div>
                                            <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium mt-1 inline-block ${user.role === 'TECHNICIAN' ? 'bg-blue-100 text-blue-700' : user.role === 'ADMIN' ? 'bg-purple-100 text-purple-700' : 'bg-green-100 text-green-700'}`}>
                                                {user.role}
                                            </span>
                                        </td>

                                        <td className="px-2 py-4 text-center">
                                            <div className="text-xs font-bold text-gray-700 bg-gray-100 px-2 py-1 rounded inline-block">
                                                {user.queryUsage || 0} / {user.queryLimit || 2}
                                            </div>
                                        </td>
                                        
                                        {categories.map(cat => (
                                            <td key={cat} className="px-2 py-4 text-center">
                                                {isEditing ? (
                                                    <input 
                                                        type="checkbox" 
                                                        checked={tempPermissions.includes(cat)}
                                                        onChange={() => togglePermission(cat)}
                                                        className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500 border-gray-300 cursor-pointer mx-auto block"
                                                    />
                                                ) : (
                                                    <div className="flex justify-center">
                                                        {user.permissions?.includes(cat) ? (
                                                            <CheckCircle className="w-5 h-5 text-green-500" />
                                                        ) : (
                                                            <div className="w-5 h-5 rounded-full border border-gray-200 bg-gray-50"></div>
                                                        )}
                                                    </div>
                                                )}
                                            </td>
                                        ))}

                                        <td className="px-6 py-4 text-right">
                                            {isEditing ? (
                                                <button 
                                                    onClick={() => savePermissions(user.id)}
                                                    className="bg-blue-600 text-white px-3 py-1.5 rounded-lg hover:bg-blue-700 transition-colors text-xs font-bold inline-flex items-center gap-1"
                                                >
                                                    <Save className="w-3 h-3" />
                                                    Kaydet
                                                </button>
                                            ) : (
                                                <div className="flex justify-end gap-2">
                                                        <button 
                                                            onClick={() => startEditing(user)}
                                                            className="text-blue-600 hover:bg-blue-50 px-2 py-1.5 rounded transition-colors text-xs font-medium border border-blue-200"
                                                        >
                                                            Yetki
                                                        </button>
                                                        <button 
                                                            onClick={() => openEditUserModal(user)}
                                                            className="text-gray-600 hover:bg-gray-100 p-1.5 rounded transition-colors border border-gray-200"
                                                        >
                                                            <Pencil className="w-4 h-4" />
                                                        </button>
                                                        <button 
                                                            onClick={() => handleDelete(user.id)}
                                                            className="text-red-500 hover:bg-red-50 p-1.5 rounded transition-colors border border-transparent hover:border-red-100"
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </button>
                                                </div>
                                            )}
                                        </td>
                                        </tr>
                                        {isEditing && (
                                            <tr className="bg-blue-50/50">
                                                <td colSpan={2 + categories.length} className="px-6 pb-6 pt-0">
                                                    <div className="bg-white border border-blue-100 rounded-lg p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                                                        <div>
                                                            <label className="text-xs font-bold text-gray-500 uppercase flex items-center gap-2 mb-2">
                                                                <Filter className="w-3 h-3" />
                                                                İzin Verilen Hata Kodları
                                                            </label>
                                                            <input 
                                                                type="text" 
                                                                value={tempErrorCodes}
                                                                onChange={(e) => setTempErrorCodes(e.target.value)}
                                                                className="w-full text-sm p-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 outline-none"
                                                                placeholder="Örn: E4, E5 (Boş ise tümü)"
                                                            />
                                                        </div>
                                                        <div>
                                                            <label className="text-xs font-bold text-gray-500 uppercase flex items-center gap-2 mb-2">
                                                                <Filter className="w-3 h-3" />
                                                                İzin Verilen Cihaz Tipleri
                                                            </label>
                                                            <input 
                                                                type="text" 
                                                                value={tempDeviceTypes}
                                                                onChange={(e) => setTempDeviceTypes(e.target.value)}
                                                                className="w-full text-sm p-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 outline-none"
                                                                placeholder="Örn: Inverter (Boş ise tümü)"
                                                            />
                                                        </div>
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                    </React.Fragment>
                                );
                            })}
                            {activeUsers.length === 0 && (
                                <tr>
                                    <td colSpan={9} className="px-6 py-12 text-center text-gray-400">
                                        {searchTerm ? 'Sonuç bulunamadı.' : 'Başka aktif kullanıcı yok.'}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
            {/* Mobile View Omitted for brevity, logic remains similar */}
          </>
      )}

      {/* --- LOGS TAB --- */}
      {activeTab === 'LOGS' && (
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
               <div className="p-4 border-b border-gray-100 flex flex-col md:flex-row gap-4 justify-between items-center bg-gray-50">
                   <div className="flex-1 w-full relative">
                        <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
                        <input 
                            type="text" 
                            placeholder="Kullanıcı, Marka veya Hata Kodu ara..." 
                            value={logSearchTerm}
                            onChange={(e) => setLogSearchTerm(e.target.value)}
                            className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:ring-1 focus:ring-blue-400"
                        />
                   </div>
                   <div className="flex items-center gap-4 text-sm text-gray-500">
                        {isLoadingData && <Loader2 className="w-4 h-4 animate-spin text-blue-500" />}
                        <span className="font-medium">{filteredLogs.length} Kayıt</span>
                        <button 
                            onClick={handleClearLogs} 
                            className="text-red-500 hover:text-red-700 flex items-center gap-1 px-3 py-1.5 rounded-lg hover:bg-red-50 transition-colors"
                        >
                            <Trash2 className="w-4 h-4" /> Temizle
                        </button>
                   </div>
               </div>

               <div className="overflow-x-auto">
                   <table className="w-full text-left text-sm text-gray-600">
                       <thead className="bg-gray-50 border-b border-gray-100 text-xs uppercase text-gray-500">
                           <tr>
                               <th className="px-6 py-3 font-semibold">Zaman</th>
                               <th className="px-6 py-3 font-semibold">Kullanıcı</th>
                               <th className="px-6 py-3 font-semibold text-center">Rol</th>
                               <th className="px-6 py-3 font-semibold">Kategori</th>
                               <th className="px-6 py-3 font-semibold">Sorgu Detayı</th>
                           </tr>
                       </thead>
                       <tbody className="divide-y divide-gray-100">
                           {filteredLogs.map(log => (
                               <tr key={log.id} className="hover:bg-gray-50">
                                   <td className="px-6 py-4 whitespace-nowrap text-gray-500 text-xs">
                                       <div className="flex items-center gap-2">
                                           <Clock className="w-3 h-3" />
                                           {new Date(log.timestamp).toLocaleString('tr-TR')}
                                       </div>
                                   </td>
                                   <td className="px-6 py-4">
                                       <div className="font-bold text-gray-900">{log.userName}</div>
                                       <div className="text-[10px] text-gray-400">ID: {log.userId?.substring(0,6)}</div>
                                   </td>
                                   <td className="px-6 py-4 text-center">
                                       <span className={`text-[10px] px-2 py-1 rounded font-bold uppercase ${log.userRole === 'TECHNICIAN' ? 'bg-blue-100 text-blue-700' : log.userRole === 'ADMIN' ? 'bg-purple-100 text-purple-700' : 'bg-green-100 text-green-700'}`}>
                                           {log.userRole}
                                       </span>
                                   </td>
                                   <td className="px-6 py-4">
                                        <div className="flex items-center gap-2">
                                            {getCategoryIcon(log.category)}
                                            <span className="font-medium text-gray-700">{APPLIANCE_LABELS[log.category]}</span>
                                        </div>
                                   </td>
                                   <td className="px-6 py-4">
                                       <div className="flex flex-col">
                                           <span className="font-bold text-gray-800">{log.formData.brand}</span>
                                           <span className="text-xs text-gray-500">{log.formData.model}</span>
                                           <span className="mt-1 inline-block bg-red-50 text-red-600 px-2 py-0.5 rounded text-xs font-mono border border-red-100 w-fit">
                                               {log.formData.isLedDiagnosis ? `LED: ${log.formData.errorCode}` : log.formData.errorCode}
                                           </span>
                                       </div>
                                   </td>
                               </tr>
                           ))}
                           {filteredLogs.length === 0 && (
                               <tr>
                                   <td colSpan={5} className="px-6 py-12 text-center text-gray-400">
                                       <Database className="w-12 h-12 mx-auto mb-3 opacity-20" />
                                       {logSearchTerm ? 'Kayıt bulunamadı.' : 'Henüz sorgu kaydı yok.'}
                                   </td>
                               </tr>
                           )}
                       </tbody>
                   </table>
               </div>
          </div>
      )}

      {/* Add User Modal */}
      {showAddUserModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
              <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-fade-in">
                  <div className="bg-blue-600 px-6 py-4 flex justify-between items-center text-white">
                      <h3 className="font-bold text-lg">Yeni Kullanıcı Oluştur</h3>
                      <button onClick={() => setShowAddUserModal(false)} className="hover:bg-blue-700 p-1 rounded-full"><X className="w-5 h-5" /></button>
                  </div>
                  
                  <div className="p-6">
                      <div className="bg-yellow-50 p-3 rounded-lg text-sm text-yellow-800 mb-4 border border-yellow-200">
                          <strong>Not:</strong> Güvenlik sebebiyle Admin panelinden doğrudan şifreli kullanıcı oluşturma işlemi kısıtlıdır. Kullanıcının kendisi kayıt olmalıdır.
                      </div>
                      
                      {addUserMessage && (
                          <div className={`mb-4 p-3 rounded-lg text-sm ${addUserMessage.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                              {addUserMessage.text}
                          </div>
                      )}
                      
                      <form onSubmit={handleAddUserSubmit} className="space-y-4 opacity-50 pointer-events-none">
                          <input type="text" placeholder="Ad Soyad" className="w-full p-2 border rounded" disabled />
                          <button type="button" className="w-full bg-gray-400 text-white py-3 rounded-xl">Özellik Devre Dışı</button>
                      </form>
                  </div>
              </div>
          </div>
      )}

      {/* Edit User Modal */}
      {showEditUserModal && editingUser && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
              <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-fade-in">
                  <div className="bg-indigo-600 px-6 py-4 flex justify-between items-center text-white">
                      <h3 className="font-bold text-lg flex items-center gap-2">
                          <Pencil className="w-5 h-5" />
                          Kullanıcı Düzenle
                      </h3>
                      <button onClick={() => setShowEditUserModal(false)} className="hover:bg-indigo-700 p-1 rounded-full"><X className="w-5 h-5" /></button>
                  </div>
                  
                  <div className="p-6">
                      <form onSubmit={handleEditUserSubmit} className="space-y-4">
                          <div>
                              <label className="text-xs font-semibold text-gray-500 uppercase">Ad Soyad</label>
                              <input required type="text" value={editingUser.name} onChange={e => setEditingUser({...editingUser, name: e.target.value})} className="w-full mt-1 p-2 border border-gray-300 rounded-lg outline-none focus:border-indigo-500" />
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                             <div>
                                <label className="text-xs font-semibold text-gray-500 uppercase">Sorgu Hakkı</label>
                                <input 
                                    type="number" 
                                    min="0" 
                                    value={editingUser.queryLimit} 
                                    onChange={e => setEditingUser({...editingUser, queryLimit: parseInt(e.target.value)})} 
                                    className="w-full mt-1 p-2 border border-gray-300 rounded-lg outline-none focus:border-indigo-500 font-bold text-indigo-700"
                                />
                             </div>
                             <div>
                                <label className="text-xs font-semibold text-gray-500 uppercase">Kullanılan</label>
                                <input disabled type="number" value={editingUser.queryUsage || 0} className="w-full mt-1 p-2 border border-gray-200 bg-gray-100 rounded-lg outline-none text-gray-500" />
                             </div>
                          </div>
                          
                          <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl mt-2 transition-colors shadow-lg shadow-indigo-200">
                              Güncelle
                          </button>
                      </form>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};
