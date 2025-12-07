import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// --- DİKKAT: BURAYI KENDİ PROJE BİLGİLERİNİZLE DOLDURUN ---
// Firebase Console -> Project Settings -> General -> "Your apps" kısmından alabilirsiniz.
const firebaseConfig = {
  apiKey: "AIzaSyCLcXSVR2Xa_gcztleoL3dOe4Qf-e6FWGY",
  authDomain: "klima-pro-578ad.firebaseapp.com",
  projectId: "klima-pro-578ad",
  storageBucket: "klima-pro-578ad.firebasestorage.app",
  messagingSenderId: "778044711014",
  appId: "1:778044711014:web:091031acbadc193f8d4da7"
};

// Config kontrolü: Eğer kullanıcı henüz ayarları yapmadıysa uyarı vermek için
export const isFirebaseConfigured = () => {
  return firebaseConfig.apiKey !== "BURAYA_API_KEY_GELECEK";
};

// Uygulamayı başlat (Singleton pattern)
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// Servisleri dışarı aktar
export const auth = getAuth(app);
export const db = getFirestore(app);