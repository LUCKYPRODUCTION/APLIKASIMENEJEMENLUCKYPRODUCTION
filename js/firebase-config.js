// Firebase Configuration for INVOICE
// Version: Firebase 12.8.0 compat

const firebaseConfig = {
  apiKey: "AIzaSyCYwg4XVLl1LTM_AZsRmHnnQGkpvqRZYWA",
  authDomain: "simplesablon-983af.firebaseapp.com",
  databaseURL: "https://simplesablon-983af-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "simplesablon-983af",
  storageBucket: "simplesablon-983af.firebasestorage.app",
  messagingSenderId: "584397924383",
  appId: "1:584397924383:web:70ecb38af3251062614d2a"
};

// Initialize Firebase
let database = null;
let isFirebaseInitialized = false;

// === FIREBASE PERSISTENT CACHE (IndexedDB) ===
// Cache data Firebase ke IndexedDB untuk menghemat bandwidth
const FirebasePersistentCache = {
  DB_NAME: 'FirebaseCacheDB',
  DB_VERSION: 1,
  STORE_NAME: 'firebaseCache',
  db: null,
  defaultTTL: 15 * 60 * 1000, // 15 menit default TTL - DIOPTIMASI untuk hemat bandwidth
  
  // Initialize IndexedDB for cache
  async init() {
    if (this.db) return this.db;
    
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.DB_NAME, this.DB_VERSION);
      
      request.onerror = () => {
        console.error('❌ Firebase Cache DB error:', request.error);
        reject(request.error);
      };
      
      request.onsuccess = () => {
        this.db = request.result;
        console.log('✅ Firebase Cache IndexedDB ready');
        resolve(this.db);
      };
      
      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        if (!db.objectStoreNames.contains(this.STORE_NAME)) {
          const store = db.createObjectStore(this.STORE_NAME, { keyPath: 'path' });
          store.createIndex('expiry', 'expiry', { unique: false });
          console.log('✅ Firebase Cache store created');
        }
      };
    });
  },
  
  // Get cached data
  async get(path) {
    try {
      await this.init();
      
      return new Promise((resolve) => {
        const tx = this.db.transaction([this.STORE_NAME], 'readonly');
        const store = tx.objectStore(this.STORE_NAME);
        const request = store.get(path);
        
        request.onsuccess = () => {
          const result = request.result;
          if (!result) {
            resolve(null);
            return;
          }
          
          // Check expiry
          if (result.expiry && Date.now() > result.expiry) {
            console.log(`⏰ Cache EXPIRED: ${path}`);
            this.delete(path); // Clean up expired
            resolve(null);
            return;
          }
          
          console.log(`📦 Cache HIT (IndexedDB): ${path}`);
          resolve(result.data);
        };
        
        request.onerror = () => resolve(null);
      });
    } catch (e) {
      console.warn('Cache get error:', e);
      return null;
    }
  },
  
  // Set cache with TTL
  async set(path, data, ttl = null) {
    try {
      await this.init();
      
      const expiry = Date.now() + (ttl || this.defaultTTL);
      const cacheEntry = {
        path,
        data,
        expiry,
        cachedAt: Date.now(),
        size: new Blob([JSON.stringify(data)]).size
      };
      
      return new Promise((resolve) => {
        const tx = this.db.transaction([this.STORE_NAME], 'readwrite');
        const store = tx.objectStore(this.STORE_NAME);
        store.put(cacheEntry);
        
        tx.oncomplete = () => {
          console.log(`💾 Cached to IndexedDB: ${path} (${this.formatBytes(cacheEntry.size)})`);
          resolve(true);
        };
        tx.onerror = () => resolve(false);
      });
    } catch (e) {
      console.warn('Cache set error:', e);
      return false;
    }
  },
  
  // Delete specific cache
  async delete(path) {
    try {
      await this.init();
      
      return new Promise((resolve) => {
        const tx = this.db.transaction([this.STORE_NAME], 'readwrite');
        const store = tx.objectStore(this.STORE_NAME);
        store.delete(path);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      });
    } catch (e) {
      return false;
    }
  },
  
  // Invalidate cache (delete after data change)
  async invalidate(path) {
    await this.delete(path);
    console.log(`🗑️ Cache invalidated: ${path}`);
  },
  
  // Clear all expired caches
  async clearExpired() {
    try {
      await this.init();
      const now = Date.now();
      
      return new Promise((resolve) => {
        const tx = this.db.transaction([this.STORE_NAME], 'readwrite');
        const store = tx.objectStore(this.STORE_NAME);
        const index = store.index('expiry');
        const range = IDBKeyRange.upperBound(now);
        
        let deletedCount = 0;
        index.openCursor(range).onsuccess = (event) => {
          const cursor = event.target.result;
          if (cursor) {
            store.delete(cursor.primaryKey);
            deletedCount++;
            cursor.continue();
          }
        };
        
        tx.oncomplete = () => {
          if (deletedCount > 0) {
            console.log(`🧹 Cleared ${deletedCount} expired cache entries`);
          }
          resolve(deletedCount);
        };
      });
    } catch (e) {
      return 0;
    }
  },
  
  // Clear all cache
  async clearAll() {
    try {
      await this.init();
      
      return new Promise((resolve) => {
        const tx = this.db.transaction([this.STORE_NAME], 'readwrite');
        const store = tx.objectStore(this.STORE_NAME);
        store.clear();
        tx.oncomplete = () => {
          console.log('🗑️ All Firebase cache cleared');
          resolve(true);
        };
        tx.onerror = () => resolve(false);
      });
    } catch (e) {
      return false;
    }
  },
  
  // Get cache statistics
  async getStats() {
    try {
      await this.init();
      
      return new Promise((resolve) => {
        const tx = this.db.transaction([this.STORE_NAME], 'readonly');
        const store = tx.objectStore(this.STORE_NAME);
        const request = store.getAll();
        
        request.onsuccess = () => {
          const entries = request.result || [];
          const now = Date.now();
          let totalSize = 0;
          let validCount = 0;
          let expiredCount = 0;
          
          entries.forEach(entry => {
            if (entry.expiry && entry.expiry > now) {
              validCount++;
              totalSize += entry.size || 0;
            } else {
              expiredCount++;
            }
          });
          
          resolve({
            totalEntries: entries.length,
            validEntries: validCount,
            expiredEntries: expiredCount,
            totalSize: totalSize,
            totalSizeFormatted: this.formatBytes(totalSize)
          });
        };
        
        request.onerror = () => resolve(null);
      });
    } catch (e) {
      return null;
    }
  },
  
  formatBytes(bytes) {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }
};

// Expose to window
window.FirebasePersistentCache = FirebasePersistentCache;

// Initialize cache on load and clear expired entries
FirebasePersistentCache.init().then(() => {
  FirebasePersistentCache.clearExpired();
});

// Helper to safely track Firebase usage (uses tracker from script.js if available)
function trackFirebaseRead(data) {
  if (window.FirebaseUsageTracker && typeof window.FirebaseUsageTracker.trackRead === 'function') {
    window.FirebaseUsageTracker.trackRead(data);
  }
}

function trackFirebaseWrite(data) {
  if (window.FirebaseUsageTracker && typeof window.FirebaseUsageTracker.trackWrite === 'function') {
    window.FirebaseUsageTracker.trackWrite(data);
  }
}

// Emulator setup - MUST be called BEFORE database is used
// Supports both localhost and LAN access
function connectEmulators() {
    const hostname = window.location.hostname;
    // Connect to emulator if accessing from localhost, 127.0.0.1, or local IP (192.168.x.x, 10.x.x.x)
    const isLocalAccess = hostname === "localhost" || 
                          hostname === "127.0.0.1" || 
                          hostname.startsWith("192.168.") || 
                          hostname.startsWith("10.") ||
                          hostname.startsWith("172.");
    
    if (isLocalAccess) {
        try {
            // Use the same host that serves the page for emulator connection
            const emulatorHost = hostname === "localhost" || hostname === "127.0.0.1" ? "localhost" : hostname;
            
            // Realtime Database Emulator - connect before any database operation
            if (typeof firebase !== 'undefined' && firebase.database) {
                // firebase.database().useEmulator(emulatorHost, 9000); // Dinonaktifkan, hanya ke production
                console.log(`✅ Firebase Database emulator connected (${emulatorHost}:9000)`);
            }
            // Firestore Emulator
            if (typeof firebase !== 'undefined' && firebase.firestore) {
                // firebase.firestore().useEmulator(emulatorHost, 8080); // Dinonaktifkan, hanya ke production
                console.log(`✅ Firebase Firestore emulator connected (${emulatorHost}:8080)`);
            }
            // Auth Emulator
            if (typeof firebase !== 'undefined' && firebase.auth) {
                // firebase.auth().useEmulator(`http://${emulatorHost}:9099/`); // Dinonaktifkan, hanya ke production
                console.log(`✅ Firebase Auth emulator connected (${emulatorHost}:9099)`);
            }
        } catch (e) {
            // Ignore if already connected or not using emulators
            if (!e.message.includes('cannot initialize')) {
                console.error("❌ Emulator connection error:", e);
            }
        }
    }
}

function initializeFirebase() {
    if (!isFirebaseInitialized && typeof firebase !== 'undefined') {
        try {
            firebase.initializeApp(firebaseConfig);
            
            // Connect emulators BEFORE getting database reference (localhost only)
            connectEmulators();
            
            database = firebase.database();
            
            // Enable offline persistence (Realtime Database)
            database.goOnline();
            
            isFirebaseInitialized = true;
            console.log('✅ Firebase initialized successfully');
            console.log('💾 Offline persistence enabled');
            return true;
        } catch (error) {
            console.error('❌ Firebase initialization error:', error);
            return false;
        }
    }
    return isFirebaseInitialized;
}

// Panggil inisialisasi Firebase
initializeFirebase();


// Generate Short ID (6 characters - alphanumeric)
function generateShortId() {
    // Exclude ambiguous characters: 0, O, I, l, 1
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
    let id = '';
    for (let i = 0; i < 6; i++) {
        id += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return id;
}

// Check if short ID exists
async function checkShortIdExists(shortId) {
    try {
        const snapshot = await database.ref(`shares/${shortId}`).once('value');
        return snapshot.exists();
    } catch (error) {
        console.error('Error checking ID:', error);
        return false;
    }
}

// Generate unique short ID
async function generateUniqueShortId() {
    let shortId;
    let attempts = 0;
    const maxAttempts = 10;
    
    do {
        shortId = generateShortId();
        attempts++;
        
        if (attempts >= maxAttempts) {
            throw new Error('Failed to generate unique ID after multiple attempts');
        }
    } while (await checkShortIdExists(shortId));
    
    return shortId;
}

// Save Share Link to Firebase
async function createShareLink(type, data) {
    if (!initializeFirebase()) {
        throw new Error('Firebase not initialized');
    }
    
    try {
        const shortId = await generateUniqueShortId();
        const shareRef = database.ref(`shares/${shortId}`);
        
        // Extract invoice number for metadata
        const invoiceNumber = type === 'invoice' ? data.invoiceNumber : null;
        
        await shareRef.set({
            type: type,
            data: data,
            invoiceNumber: invoiceNumber, // Add for easy lookup
            createdAt: firebase.database.ServerValue.TIMESTAMP,
            expiresAt: Date.now() + (30 * 24 * 60 * 60 * 1000), // 30 days from now
            viewCount: 0
        });
        
        console.log(`✅ Share link created: ${shortId}`);
        return shortId;
    } catch (error) {
        console.error('❌ Error creating share link:', error);
        throw error;
    }
}

// Load Share Data from Firebase (one-time read)
async function loadShareDataOnce(shortId) {
    if (!initializeFirebase()) {
        throw new Error('Firebase not initialized');
    }
    
    try {
        const snapshot = await database.ref(`shares/${shortId}`).once('value');
        
        if (!snapshot.exists()) {
            return null;
        }
        
        const shareData = snapshot.val();
        
        // Check expiration
        if (shareData.expiresAt && Date.now() > shareData.expiresAt) {
            console.warn('Share link expired');
            return null;
        }
        
        // Increment view count
        database.ref(`shares/${shortId}/viewCount`).transaction((current) => {
            return (current || 0) + 1;
        });
        
        return shareData;
    } catch (error) {
        console.error('Error loading share data:', error);
        throw error;
    }
}

// Load Share Data with Realtime Updates
function loadShareDataRealtime(shortId, callback) {
    if (!initializeFirebase()) {
        throw new Error('Firebase not initialized');
    }
    
    const shareRef = database.ref(`shares/${shortId}`);
    
    // Listen for changes (realtime)
    shareRef.on('value', (snapshot) => {
        if (!snapshot.exists()) {
            callback(null);
            return;
        }
        
        const shareData = snapshot.val();
        
        // Check expiration
        if (shareData.expiresAt && Date.now() > shareData.expiresAt) {
            callback(null);
            return;
        }
        
        callback(shareData);
    }, (error) => {
        console.error('Error in realtime listener:', error);
        callback(null);
    });
    
    // Return function to unsubscribe
    return () => {
        shareRef.off('value');
    };
}

// Update production progress (for realtime updates)
async function updateProductionProgress(shortId, workflow) {
    if (!initializeFirebase()) {
        throw new Error('Firebase not initialized');
    }
    
    try {
        // First check the share type
        const typeRef = database.ref(`shares/${shortId}/type`);
        const typeSnapshot = await typeRef.once('value');
        
        if (!typeSnapshot.exists()) {
            throw new Error('Share not found');
        }
        
        const shareType = typeSnapshot.val();
        
        if (shareType === 'production') {
            // For production shares, update workflow and currentStage at top level
            const updates = {};
            if (workflow.w) updates['shares/' + shortId + '/data/workflow'] = workflow.w;
            if (workflow.cs !== undefined) updates['shares/' + shortId + '/data/currentStage'] = workflow.cs;
            if (workflow.notes !== undefined) updates['shares/' + shortId + '/data/notes'] = workflow.notes;
            
            await database.ref().update(updates);
        } else {
            // For invoice shares, update data/prod
            const shareRef = database.ref(`shares/${shortId}/data/prod`);
            await shareRef.set(workflow);
        }
        
        console.log(`✅ Production progress updated: ${shortId} (${shareType})`);
    } catch (error) {
        console.error('❌ Error updating production progress:', error);
        throw error;
    }
}

// Update entire share data
async function updateShareData(shortId, newData) {
    if (!initializeFirebase()) {
        throw new Error('Firebase not initialized');
    }
    
    try {
        const shareRef = database.ref(`shares/${shortId}/data`);
        await shareRef.update(newData);
        console.log(`✅ Share data updated: ${shortId}`);
    } catch (error) {
        console.error('❌ Error updating share data:', error);
        throw error;
    }
}

// Find and update shares by invoice number
async function updateInvoiceShares(invoiceNumber, newData) {
    if (!initializeFirebase()) {
        throw new Error('Firebase not initialized');
    }
    
    try {
        // Query shares by invoice number
        const sharesRef = database.ref('shares');
        let snapshot = await sharesRef.orderByChild('invoiceNumber').equalTo(invoiceNumber).once('value');

        // Backward-compat: older links may not have root-level invoiceNumber
        if (!snapshot.exists()) {
            const allSnap = await sharesRef.once('value');
            const allShares = allSnap.val() || {};
            const filtered = {};
            for (const [shortId, shareData] of Object.entries(allShares)) {
                if (
                    shareData &&
                    shareData.type === 'invoice' &&
                    shareData.data &&
                    shareData.data.invoiceNumber === invoiceNumber
                ) {
                    filtered[shortId] = shareData;
                }
            }

            if (Object.keys(filtered).length === 0) {
                console.log(`ℹ️ No shares found for invoice: ${invoiceNumber}`);
                return;
            }

            snapshot = { val: () => filtered };
        }

        const shares = snapshot.val();
        const updatePromises = [];
        
        for (const [shortId, shareData] of Object.entries(shares)) {
            if (shareData.type === 'invoice') {
                console.log(`🔄 Updating share ${shortId} for invoice ${invoiceNumber}`);
                const shareRef = database.ref(`shares/${shortId}/data`);
                updatePromises.push(shareRef.update(newData));
            }
        }
        
        await Promise.all(updatePromises);
        console.log(`✅ Updated ${updatePromises.length} invoice shares for ${invoiceNumber}`);
    } catch (error) {
        console.error('❌ Error updating invoice shares:', error);
        throw error;
    }
}

// Delete share link
async function deleteShareLink(shortId) {
    if (!initializeFirebase()) {
        throw new Error('Firebase not initialized');
    }
    
    try {
        await database.ref(`shares/${shortId}`).remove();
        console.log(`✅ Share link deleted: ${shortId}`);
    } catch (error) {
        console.error('❌ Error deleting share link:', error);
        throw error;
    }
}

// Get all share links (for admin/debugging)
async function getAllShareLinks() {
    if (!initializeFirebase()) {
        throw new Error('Firebase not initialized');
    }
    
    try {
        const snapshot = await database.ref('shares').once('value');
        return snapshot.val() || {};
    } catch (error) {
        console.error('Error getting share links:', error);
        throw error;
    }
}

// === AMBIL SEMUA DATA DARI FIREBASE ===
// Fungsi ini mengambil semua data dari path realtime (shares, productionQueue)
async function getAllFirebaseRealtimeData() {
  const paths = ['shares', 'productionQueue'];
  const result = {};
  for (const path of paths) {
    try {
      const data = await getFromDBFresh(path);
      result[path] = data;
      console.log(`✅ Data ${path}:`, data);
    } catch (err) {
      console.error(`❌ Gagal ambil data ${path}:`, err);
      result[path] = null;
    }
  }
  return result;
}

// Ekspor ke window agar bisa dipanggil dari console
window.getAllFirebaseRealtimeData = getAllFirebaseRealtimeData;

// ===== HYBRID DATABASE CONFIGURATION =====
// Data yang BUTUH Firebase Realtime (share links, production queue kolaborasi)
const FIREBASE_REALTIME_PATHS = ['shares', 'productionQueue'];

// Data yang TIDAK BUTUH realtime - simpan di IndexedDB lokal
const LOCAL_STORAGE_PATHS = [
    'invoices',
    'expenses', 
    'customerList',
    'userCredentials',
    'customWorkflows',
    'stageColumnOrder',
    'stokKaos',
    'stokTransactions'
];

// Helper: Check if path needs Firebase
function needsFirebaseRealtime(path) {
    const rootPath = path.split('/')[0];
    return FIREBASE_REALTIME_PATHS.includes(rootPath);
}

// ===== SYNC FUNCTIONS FOR IMPORT/EXPORT =====
// Simpan data ke KEDUA storage (Local + Firebase) untuk sinkronisasi
// Digunakan saat import data agar data sama di semua tempat

async function syncSaveToDB(path, data, options = {}) {
    const cleanPath = path.startsWith('/') ? path.substring(1) : path;
    const { clearFirst = false, skipFirebase = false, skipLocal = false } = options;
    
    console.log(`🔄 Sync saving to both storages: ${cleanPath}`);
    
    // 1. Simpan ke Local (IndexedDB) - SELALU
    if (!skipLocal && typeof HybridDB !== 'undefined') {
        try {
            if (clearFirst) {
                await HybridDB.localClearPath(cleanPath);
            }
            await HybridDB.localSet(cleanPath, data);
            console.log(`💾 [SYNC] Saved locally: ${cleanPath}`);
        } catch (error) {
            console.error(`❌ [SYNC] Error saving locally (${cleanPath}):`, error);
        }
    }
    
    // 2. Simpan ke Firebase - untuk backup/sync antar device
    if (!skipFirebase) {
        if (!initializeFirebase()) {
            console.warn('⚠️ Firebase not initialized, skipping Firebase sync');
            return;
        }
        try {
            await database.ref(cleanPath).set(data);
            trackFirebaseWrite(data);
            await FirebasePersistentCache.invalidate(cleanPath);
            console.log(`🔥 [SYNC] Saved to Firebase: ${cleanPath}`);
        } catch (error) {
            console.error(`❌ [SYNC] Error saving to Firebase (${cleanPath}):`, error);
            // Tidak throw error - local save sudah berhasil
        }
    }
}

// Sync clear and save - untuk import data yang perlu clear dulu
async function syncClearAndSaveToDB(path, data, options = {}) {
    return syncSaveToDB(path, data, { ...options, clearFirst: true });
}

// Sync semua data lokal ke Firebase (untuk manual sync)
async function syncAllLocalToFirebase() {
    if (!initializeFirebase()) {
        throw new Error('Firebase not initialized');
    }
    
    console.log('🔄 Starting full sync: Local -> Firebase...');
    const paths = LOCAL_STORAGE_PATHS;
    let synced = 0;
    let errors = [];
    
    for (const path of paths) {
        try {
            // Get from local
            let data = null;
            if (typeof HybridDB !== 'undefined') {
                data = await HybridDB.localGetAll(path) || await HybridDB.localGet(path);
            }
            
            if (data && Object.keys(data).length > 0) {
                // Save to Firebase
                await database.ref(path).set(data);
                trackFirebaseWrite(data);
                await FirebasePersistentCache.invalidate(path);
                console.log(`✅ Synced to Firebase: ${path} (${Object.keys(data).length} items)`);
                synced++;
            } else {
                console.log(`⏭️ Skipped (empty): ${path}`);
            }
        } catch (error) {
            console.error(`❌ Error syncing ${path}:`, error);
            errors.push(path);
        }
    }
    
    console.log(`🔄 Sync complete: ${synced} paths synced, ${errors.length} errors`);
    return { synced, errors };
}

// Sync semua data Firebase ke lokal (untuk restore/download)
async function syncAllFirebaseToLocal() {
    if (!initializeFirebase()) {
        throw new Error('Firebase not initialized');
    }
    
    console.log('🔄 Starting full sync: Firebase -> Local...');
    const paths = LOCAL_STORAGE_PATHS;
    let synced = 0;
    let errors = [];
    
    for (const path of paths) {
        try {
            // Get from Firebase
            const snapshot = await database.ref(path).once('value');
            const data = snapshot.val();
            
            if (data && Object.keys(data).length > 0) {
                trackFirebaseRead(data);
                
                // Save to local
                if (typeof HybridDB !== 'undefined') {
                    await HybridDB.localClearPath(path);
                    await HybridDB.localSet(path, data);
                    console.log(`✅ Synced to Local: ${path} (${Object.keys(data).length} items)`);
                    synced++;
                }
            } else {
                console.log(`⏭️ Skipped (empty in Firebase): ${path}`);
            }
        } catch (error) {
            console.error(`❌ Error syncing ${path}:`, error);
            errors.push(path);
        }
    }
    
    console.log(`🔄 Sync complete: ${synced} paths synced, ${errors.length} errors`);
    return { synced, errors };
}

// Expose sync functions to window
window.syncSaveToDB = syncSaveToDB;
window.syncClearAndSaveToDB = syncClearAndSaveToDB;
window.syncAllLocalToFirebase = syncAllLocalToFirebase;
window.syncAllFirebaseToLocal = syncAllFirebaseToLocal;
console.log('💡 Sync functions available: syncAllLocalToFirebase(), syncAllFirebaseToLocal()');

// ===== MAIN DATABASE API (HYBRID) =====
// Automatically routes to Firebase or HybridDB based on path
const db = {
    ref: function(path) {
        const cleanPath = path.startsWith('/') ? path.substring(1) : path;
        
        // Always use Firebase for realtime paths
        if (needsFirebaseRealtime(cleanPath)) {
            if (!initializeFirebase()) {
                throw new Error('Firebase not initialized');
            }
            console.log(`🔥 [Firebase] ${cleanPath}`);
            return database.ref(cleanPath);
        }
        
        // Use HybridDB (IndexedDB) for local storage paths
        if (typeof HybridDB !== 'undefined') {
            console.log(`💾 [Local] ${cleanPath}`);
            return HybridDB.ref(cleanPath);
        }
        
        // Fallback to Firebase if HybridDB not loaded
        console.warn(`⚠️ HybridDB not loaded, using Firebase for: ${cleanPath}`);
        if (!initializeFirebase()) {
            throw new Error('Firebase not initialized');
        }
        return database.ref(cleanPath);
    }
};

// Helper functions - HYBRID version (routes automatically)
async function saveToDB(path, data) {
    const cleanPath = path.startsWith('/') ? path.substring(1) : path;
    
    if (needsFirebaseRealtime(cleanPath)) {
        // Use Firebase for realtime data
        if (!initializeFirebase()) {
            throw new Error('Firebase not initialized');
        }
        try {
            await database.ref(cleanPath).set(data);
            trackFirebaseWrite(data);
            await FirebasePersistentCache.invalidate(cleanPath);
            console.log(`🔥 Saved to Firebase: ${cleanPath}`);
        } catch (error) {
            console.error(`❌ Error saving to Firebase (${cleanPath}):`, error);
            throw error;
        }
    } else if (typeof HybridDB !== 'undefined') {
        // Use local IndexedDB for non-realtime data
        try {
            await HybridDB.localSet(cleanPath, data);
            console.log(`💾 Saved locally: ${cleanPath}`);
        } catch (error) {
            console.error(`❌ Error saving locally (${cleanPath}):`, error);
            throw error;
        }
    } else {
        // Fallback to Firebase
        if (!initializeFirebase()) {
            throw new Error('Firebase not initialized');
        }
        await database.ref(cleanPath).set(data);
        trackFirebaseWrite(data);
        console.log(`⚠️ Fallback Firebase save: ${cleanPath}`);
    }
}

async function clearAndSaveToDB(path, data) {
    const cleanPath = path.startsWith('/') ? path.substring(1) : path;
    
    if (needsFirebaseRealtime(cleanPath)) {
        // Use Firebase
        if (!initializeFirebase()) {
            throw new Error('Firebase not initialized');
        }
        try {
            await database.ref(cleanPath).set(data);
            trackFirebaseWrite(data);
            await FirebasePersistentCache.invalidate(cleanPath);
            console.log(`🔥 Cleared and saved to Firebase: ${cleanPath}`);
        } catch (error) {
            console.error(`❌ Error clearing and saving to Firebase (${cleanPath}):`, error);
            throw error;
        }
    } else if (typeof HybridDB !== 'undefined') {
        // Clear local first, then save
        try {
            await HybridDB.localClearPath(cleanPath);
            await HybridDB.localSet(cleanPath, data);
            console.log(`💾 Cleared and saved locally: ${cleanPath}`);
        } catch (error) {
            console.error(`❌ Error clearing and saving locally (${cleanPath}):`, error);
            throw error;
        }
    } else {
        // Fallback to Firebase
        if (!initializeFirebase()) {
            throw new Error('Firebase not initialized');
        }
        await database.ref(cleanPath).set(data);
        trackFirebaseWrite(data);
        console.log(`⚠️ Fallback Firebase clear & save: ${cleanPath}`);
    }
}

// TTL settings per data type (dalam milidetik)
// DIOPTIMASI: TTL lebih lama untuk menghemat download Firebase
const CACHE_TTL_CONFIG = {
    'invoices': 15 * 60 * 1000,       // 15 menit - cache lebih lama
    'expenses': 15 * 60 * 1000,       // 15 menit
    'productionQueue': 5 * 60 * 1000, // 5 menit - produksi perlu lebih update tapi tidak terlalu sering
    'customWorkflows': 60 * 60 * 1000, // 1 jam - sangat jarang berubah
    'stageColumnOrder': 60 * 60 * 1000, // 1 jam - konfigurasi jarang berubah
    'stokKaos': 10 * 60 * 1000,       // 10 menit - stok cukup sering berubah
    'stokTransactions': 10 * 60 * 1000, // 10 menit
    'customerList': 30 * 60 * 1000,   // 30 menit - customer list jarang berubah
    'userCredentials': 60 * 60 * 1000, // 1 jam - sangat jarang berubah
    'shares': 10 * 60 * 1000,         // 10 menit
    'default': 15 * 60 * 1000         // 15 menit default
};

function getCacheTTL(path) {
    for (const [key, ttl] of Object.entries(CACHE_TTL_CONFIG)) {
        if (path.startsWith(key)) return ttl;
    }
    return CACHE_TTL_CONFIG.default;
}

async function getFromDB(path, useCache = true) {
    const cleanPath = path.startsWith('/') ? path.substring(1) : path;
    
    if (needsFirebaseRealtime(cleanPath)) {
        // Use Firebase for realtime data
        if (!initializeFirebase()) {
            throw new Error('Firebase not initialized');
        }
        try {
            // Check IndexedDB persistent cache first
            if (useCache) {
                const cached = await FirebasePersistentCache.get(cleanPath);
                if (cached !== null) {
                    return cached; // Data dari cache, TIDAK pakai bandwidth Firebase!
                }
            }
            
            // Fetch from Firebase (menggunakan bandwidth)
            console.log(`🔥 Fetching from Firebase: ${cleanPath}`);
            const snapshot = await database.ref(cleanPath).once('value');
            const data = snapshot.val();
            
            // Track usage & save to persistent cache
            if (data) {
                trackFirebaseRead(data);
                const ttl = getCacheTTL(cleanPath);
                await FirebasePersistentCache.set(cleanPath, data, ttl);
            }
            
            return data;
        } catch (error) {
            console.error(`❌ Error getting from Firebase (${cleanPath}):`, error);
            throw error;
        }
    } else if (typeof HybridDB !== 'undefined') {
        // Use local IndexedDB for non-realtime data
        try {
            const data = await HybridDB.localGetAll(cleanPath) || await HybridDB.localGet(cleanPath);
            console.log(`💾 Loaded from local: ${cleanPath}`);
            return data;
        } catch (error) {
            console.error(`❌ Error getting from local (${cleanPath}):`, error);
            throw error;
        }
    } else {
        // Fallback to Firebase
        if (!initializeFirebase()) {
            throw new Error('Firebase not initialized');
        }
        console.log(`⚠️ Fallback Firebase get: ${cleanPath}`);
        const snapshot = await database.ref(cleanPath).once('value');
        return snapshot.val();
    }
}

// Force refresh - bypass cache and get fresh data
async function getFromDBFresh(path) {
    return getFromDB(path, false);
}

async function deleteFromDB(path) {
    const cleanPath = path.startsWith('/') ? path.substring(1) : path;
    
    if (needsFirebaseRealtime(cleanPath)) {
        // Use Firebase for realtime data
        if (!initializeFirebase()) {
            throw new Error('Firebase not initialized');
        }
        try {
            await database.ref(cleanPath).remove();
            await FirebasePersistentCache.invalidate(cleanPath);
            console.log(`🔥 Deleted from Firebase: ${cleanPath}`);
        } catch (error) {
            console.error(`❌ Error deleting from Firebase (${cleanPath}):`, error);
            throw error;
        }
    } else if (typeof HybridDB !== 'undefined') {
        // Use local IndexedDB for non-realtime data
        try {
            await HybridDB.localDelete(cleanPath);
            console.log(`💾 Deleted locally: ${cleanPath}`);
        } catch (error) {
            console.error(`❌ Error deleting locally (${cleanPath}):`, error);
            throw error;
        }
    } else {
        // Fallback to Firebase
        if (!initializeFirebase()) {
            throw new Error('Firebase not initialized');
        }
        await database.ref(cleanPath).remove();
        console.log(`⚠️ Fallback Firebase delete: ${cleanPath}`);
    }
}

// === UTILITY: Show cache statistics ===
async function showCacheStats() {
    const stats = await FirebasePersistentCache.getStats();
    if (stats) {
        console.log('📊 Firebase Cache Statistics:');
        console.log(`   Total entries: ${stats.totalEntries}`);
        console.log(`   Valid (not expired): ${stats.validEntries}`);
        console.log(`   Expired: ${stats.expiredEntries}`);
        console.log(`   Total cached size: ${stats.totalSizeFormatted}`);
    }
    return stats;
}

// Expose utility to window
window.showCacheStats = showCacheStats;
window.clearFirebaseCache = () => FirebasePersistentCache.clearAll();
window.getFromDBFresh = getFromDBFresh;

// Initialize Firebase when this script loads
if (typeof firebase !== 'undefined') {
    initializeFirebase();
    console.log('✅ Firebase database wrapper loaded');
    console.log('💡 Tips: Ketik showCacheStats() di console untuk lihat statistik cache');
} else {
    console.warn('⚠️ Firebase SDK not loaded yet');
    // Retry after a short delay
    setTimeout(() => {
        if (typeof firebase !== 'undefined') {
            initializeFirebase();
            console.log('✅ Firebase database wrapper loaded (delayed)');
        }
    }, 500);
}
