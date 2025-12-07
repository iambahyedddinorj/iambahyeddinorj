
import { auth, db } from "../firebase";
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  updateProfile,
  onAuthStateChanged,
  User as FirebaseUser
} from "firebase/auth";
import { 
  collection, 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  onSnapshot,
  query,
  orderBy,
  limit,
  serverTimestamp,
  getDocs,
  where
} from "firebase/firestore";
import { User, UserRole, ApplianceCategory, QueryLog, SearchFormData } from '../types';

// Tip Dönüşüm Yardımcısı: Firestore verisini App User tipine çevirir
const convertDocToUser = (docSnap: any): User => {
  const data = docSnap.data();
  return {
    id: docSnap.id,
    email: data.email,
    name: data.name,
    username: data.username,
    role: data.role,
    status: data.status,
    permissions: data.permissions || [],
    allowedErrorCodes: data.allowedErrorCodes || [],
    allowedDeviceTypes: data.allowedDeviceTypes || [],
    queryLimit: data.queryLimit ?? 2,
    queryUsage: data.queryUsage ?? 0,
    createdAt: data.createdAt?.toMillis ? data.createdAt.toMillis() : Date.now(),
  };
};

// Mevcut oturum açmış kullanıcıyı hafızada tutmak için (senkron erişim gerektiğinde)
let currentUserCache: User | null = null;

export const authService = {
  // Uygulama Başlatma ve Auth Dinleyicisi
  init: (callback: (user: User | null) => void) => {
    return onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // Firestore'dan detaylı kullanıcı verisini çek
        const userDocRef = doc(db, "users", firebaseUser.uid);
        
        // Gerçek zamanlı dinleyici (Kullanıcı yetkisi değişirse anında UI güncellensin)
        onSnapshot(userDocRef, (docSnap) => {
           if (docSnap.exists()) {
             const userData = convertDocToUser(docSnap);
             currentUserCache = userData;
             callback(userData);
           } else {
             // Kullanıcı Auth'ta var ama DB'de yoksa (Hata durumu veya yeni kayıt gecikmesi)
             // Callback çağırma, bekle.
           }
        }, (error) => {
           console.error("Kullanıcı verisi dinlenirken hata:", error);
           callback(null);
        });
      } else {
        currentUserCache = null;
        callback(null);
      }
    });
  },

  getCurrentUser: (): User | null => {
    return currentUserCache;
  },

  login: async (email: string, password: string): Promise<{ success: boolean; message?: string; user?: User }> => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      // Kullanıcı verisini Firestore'dan al
      const docRef = doc(db, "users", userCredential.user.uid);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const userData = convertDocToUser(docSnap);
        if (userData.status !== 'APPROVED') {
            await signOut(auth);
            return { success: false, message: 'Hesabınız henüz yönetici tarafından onaylanmadı.' };
        }
        currentUserCache = userData;
        return { success: true, user: userData };
      } else {
        return { success: false, message: 'Kullanıcı veritabanında bulunamadı. Lütfen yöneticiyle iletişime geçin.' };
      }
    } catch (error: any) {
      let msg = 'Giriş başarısız.';
      if (error.code === 'auth/invalid-credential') msg = 'E-posta veya şifre hatalı.';
      if (error.code === 'auth/user-not-found') msg = 'Kullanıcı bulunamadı.';
      if (error.code === 'auth/wrong-password') msg = 'Hatalı şifre.';
      if (error.code === 'permission-denied') msg = 'Veritabanı erişim izni reddedildi. Firestore kurallarını kontrol edin.';
      return { success: false, message: msg };
    }
  },

  register: async (name: string, email: string, password: string, role: UserRole, username: string): Promise<{ success: boolean; message?: string }> => {
    try {
      // 1. Veritabanı Kontrolü: Hiç kullanıcı var mı?
      // Eğer veritabanı boşsa veya hiç kullanıcı yoksa, bu kişi İLK KULLANICIDIR ve ADMIN olmalıdır.
      const usersRef = collection(db, "users");
      let isFirstUser = false;
      
      try {
        const snapshot = await getDocs(query(usersRef, limit(1)));
        isFirstUser = snapshot.empty;
      } catch (e) {
        // Eğer koleksiyon yoksa veya hata alırsak (ilk kurulum), ilk kullanıcı varsayalım
        console.warn("Kullanıcı listesi kontrol edilemedi, ilk kullanıcı varsayılıyor:", e);
        isFirstUser = true; 
      }

      // İlk kullanıcı ise ADMIN ve APPROVED, değilse formdan gelen rol ve PENDING
      const assignedRole = isFirstUser ? 'ADMIN' : role;
      const assignedStatus = isFirstUser ? 'APPROVED' : 'PENDING';

      // 2. Kullanıcı adı kontrolü (Benzersizlik)
      // Not: Firestore index hatası almamak için try-catch
      try {
          const q = query(collection(db, "users"), where("username", "==", username));
          const querySnapshot = await getDocs(q);
          if (!querySnapshot.empty) {
              return { success: false, message: 'Bu kullanıcı adı zaten kullanımda.' };
          }
      } catch (err) {
          console.warn("Kullanıcı adı kontrolü atlandı (Index eksik olabilir).");
      }

      // 3. Firebase Auth ile oluştur
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      
      // 4. Firestore'a kaydet
      const newUser: Omit<User, 'id'> = {
        name,
        email,
        username,
        role: assignedRole, 
        status: assignedStatus,
        permissions: ['AC'],
        allowedErrorCodes: [],
        allowedDeviceTypes: [],
        queryLimit: assignedRole === 'ADMIN' ? 999999 : 2,
        queryUsage: 0,
        createdAt: Date.now() as any 
      };

      await setDoc(doc(db, "users", userCredential.user.uid), {
          ...newUser,
          createdAt: serverTimestamp()
      });

      // İsmi Auth profiline de ekle
      await updateProfile(userCredential.user, { displayName: name });
      
      if (isFirstUser) {
           return { success: true, message: 'İlk kullanıcı olarak ADMIN yetkisiyle kaydedildiniz! Giriş yapabilirsiniz.' };
      }
      
      return { success: true, message: 'Kayıt başarılı! Yönetici onayı bekleniyor.' };

    } catch (error: any) {
      if (error.code === 'auth/email-already-in-use') return { success: false, message: 'Bu e-posta zaten kayıtlı.' };
      if (error.message.includes('permission-denied') || error.code === 'permission-denied') {
          return { success: false, message: 'Veritabanı oluşturulmamış! Lütfen Firebase Console -> Firestore Database kısmından veritabanını oluşturun.' };
      }
      return { success: false, message: 'Kayıt hatası: ' + error.message };
    }
  },

  logout: async () => {
    await signOut(auth);
    currentUserCache = null;
  },

  // --- ADMIN FUNCTIONS (ASENKRON & REALTIME) ---

  // Admin Panelindeki kullanıcı listesi için Realtime Listener
  subscribeToAllUsers: (callback: (users: User[]) => void) => {
     const q = query(collection(db, "users"), orderBy("createdAt", "desc"));
     return onSnapshot(q, (snapshot) => {
         const users = snapshot.docs.map(doc => convertDocToUser(doc));
         callback(users);
     }, (error) => {
         console.error("Kullanıcı listesi alınamadı:", error);
     });
  },

  adminCreateUser: async (userData: Omit<User, 'id' | 'createdAt' | 'status'>): Promise<{ success: boolean; message?: string }> => {
      return { success: false, message: "Güvenlik gereği admin panelinden doğrudan şifreli kullanıcı oluşturulamaz. Kullanıcı kayıt olmalıdır." };
  },

  approveUser: async (userId: string) => {
     await updateDoc(doc(db, "users", userId), { 
         status: 'APPROVED',
         queryLimit: 2 // Onaylanınca varsayılan limit
     });
  },

  rejectUser: async (userId: string) => {
      await deleteDoc(doc(db, "users", userId));
  },

  deleteUser: async (userId: string) => {
      await deleteDoc(doc(db, "users", userId));
  },

  updatePermissions: async (userId: string, permissions: ApplianceCategory[], allowedErrorCodes: string[], allowedDeviceTypes: string[]) => {
      await updateDoc(doc(db, "users", userId), {
          permissions,
          allowedErrorCodes,
          allowedDeviceTypes
      });
  },

  updateUserDetails: async (userId: string, updates: Partial<User>) => {
      const safeUpdates: any = { ...updates };
      delete safeUpdates.password; 
      delete safeUpdates.id;
      
      await updateDoc(doc(db, "users", userId), safeUpdates);
  },

  updateUserFull: async (user: User) => {
      const { id, ...data } = user;
      const updateData: any = { ...data };
      delete updateData.createdAt; 
      
      await updateDoc(doc(db, "users", id), updateData);
  },

  // --- QUERY LOGGING & LIMITS ---

  incrementQueryUsage: async (userId: string) => {
      const userRef = doc(db, "users", userId);
      const userSnap = await getDoc(userRef);
      if (userSnap.exists()) {
          const current = userSnap.data().queryUsage || 0;
          await updateDoc(userRef, { queryUsage: current + 1 });
      }
  },

  logGlobalQuery: async (user: User, category: ApplianceCategory, formData: SearchFormData) => {
      try {
        await setDoc(doc(collection(db, "logs")), {
            userId: user.id,
            userName: user.name,
            userRole: user.role,
            category,
            formData,
            timestamp: Date.now() 
        });
      } catch (e) {
          console.error("Log kaydı oluşturulamadı:", e);
      }
  },

  subscribeToLogs: (callback: (logs: QueryLog[]) => void) => {
      const q = query(collection(db, "logs"), orderBy("timestamp", "desc"), limit(500));
      return onSnapshot(q, (snapshot) => {
          const logs = snapshot.docs.map(doc => ({
              id: doc.id,
              ...doc.data()
          } as QueryLog));
          callback(logs);
      }, (error) => {
          console.error("Loglar alınamadı:", error);
      });
  },

  clearGlobalLogs: async () => {
      console.warn("Toplu log silme işlemi Firebase Client SDK ile verimsizdir. Cloud Function kullanın.");
      const q = query(collection(db, "logs"), limit(50));
      const snap = await getDocs(q);
      snap.forEach(async (d) => await deleteDoc(d.ref));
  }
};
