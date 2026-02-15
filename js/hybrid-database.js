// Hybrid Database System - Hemat Firebase dengan IndexedDB
// Firebase untuk data realtime (shares, productionQueue)
// IndexedDB untuk data lokal (invoices, expenses, stok, dll)

// === CONFIGURATION ===
const HybridDB = {
  // Data yang butuh Firebase Realtime
  FIREBASE_PATHS: ['shares', 'productionQueue'],
  
  // Data yang disimpan di IndexedDB (tidak butuh realtime)
  INDEXEDDB_PATHS: [
    'invoices',
    'expenses', 
    'customerList',
    'userCredentials',
    'customWorkflows',
    'stageColumnOrder',
    'stokKaos',
    'stokTransactions'
  ],
  
  // IndexedDB Configuration
  DB_NAME: 'KanvasMerchHybridDB',
  DB_VERSION: 2,
  STORE_NAME: 'localData',
  
  // Instance
  localDB: null,
  isInitialized: false,
  
  // === INITIALIZATION ===
  async init() {
    if (this.isInitialized && this.localDB) {
      return this.localDB;
    }
    
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.DB_NAME, this.DB_VERSION);
      
      request.onerror = () => {
        console.error('❌ HybridDB IndexedDB error:', request.error);
        reject(request.error);
      };
      
      request.onsuccess = () => {
        this.localDB = request.result;
        this.isInitialized = true;
        console.log('✅ HybridDB IndexedDB ready');
        resolve(this.localDB);
      };
      
      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        
        // Create local data store
        if (!db.objectStoreNames.contains(this.STORE_NAME)) {
          const store = db.createObjectStore(this.STORE_NAME, { keyPath: 'path' });
          store.createIndex('path', 'path', { unique: true });
          store.createIndex('lastModified', 'lastModified', { unique: false });
          console.log('✅ HybridDB store created');
        }
        
        // Create sync metadata store
        if (!db.objectStoreNames.contains('syncMeta')) {
          const syncStore = db.createObjectStore('syncMeta', { keyPath: 'key' });
          console.log('✅ Sync metadata store created');
        }
      };
    });
  },
  
  // === PATH ROUTING ===
  // Determine if path should use Firebase or IndexedDB
  shouldUseFirebase(path) {
    const rootPath = path.split('/')[0];
    return this.FIREBASE_PATHS.includes(rootPath);
  },
  
  shouldUseIndexedDB(path) {
    const rootPath = path.split('/')[0];
    return this.INDEXEDDB_PATHS.includes(rootPath);
  },
  
  // === LOCAL INDEXEDDB OPERATIONS ===
  async localGet(path) {
    await this.init();
    
    return new Promise((resolve) => {
      const tx = this.localDB.transaction([this.STORE_NAME], 'readonly');
      const store = tx.objectStore(this.STORE_NAME);
      const request = store.get(path);
      
      request.onsuccess = () => {
        const result = request.result;
        resolve(result ? result.data : null);
      };
      
      request.onerror = () => resolve(null);
    });
  },
  
  async localSet(path, data) {
    await this.init();
    
    return new Promise((resolve, reject) => {
      const tx = this.localDB.transaction([this.STORE_NAME], 'readwrite');
      const store = tx.objectStore(this.STORE_NAME);
      
      const entry = {
        path: path,
        data: data,
        lastModified: Date.now()
      };
      
      const request = store.put(entry);
      
      tx.oncomplete = () => {
        console.log(`💾 Local saved: ${path}`);
        resolve(true);
      };
      
      tx.onerror = () => reject(tx.error);
    });
  },
  
  async localDelete(path) {
    await this.init();
    
    return new Promise((resolve) => {
      const tx = this.localDB.transaction([this.STORE_NAME], 'readwrite');
      const store = tx.objectStore(this.STORE_NAME);
      store.delete(path);
      
      tx.oncomplete = () => {
        console.log(`🗑️ Local deleted: ${path}`);
        resolve(true);
      };
      
      tx.onerror = () => resolve(false);
    });
  },
  
  async localGetAll(pathPrefix) {
    await this.init();
    
    return new Promise((resolve) => {
      const tx = this.localDB.transaction([this.STORE_NAME], 'readonly');
      const store = tx.objectStore(this.STORE_NAME);
      const request = store.openCursor();
      const results = {};
      
      request.onsuccess = (event) => {
        const cursor = event.target.result;
        if (cursor) {
          const entryPath = cursor.value.path;
          if (entryPath === pathPrefix || entryPath.startsWith(pathPrefix + '/')) {
            if (entryPath === pathPrefix) {
              // Root data
              Object.assign(results, cursor.value.data || {});
            } else {
              // Child data
              const key = entryPath.substring(pathPrefix.length + 1);
              if (key && !key.includes('/')) {
                results[key] = cursor.value.data;
              }
            }
          }
          cursor.continue();
        } else {
          resolve(Object.keys(results).length > 0 ? results : null);
        }
      };
      
      request.onerror = () => resolve(null);
    });
  },
  
  async localClearPath(pathPrefix) {
    await this.init();
    
    return new Promise((resolve) => {
      const tx = this.localDB.transaction([this.STORE_NAME], 'readwrite');
      const store = tx.objectStore(this.STORE_NAME);
      const request = store.openCursor();
      let deletedCount = 0;
      
      request.onsuccess = (event) => {
        const cursor = event.target.result;
        if (cursor) {
          const entryPath = cursor.value.path;
          if (entryPath === pathPrefix || entryPath.startsWith(pathPrefix + '/')) {
            store.delete(entryPath);
            deletedCount++;
          }
          cursor.continue();
        } else {
          console.log(`🗑️ Cleared ${deletedCount} entries from ${pathPrefix}`);
          resolve(deletedCount);
        }
      };
      
      request.onerror = () => resolve(0);
    });
  },
  
  // Generate Firebase-like push key
  generatePushKey() {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substring(2, 9);
    return `-${timestamp}${random}`;
  },
  
  // === SYNC METADATA ===
  async setSyncMeta(key, value) {
    await this.init();
    
    return new Promise((resolve) => {
      const tx = this.localDB.transaction(['syncMeta'], 'readwrite');
      const store = tx.objectStore('syncMeta');
      store.put({ key, value, updatedAt: Date.now() });
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    });
  },
  
  async getSyncMeta(key) {
    await this.init();
    
    return new Promise((resolve) => {
      const tx = this.localDB.transaction(['syncMeta'], 'readonly');
      const store = tx.objectStore('syncMeta');
      const request = store.get(key);
      request.onsuccess = () => resolve(request.result?.value || null);
      request.onerror = () => resolve(null);
    });
  },
  
  // === MAIN API - Firebase-compatible ===
  ref(path) {
    const cleanPath = path.startsWith('/') ? path.substring(1) : path;
    const useFirebase = this.shouldUseFirebase(cleanPath);
    const self = this;
    
    // If Firebase path and Firebase is available, use Firebase
    if (useFirebase && typeof database !== 'undefined' && database) {
      console.log(`🔥 Firebase: ${cleanPath}`);
      return database.ref(cleanPath);
    }
    
    // Otherwise use local IndexedDB
    console.log(`💾 IndexedDB: ${cleanPath}`);
    
    return {
      // Read data
      once: async function(eventType) {
        if (eventType !== 'value') {
          throw new Error('Only "value" event type is supported');
        }
        
        try {
          // Try to get exact path first
          let data = await self.localGet(cleanPath);
          
          // If not found and path has '/', try to get from parent collection
          if (data === null && cleanPath.includes('/')) {
            const parts = cleanPath.split('/');
            const parentPath = parts[0];
            const childKey = parts.slice(1).join('/');
            
            // Get all data from parent collection
            const parentData = await self.localGetAll(parentPath);
            if (parentData && parentData[childKey]) {
              data = parentData[childKey];
            }
          }
          
          // For collection roots (no '/'), also assemble children
          if (!cleanPath.includes('/')) {
            const allData = await self.localGetAll(cleanPath);
            if (allData) {
              if (data && typeof data === 'object') {
                data = { ...data, ...allData };
              } else {
                data = allData;
              }
            }
          }
          
          return {
            val: () => data,
            exists: () => data !== null && data !== undefined
          };
        } catch (error) {
          console.error(`Error reading ${cleanPath}:`, error);
          return { val: () => null, exists: () => false };
        }
      },
      
      // Write data (overwrite)
      set: async function(data) {
        try {
          // Save to exact path
          await self.localSet(cleanPath, data);
        } catch (error) {
          console.error(`Error writing ${cleanPath}:`, error);
          throw error;
        }
      },
      
      // Update data (merge)
      update: async function(updates) {
        try {
          // Try to get existing data
          let existing = await self.localGet(cleanPath);
          
          // If not found and path has '/', try to get from parent collection
          if (existing === null && cleanPath.includes('/')) {
            const parts = cleanPath.split('/');
            const parentPath = parts[0];
            const childKey = parts.slice(1).join('/');
            
            const parentData = await self.localGetAll(parentPath);
            if (parentData && parentData[childKey]) {
              existing = parentData[childKey];
            }
          }
          
          const merged = { ...(existing || {}), ...updates };
          await self.localSet(cleanPath, merged);
        } catch (error) {
          console.error(`Error updating ${cleanPath}:`, error);
          throw error;
        }
      },
      
      // Delete data
      remove: async function() {
        try {
          await self.localDelete(cleanPath);
        } catch (error) {
          console.error(`Error removing ${cleanPath}:`, error);
          throw error;
        }
      },
      
      // Push new child with auto-generated key
      push: function() {
        const key = self.generatePushKey();
        const childPath = cleanPath ? `${cleanPath}/${key}` : key;
        
        return {
          key: key,
          set: async function(data) {
            try {
              await self.localSet(childPath, data);
              return key;
            } catch (error) {
              console.error(`Error pushing to ${childPath}:`, error);
              throw error;
            }
          }
        };
      },
      
      // Child reference
      child: function(childPath) {
        const newPath = cleanPath ? `${cleanPath}/${childPath}` : childPath;
        return self.ref(newPath);
      }
    };
  }
};

// === HYBRID DATABASE WRAPPER FUNCTIONS ===
// These are optional functions that can be used directly
// Main app uses saveToDB/getFromDB from firebase-config.js which handles routing

async function hybridSaveToDB(path, data) {
  if (HybridDB.shouldUseFirebase(path)) {
    // Use Firebase (realtime data) - requires firebase-config.js loaded
    if (typeof initializeFirebase === 'undefined' || typeof database === 'undefined') {
      console.warn('⚠️ Firebase not loaded yet, waiting...');
      return new Promise((resolve) => {
        setTimeout(async () => {
          await hybridSaveToDB(path, data);
          resolve();
        }, 500);
      });
    }
    if (!initializeFirebase()) {
      throw new Error('Firebase not initialized');
    }
    await database.ref(path).set(data);
    if (typeof trackFirebaseWrite === 'function') trackFirebaseWrite(data);
    if (typeof FirebasePersistentCache !== 'undefined') await FirebasePersistentCache.invalidate(path);
    console.log(`🔥 Saved to Firebase: ${path}`);
  } else {
    // Use local IndexedDB
    await HybridDB.localSet(path, data);
    console.log(`💾 Saved locally: ${path}`);
  }
}

async function hybridClearAndSaveToDB(path, data) {
  if (HybridDB.shouldUseFirebase(path)) {
    // Use Firebase - requires firebase-config.js loaded
    if (typeof initializeFirebase === 'undefined' || typeof database === 'undefined') {
      console.warn('⚠️ Firebase not loaded yet, waiting...');
      return new Promise((resolve) => {
        setTimeout(async () => {
          await hybridClearAndSaveToDB(path, data);
          resolve();
        }, 500);
      });
    }
    if (!initializeFirebase()) {
      throw new Error('Firebase not initialized');
    }
    await database.ref(path).set(data);
    if (typeof trackFirebaseWrite === 'function') trackFirebaseWrite(data);
    if (typeof FirebasePersistentCache !== 'undefined') await FirebasePersistentCache.invalidate(path);
    console.log(`🔥 Cleared and saved to Firebase: ${path}`);
  } else {
    // Clear local first, then save
    await HybridDB.localClearPath(path);
    await HybridDB.localSet(path, data);
    console.log(`💾 Cleared and saved locally: ${path}`);
  }
}

async function hybridGetFromDB(path, useCache = true) {
  if (HybridDB.shouldUseFirebase(path)) {
    // Use Firebase with cache - requires firebase-config.js loaded
    if (typeof initializeFirebase === 'undefined' || typeof database === 'undefined') {
      console.warn('⚠️ Firebase not loaded yet for get');
      return null;
    }
    if (!initializeFirebase()) {
      throw new Error('Firebase not initialized');
    }
    
    if (useCache && typeof FirebasePersistentCache !== 'undefined') {
      const cached = await FirebasePersistentCache.get(path);
      if (cached !== null) {
        return cached;
      }
    }
    
    console.log(`🔥 Fetching from Firebase: ${path}`);
    const snapshot = await database.ref(path).once('value');
    const data = snapshot.val();
    
    if (data) {
      if (typeof trackFirebaseRead === 'function') trackFirebaseRead(data);
      if (typeof getCacheTTL === 'function' && typeof FirebasePersistentCache !== 'undefined') {
        const ttl = getCacheTTL(path);
        await FirebasePersistentCache.set(path, data, ttl);
      }
    }
    
    return data;
  } else {
    // Use local IndexedDB
    const data = await HybridDB.localGetAll(path) || await HybridDB.localGet(path);
    console.log(`💾 Loaded from local: ${path}`);
    return data;
  }
}

async function hybridDeleteFromDB(path) {
  if (HybridDB.shouldUseFirebase(path)) {
    // Use Firebase - requires firebase-config.js loaded
    if (typeof initializeFirebase === 'undefined' || typeof database === 'undefined') {
      console.warn('⚠️ Firebase not loaded yet for delete');
      return;
    }
    if (!initializeFirebase()) {
      throw new Error('Firebase not initialized');
    }
    await database.ref(path).remove();
    if (typeof FirebasePersistentCache !== 'undefined') await FirebasePersistentCache.invalidate(path);
    console.log(`🔥 Deleted from Firebase: ${path}`);
  } else {
    // Use local
    await HybridDB.localDelete(path);
    console.log(`💾 Deleted locally: ${path}`);
  }
}

// === EXPORT/IMPORT FUNCTIONS ===
// Export all local data for backup
async function exportLocalData() {
  await HybridDB.init();
  
  const exportData = {};
  
  for (const path of HybridDB.INDEXEDDB_PATHS) {
    const data = await HybridDB.localGetAll(path);
    if (data && Object.keys(data).length > 0) {
      exportData[path] = data;
    }
  }
  
  return exportData;
}

// Import data to local storage
async function importLocalData(data) {
  await HybridDB.init();
  
  for (const [path, pathData] of Object.entries(data)) {
    if (HybridDB.INDEXEDDB_PATHS.includes(path)) {
      await HybridDB.localClearPath(path);
      await HybridDB.localSet(path, pathData);
      console.log(`✅ Imported: ${path}`);
    }
  }
}

// === SYNC STATUS INDICATOR ===
function getStorageInfo(path) {
  if (HybridDB.shouldUseFirebase(path)) {
    return { type: 'firebase', icon: '🔥', label: 'Firebase Realtime' };
  } else {
    return { type: 'local', icon: '💾', label: 'Local IndexedDB' };
  }
}

// === STATISTICS ===
async function getHybridDBStats() {
  await HybridDB.init();
  
  const stats = {
    local: {
      paths: {},
      totalSize: 0,
      totalEntries: 0
    },
    firebase: {
      paths: HybridDB.FIREBASE_PATHS
    }
  };
  
  // Get local stats
  return new Promise((resolve) => {
    const tx = HybridDB.localDB.transaction([HybridDB.STORE_NAME], 'readonly');
    const store = tx.objectStore(HybridDB.STORE_NAME);
    const request = store.openCursor();
    
    request.onsuccess = (event) => {
      const cursor = event.target.result;
      if (cursor) {
        const path = cursor.value.path;
        const rootPath = path.split('/')[0];
        const dataSize = new Blob([JSON.stringify(cursor.value.data)]).size;
        
        if (!stats.local.paths[rootPath]) {
          stats.local.paths[rootPath] = { count: 0, size: 0 };
        }
        stats.local.paths[rootPath].count++;
        stats.local.paths[rootPath].size += dataSize;
        stats.local.totalSize += dataSize;
        stats.local.totalEntries++;
        
        cursor.continue();
      } else {
        // Format sizes
        stats.local.totalSizeFormatted = formatBytes(stats.local.totalSize);
        for (const [path, pathStats] of Object.entries(stats.local.paths)) {
          pathStats.sizeFormatted = formatBytes(pathStats.size);
        }
        resolve(stats);
      }
    };
    
    request.onerror = () => resolve(stats);
  });
}

function formatBytes(bytes) {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// === MIGRATION: Firebase to Local IndexedDB ===
// Migrates non-realtime data from Firebase to local storage (one-time)
async function migrateFirebaseToLocal() {
  console.log('🔄 Checking for Firebase data to migrate to local storage...');
  
  // Check if migration already done
  const migrationDone = await HybridDB.getSyncMeta('firebaseMigrationDone');
  if (migrationDone) {
    console.log('ℹ️ Firebase migration already completed');
    return { migrated: false, message: 'Already migrated' };
  }
  
  // Wait for Firebase to be available
  if (typeof firebase === 'undefined' || typeof database === 'undefined') {
    console.warn('⚠️ Firebase not available for migration');
    return { migrated: false, message: 'Firebase not available' };
  }
  
  const pathsToMigrate = HybridDB.INDEXEDDB_PATHS;
  let migratedCount = 0;
  const results = {};
  
  for (const path of pathsToMigrate) {
    try {
      // Check if local data already exists
      const existingLocal = await HybridDB.localGetAll(path);
      if (existingLocal && Object.keys(existingLocal).length > 0) {
        console.log(`ℹ️ ${path}: Local data exists, skipping`);
        results[path] = { status: 'skipped', reason: 'local data exists' };
        continue;
      }
      
      // Fetch from Firebase
      console.log(`🔥 Fetching ${path} from Firebase...`);
      const snapshot = await database.ref(path).once('value');
      const firebaseData = snapshot.val();
      
      if (firebaseData && Object.keys(firebaseData).length > 0) {
        // Save to local IndexedDB
        await HybridDB.localSet(path, firebaseData);
        migratedCount++;
        console.log(`✅ Migrated ${path} to local storage (${Object.keys(firebaseData).length} items)`);
        results[path] = { status: 'migrated', itemCount: Object.keys(firebaseData).length };
      } else {
        console.log(`ℹ️ ${path}: No data in Firebase`);
        results[path] = { status: 'skipped', reason: 'no firebase data' };
      }
    } catch (error) {
      console.error(`❌ Error migrating ${path}:`, error);
      results[path] = { status: 'error', error: error.message };
    }
  }
  
  // Mark migration as done
  if (migratedCount > 0) {
    await HybridDB.setSyncMeta('firebaseMigrationDone', true);
    await HybridDB.setSyncMeta('firebaseMigrationDate', new Date().toISOString());
    console.log(`✅ Migration complete: ${migratedCount} paths migrated`);
  } else {
    console.log('ℹ️ No data to migrate');
  }
  
  return { migrated: migratedCount > 0, count: migratedCount, results };
}

// Force re-migration (for testing or updates)
async function forceMigrateFirebaseToLocal() {
  await HybridDB.setSyncMeta('firebaseMigrationDone', false);
  return migrateFirebaseToLocal();
}

// Check data source status for all paths
async function checkDataSources() {
  const status = {
    firebase: {},
    local: {},
    recommendation: {}
  };
  
  // Check Firebase paths
  for (const path of HybridDB.FIREBASE_PATHS) {
    status.firebase[path] = '🔥 Realtime (Firebase)';
    status.recommendation[path] = 'Keep in Firebase - needs realtime updates';
  }
  
  // Check local paths
  for (const path of HybridDB.INDEXEDDB_PATHS) {
    const localData = await HybridDB.localGetAll(path);
    const hasLocal = localData && Object.keys(localData).length > 0;
    status.local[path] = hasLocal 
      ? `💾 Local (${Object.keys(localData).length} items)` 
      : '❌ No local data';
    status.recommendation[path] = 'Local storage - no realtime needed';
  }
  
  console.table(status.firebase);
  console.table(status.local);
  console.table(status.recommendation);
  
  return status;
}

// === INITIALIZE ===
HybridDB.init().then(async () => {
  console.log('✅ HybridDB initialized');
  console.log('🔥 Firebase paths:', HybridDB.FIREBASE_PATHS.join(', '));
  console.log('💾 Local paths:', HybridDB.INDEXEDDB_PATHS.join(', '));
  
  // Auto-run migration after Firebase is ready
  setTimeout(async () => {
    if (typeof firebase !== 'undefined' && typeof database !== 'undefined') {
      await migrateFirebaseToLocal();
    }
  }, 2000); // Wait 2 seconds for Firebase to initialize
});

// ============================================================
// === CLOUD SYNC SYSTEM - Sinkronisasi Data Antar Device ===
// ============================================================

const CloudSync = {
  // Cloud backup path in Firebase
  CLOUD_BACKUP_PATH: 'cloudBackup',
  
  // Device ID untuk identifikasi
  deviceId: null,
  
  // Get or generate device ID
  getDeviceId() {
    if (this.deviceId) return this.deviceId;
    
    let stored = localStorage.getItem('kanvas_device_id');
    if (!stored) {
      stored = 'device_' + Date.now().toString(36) + '_' + Math.random().toString(36).substring(2, 8);
      localStorage.setItem('kanvas_device_id', stored);
    }
    this.deviceId = stored;
    return stored;
  },
  
  // Get device name (user can customize)
  getDeviceName() {
    return localStorage.getItem('kanvas_device_name') || this.getDeviceId();
  },
  
  setDeviceName(name) {
    localStorage.setItem('kanvas_device_name', name);
  },
  
  // === UPLOAD TO CLOUD ===
  // Upload semua data lokal ke Firebase cloud backup
  // Menggunakan chunking untuk menghindari "Write too large" error
  async uploadToCloud(progressCallback = null) {
    if (typeof database === 'undefined' || !database) {
      throw new Error('Firebase not available');
    }
    
    const deviceId = this.getDeviceId();
    const deviceName = this.getDeviceName();
    const timestamp = Date.now();
    const pathsToSync = HybridDB.INDEXEDDB_PATHS;
    
    const metadata = {
      deviceId: deviceId,
      deviceName: deviceName,
      uploadedAt: timestamp,
      uploadedAtISO: new Date(timestamp).toISOString(),
      version: 3,
      pathCount: pathsToSync.length,
      paths: []
    };
    
    let completed = 0;
    const total = pathsToSync.length;
    let uploadedPaths = 0;
    
    // Helper: Upload data in chunks (max 50 items per chunk)
    const uploadInChunks = async (basePath, data, chunkSize = 50) => {
      const keys = Object.keys(data);
      const totalChunks = Math.ceil(keys.length / chunkSize);
      
      for (let i = 0; i < totalChunks; i++) {
        const chunkKeys = keys.slice(i * chunkSize, (i + 1) * chunkSize);
        const chunkData = {};
        chunkKeys.forEach(key => {
          chunkData[key] = data[key];
        });
        
        // Upload chunk using update (merge) instead of set
        await database.ref(basePath).update(chunkData);
        console.log(`  📦 Chunk ${i + 1}/${totalChunks} uploaded (${chunkKeys.length} items)`);
      }
    };
    
    // Upload each path separately
    for (const path of pathsToSync) {
      try {
        const localData = await HybridDB.localGetAll(path) || await HybridDB.localGet(path);
        if (localData && Object.keys(localData).length > 0) {
          const itemCount = Object.keys(localData).length;
          console.log(`📤 Uploading: ${path} (${itemCount} items)...`);
          
          // Use chunking for large datasets (more than 50 items)
          if (itemCount > 50) {
            // Clear existing data first
            await database.ref(`${this.CLOUD_BACKUP_PATH}/latest/data/${path}`).remove();
            // Upload in chunks
            await uploadInChunks(`${this.CLOUD_BACKUP_PATH}/latest/data/${path}`, localData, 50);
          } else {
            // Small dataset - upload directly
            await database.ref(`${this.CLOUD_BACKUP_PATH}/latest/data/${path}`).set(localData);
          }
          
          metadata.paths.push({
            name: path,
            itemCount: itemCount
          });
          uploadedPaths++;
          console.log(`✅ Uploaded: ${path}`);
        }
        completed++;
        if (progressCallback) progressCallback(completed, total, path);
      } catch (error) {
        console.error(`❌ Error uploading ${path}:`, error);
        // Continue with other paths
      }
    }
    
    // Upload metadata separately (small payload)
    try {
      await database.ref(`${this.CLOUD_BACKUP_PATH}/latest/metadata`).set(metadata);
      
      // Update device registry
      await database.ref(`${this.CLOUD_BACKUP_PATH}/devices/${deviceId}`).set({
        deviceName: deviceName,
        lastUpload: timestamp,
        lastUploadISO: new Date(timestamp).toISOString()
      });
      
      console.log(`☁️ Upload complete! ${uploadedPaths} paths synced to cloud at ${new Date(timestamp).toLocaleString()}`);
      
      return {
        success: true,
        timestamp: timestamp,
        pathCount: uploadedPaths,
        message: `Data berhasil diupload ke cloud (${uploadedPaths} kategori)`
      };
    } catch (error) {
      console.error('❌ Cloud upload error:', error);
      throw error;
    }
  },
  
  // === DOWNLOAD FROM CLOUD ===
  // Download data dari cloud ke device ini
  // SAFE VERSION: Backup dulu, validasi, baru restore. Rollback jika gagal.
  async downloadFromCloud(progressCallback = null, options = {}) {
    const { 
      timeout = 30000,      // 30 detik timeout per path
      retryCount = 3,       // Retry 3x jika gagal
      skipBackup = false    // Skip backup untuk force download
    } = options;
    
    if (typeof database === 'undefined' || !database) {
      throw new Error('Firebase not available');
    }
    
    // === PHASE 1: BACKUP DATA LOKAL DULU ===
    console.log('🔒 Phase 1: Backing up local data before download...');
    const localBackup = {};
    let backupSuccess = false;
    
    if (!skipBackup) {
      try {
        for (const path of HybridDB.INDEXEDDB_PATHS) {
          const localData = await HybridDB.localGetAll(path) || await HybridDB.localGet(path);
          if (localData && Object.keys(localData).length > 0) {
            localBackup[path] = JSON.parse(JSON.stringify(localData)); // Deep copy
          }
        }
        backupSuccess = true;
        console.log(`✅ Local backup created (${Object.keys(localBackup).length} paths)`);
      } catch (backupError) {
        console.warn('⚠️ Could not create local backup:', backupError);
      }
    }
    
    try {
      // === PHASE 2: DOWNLOAD METADATA ===
      console.log('📋 Phase 2: Fetching cloud metadata...');
      const metaSnapshot = await this._fetchWithTimeout(
        database.ref(`${this.CLOUD_BACKUP_PATH}/latest/metadata`).once('value'),
        timeout,
        'Metadata fetch timeout'
      );
      const metadata = metaSnapshot.val();
      
      if (!metadata) {
        return {
          success: false,
          message: 'Tidak ada data backup di cloud'
        };
      }
      
      console.log(`☁️ Found cloud backup from ${metadata.deviceName} at ${metadata.uploadedAtISO}`);
      
      // Get list of paths from metadata or use default
      const pathsToRestore = metadata.paths 
        ? metadata.paths.map(p => p.name) 
        : HybridDB.INDEXEDDB_PATHS;
      
      // === PHASE 3: DOWNLOAD SEMUA DATA CLOUD DULU (TANPA MODIFY LOKAL) ===
      console.log('📥 Phase 3: Downloading all cloud data (validating before apply)...');
      const cloudDataCache = {};
      let completed = 0;
      const total = pathsToRestore.length;
      const failedPaths = [];
      
      for (const path of pathsToRestore) {
        try {
          const cloudPathData = await this._fetchWithRetry(
            () => database.ref(`${this.CLOUD_BACKUP_PATH}/latest/data/${path}`).once('value'),
            retryCount,
            timeout,
            path
          );
          
          const data = cloudPathData.val();
          if (data && Object.keys(data).length > 0) {
            // Validate data structure
            if (this._validateData(path, data)) {
              cloudDataCache[path] = data;
              console.log(`✅ Downloaded & validated: ${path} (${Object.keys(data).length} items)`);
            } else {
              console.warn(`⚠️ Invalid data structure for ${path}, skipping`);
              failedPaths.push({ path, reason: 'invalid_structure' });
            }
          }
          completed++;
          if (progressCallback) progressCallback(completed, total, path, 'downloading');
        } catch (error) {
          console.error(`❌ Failed to download ${path}:`, error.message);
          failedPaths.push({ path, reason: error.message });
        }
      }
      
      // === PHASE 4: CHECK IF DOWNLOAD WAS SUCCESSFUL ENOUGH ===
      const downloadedCount = Object.keys(cloudDataCache).length;
      const expectedCount = metadata.paths ? metadata.paths.length : pathsToRestore.length;
      const successRate = downloadedCount / expectedCount;
      
      console.log(`📊 Download result: ${downloadedCount}/${expectedCount} paths (${Math.round(successRate * 100)}%)`);
      
      if (successRate < 0.5 && backupSuccess) {
        // Less than 50% downloaded - don't apply, keep local data
        console.error('❌ Download incomplete (<50%), keeping local data');
        return {
          success: false,
          partial: true,
          downloadedCount,
          expectedCount,
          failedPaths,
          message: `Download gagal: hanya ${downloadedCount}/${expectedCount} data berhasil. Data lokal tidak diubah.`
        };
      }
      
      // === PHASE 5: APPLY DOWNLOADED DATA TO LOCAL ===
      console.log('💾 Phase 5: Applying downloaded data to local storage...');
      let restoredCount = 0;
      const restoreErrors = [];
      
      for (const [path, data] of Object.entries(cloudDataCache)) {
        try {
          await HybridDB.localClearPath(path);
          await HybridDB.localSet(path, data);
          restoredCount++;
          if (progressCallback) progressCallback(restoredCount, downloadedCount, path, 'applying');
        } catch (restoreError) {
          console.error(`❌ Failed to restore ${path}:`, restoreError);
          restoreErrors.push(path);
        }
      }
      
      // === PHASE 6: ROLLBACK IF RESTORE FAILED ===
      if (restoreErrors.length > 0 && backupSuccess) {
        console.warn(`⚠️ ${restoreErrors.length} paths failed to restore, attempting rollback...`);
        for (const path of restoreErrors) {
          if (localBackup[path]) {
            try {
              await HybridDB.localClearPath(path);
              await HybridDB.localSet(path, localBackup[path]);
              console.log(`🔄 Rolled back: ${path}`);
            } catch (e) {
              console.error(`❌ Rollback failed for ${path}`);
            }
          }
        }
      }
      
      // Update local sync metadata
      await HybridDB.setSyncMeta('lastCloudSync', Date.now());
      await HybridDB.setSyncMeta('lastCloudSyncFrom', metadata.deviceId);
      
      // Save backup info for potential manual recovery
      if (backupSuccess && Object.keys(localBackup).length > 0) {
        await HybridDB.setSyncMeta('lastLocalBackup', {
          timestamp: Date.now(),
          paths: Object.keys(localBackup)
        });
      }
      
      console.log(`☁️ Download complete! ${restoredCount} paths restored`);
      
      return {
        success: true,
        timestamp: metadata.uploadedAt,
        sourceDevice: metadata.deviceName,
        pathCount: restoredCount,
        failedPaths: failedPaths.length > 0 ? failedPaths : undefined,
        message: `Data berhasil didownload dari ${metadata.deviceName} (${restoredCount} kategori)`
      };
      
    } catch (error) {
      console.error('❌ Cloud download error:', error);
      
      // === ROLLBACK ON CRITICAL ERROR ===
      if (backupSuccess && Object.keys(localBackup).length > 0) {
        console.log('🔄 Attempting full rollback due to critical error...');
        const rollbackResult = await this.rollbackFromBackup(localBackup);
        if (rollbackResult.success) {
          console.log('✅ Rollback successful - local data restored');
        }
      }
      
      throw new Error(`Download gagal: ${error.message}. Data lokal telah di-rollback.`);
    }
  },
  
  // Helper: Fetch with timeout
  async _fetchWithTimeout(promise, timeout, errorMsg) {
    return Promise.race([
      promise,
      new Promise((_, reject) => 
        setTimeout(() => reject(new Error(errorMsg || 'Request timeout')), timeout)
      )
    ]);
  },
  
  // Helper: Fetch with retry
  async _fetchWithRetry(fetchFn, maxRetries, timeout, pathName) {
    let lastError;
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await this._fetchWithTimeout(fetchFn(), timeout, `Timeout downloading ${pathName}`);
      } catch (error) {
        lastError = error;
        if (attempt < maxRetries) {
          console.log(`⏳ Retry ${attempt}/${maxRetries} for ${pathName}...`);
          await new Promise(r => setTimeout(r, 1000 * attempt)); // Exponential backoff
        }
      }
    }
    throw lastError;
  },
  
  // Helper: Validate data structure
  _validateData(path, data) {
    if (!data || typeof data !== 'object') return false;
    
    // Basic validation - check if it's a valid object with some content
    const keys = Object.keys(data);
    if (keys.length === 0) return false;
    
    // Path-specific validation
    if (path === 'invoices') {
      // Invoices should have invoice-like structures
      const sampleKey = keys[0];
      const sample = data[sampleKey];
      return sample && (sample.invoiceNo || sample.orderDate || sample.customerName);
    }
    
    if (path === 'customerList') {
      // Customer list should have customer data
      const sampleKey = keys[0];
      const sample = data[sampleKey];
      return sample && (sample.name || sample.phone || sample.email || typeof sample === 'string');
    }
    
    if (path === 'stokKaos') {
      // Stock should have product data
      const sampleKey = keys[0];
      const sample = data[sampleKey];
      return sample && (sample.qty !== undefined || sample.size || sample.color);
    }
    
    // For other paths, just check it's not empty
    return true;
  },
  
  // === ROLLBACK FROM BACKUP ===
  async rollbackFromBackup(backupData) {
    if (!backupData || Object.keys(backupData).length === 0) {
      return { success: false, message: 'No backup data to rollback' };
    }
    
    console.log('🔄 Rolling back from backup...');
    let restoredCount = 0;
    
    for (const [path, data] of Object.entries(backupData)) {
      try {
        await HybridDB.localClearPath(path);
        await HybridDB.localSet(path, data);
        restoredCount++;
        console.log(`✅ Rollback restored: ${path}`);
      } catch (error) {
        console.error(`❌ Rollback error for ${path}:`, error);
      }
    }
    
    return {
      success: restoredCount > 0,
      restoredCount,
      message: `Rollback selesai: ${restoredCount} paths restored`
    };
  },
  
  // === REPAIR CORRUPT DATA ===
  // Fungsi untuk memperbaiki data yang corrupt
  async repairCorruptData() {
    console.log('🔧 Starting data repair...');
    const results = {
      checked: 0,
      repaired: 0,
      deleted: 0,
      errors: []
    };
    
    for (const path of HybridDB.INDEXEDDB_PATHS) {
      try {
        const localData = await HybridDB.localGetAll(path) || await HybridDB.localGet(path);
        results.checked++;
        
        if (!localData) continue;
        
        // Check for corrupt entries
        if (typeof localData === 'object') {
          const cleanedData = {};
          let hasCorruption = false;
          
          for (const [key, value] of Object.entries(localData)) {
            // Check for common corruption patterns
            if (value === undefined || value === null) {
              hasCorruption = true;
              results.deleted++;
              console.log(`🗑️ Removed null/undefined entry: ${path}/${key}`);
              continue;
            }
            
            if (typeof value === 'string' && value.includes('undefined')) {
              hasCorruption = true;
              results.deleted++;
              console.log(`🗑️ Removed corrupted string entry: ${path}/${key}`);
              continue;
            }
            
            // Check for incomplete objects (common in interrupted downloads)
            if (typeof value === 'object' && Object.keys(value).length === 0) {
              hasCorruption = true;
              results.deleted++;
              console.log(`🗑️ Removed empty object: ${path}/${key}`);
              continue;
            }
            
            cleanedData[key] = value;
          }
          
          if (hasCorruption) {
            await HybridDB.localClearPath(path);
            if (Object.keys(cleanedData).length > 0) {
              await HybridDB.localSet(path, cleanedData);
            }
            results.repaired++;
            console.log(`✅ Repaired: ${path}`);
          }
        }
      } catch (error) {
        console.error(`❌ Error checking ${path}:`, error);
        results.errors.push({ path, error: error.message });
      }
    }
    
    console.log(`🔧 Repair complete: ${results.checked} checked, ${results.repaired} repaired, ${results.deleted} entries removed`);
    return results;
  },
  
  // === SAFE DOWNLOAD (Recommended) ===
  // Download dengan konfirmasi dan opsi
  async safeDownloadFromCloud(progressCallback = null) {
    // Check cloud status first
    const status = await this.getCloudStatus();
    
    if (!status.available) {
      throw new Error('Cloud tidak tersedia: ' + (status.message || 'Unknown error'));
    }
    
    if (!status.hasBackup) {
      throw new Error('Tidak ada backup di cloud');
    }
    
    console.log('📋 Cloud backup info:');
    console.log(`   From: ${status.lastBackup.deviceName}`);
    console.log(`   Date: ${status.lastBackup.date}`);
    console.log(`   Paths: ${status.lastBackup.pathCount}`);
    
    // Proceed with safe download
    return this.downloadFromCloud(progressCallback, {
      timeout: 30000,
      retryCount: 3,
      skipBackup: false
    });
  },
  
  // === SYNC LOCAL DATA TO FIREBASE ROOT ===
  // Upload data dari IndexedDB ke Firebase root paths (invoices, expenses, dll)
  // Ini akan membuat data bisa dilihat di Firebase Console dan di-export ke JSON
  async syncToFirebaseRoot(progressCallback = null, options = {}) {
    const {
      paths = null,           // Array of paths to sync, null = all
      overwrite = true,       // Overwrite existing data in Firebase
      chunkSize = 50          // Items per chunk upload
    } = options;
    
    if (typeof database === 'undefined' || !database) {
      throw new Error('Firebase not available');
    }
    
    const pathsToSync = paths || HybridDB.INDEXEDDB_PATHS;
    const timestamp = Date.now();
    
    console.log('🔥 Syncing local data to Firebase root...');
    
    let completed = 0;
    const total = pathsToSync.length;
    let syncedPaths = 0;
    let totalItems = 0;
    const errors = [];
    
    // Helper: Upload data in chunks
    const uploadInChunks = async (basePath, data, chunkSize = 50) => {
      const keys = Object.keys(data);
      const totalChunks = Math.ceil(keys.length / chunkSize);
      
      for (let i = 0; i < totalChunks; i++) {
        const chunkKeys = keys.slice(i * chunkSize, (i + 1) * chunkSize);
        const chunkData = {};
        chunkKeys.forEach(key => {
          chunkData[key] = data[key];
        });
        
        // Upload chunk using update (merge)
        await database.ref(basePath).update(chunkData);
        console.log(`  📦 Chunk ${i + 1}/${totalChunks} (${chunkKeys.length} items)`);
      }
    };
    
    for (const path of pathsToSync) {
      try {
        // Get local data
        const localData = await HybridDB.localGetAll(path) || await HybridDB.localGet(path);
        
        if (localData && Object.keys(localData).length > 0) {
          const itemCount = Object.keys(localData).length;
          console.log(`📤 Syncing to Firebase /${path} (${itemCount} items)...`);
          
          if (overwrite) {
            // Clear existing data first if overwrite mode
            await database.ref(path).remove();
          }
          
          // Upload in chunks for large datasets
          if (itemCount > chunkSize) {
            await uploadInChunks(path, localData, chunkSize);
          } else {
            await database.ref(path).update(localData);
          }
          
          syncedPaths++;
          totalItems += itemCount;
          console.log(`✅ Synced: /${path}`);
        }
        
        completed++;
        if (progressCallback) progressCallback(completed, total, path);
        
      } catch (error) {
        console.error(`❌ Error syncing ${path}:`, error);
        errors.push({ path, error: error.message });
      }
    }
    
    // Update sync metadata
    await HybridDB.setSyncMeta('lastFirebaseRootSync', timestamp);
    
    console.log(`🔥 Firebase root sync complete! ${syncedPaths} paths, ${totalItems} items`);
    
    return {
      success: errors.length === 0,
      timestamp,
      syncedPaths,
      totalItems,
      errors: errors.length > 0 ? errors : undefined,
      message: `Data berhasil disync ke Firebase (${syncedPaths} kategori, ${totalItems} item)`
    };
  },
  
  // === DOWNLOAD AND SYNC TO FIREBASE ROOT ===
  // Download dari cloud backup lalu sync ke Firebase root (all-in-one)
  async downloadAndSyncToFirebase(progressCallback = null) {
    console.log('📥 Step 1: Download dari cloud backup...');
    
    // Step 1: Download dari cloud
    const downloadResult = await this.downloadFromCloud((completed, total, path, phase) => {
      if (progressCallback) {
        progressCallback(completed, total * 2, path, 'downloading');
      }
    });
    
    if (!downloadResult.success) {
      return downloadResult;
    }
    
    console.log('🔥 Step 2: Sync ke Firebase root...');
    
    // Step 2: Sync ke Firebase root
    const syncResult = await this.syncToFirebaseRoot((completed, total, path) => {
      if (progressCallback) {
        progressCallback(downloadResult.pathCount + completed, downloadResult.pathCount + total, path, 'syncing');
      }
    });
    
    return {
      success: downloadResult.success && syncResult.success,
      download: downloadResult,
      firebaseSync: syncResult,
      message: `Download: ${downloadResult.pathCount} kategori. Firebase sync: ${syncResult.syncedPaths} kategori (${syncResult.totalItems} item).`
    };
  },
  
  // === GET CLOUD STATUS ===
  // Cek status backup di cloud
  async getCloudStatus() {
    if (typeof database === 'undefined' || !database) {
      return { available: false, message: 'Firebase not available' };
    }
    
    try {
      const snapshot = await database.ref(`${this.CLOUD_BACKUP_PATH}/latest/metadata`).once('value');
      const metadata = snapshot.val();
      
      if (!metadata) {
        return {
          available: true,
          hasBackup: false,
          message: 'Belum ada backup di cloud'
        };
      }
      
      const lastSyncLocal = await HybridDB.getSyncMeta('lastCloudSync');
      
      return {
        available: true,
        hasBackup: true,
        lastBackup: {
          timestamp: metadata.uploadedAt,
          date: new Date(metadata.uploadedAt).toLocaleString('id-ID'),
          deviceId: metadata.deviceId,
          deviceName: metadata.deviceName,
          pathCount: metadata.pathCount
        },
        localLastSync: lastSyncLocal ? new Date(lastSyncLocal).toLocaleString('id-ID') : null,
        isNewer: metadata.uploadedAt > (lastSyncLocal || 0),
        currentDevice: this.getDeviceId()
      };
    } catch (error) {
      console.error('❌ Error getting cloud status:', error);
      
      // Check if it's a permission error
      if (error.message && error.message.includes('permission_denied')) {
        return { 
          available: false, 
          permissionError: true,
          message: 'Permission denied - Firebase rules perlu diupdate',
          setupInstructions: this.getSetupInstructions()
        };
      }
      
      return { available: false, error: error.message };
    }
  },
  
  // === SETUP INSTRUCTIONS ===
  getSetupInstructions() {
    return `
Untuk mengaktifkan Cloud Sync, tambahkan rules berikut ke Firebase Realtime Database:

{
  "rules": {
    "cloudBackup": {
      ".read": true,
      ".write": true
    },
    "shares": {
      ".read": true,
      ".write": true
    },
    "productionQueue": {
      ".read": true,
      ".write": true
    }
  }
}

Jika menggunakan emulator, buat file database.rules.json di folder project.
    `.trim();
  },
  
  // === GET ALL DEVICES ===
  // Lihat semua device yang pernah sync
  async getRegisteredDevices() {
    if (typeof database === 'undefined' || !database) {
      return [];
    }
    
    try {
      const snapshot = await database.ref(`${this.CLOUD_BACKUP_PATH}/devices`).once('value');
      const devices = snapshot.val() || {};
      
      return Object.entries(devices).map(([id, info]) => ({
        id,
        name: info.deviceName,
        lastUpload: info.lastUpload,
        lastUploadDate: new Date(info.lastUpload).toLocaleString('id-ID'),
        isCurrentDevice: id === this.getDeviceId()
      }));
    } catch (error) {
      console.error('❌ Error getting devices:', error);
      return [];
    }
  },
  
  // === CLEANUP OLD BACKUPS ===
  async cleanupOldBackups(keepCount = 5) {
    try {
      const snapshot = await database.ref(`${this.CLOUD_BACKUP_PATH}/history`).once('value');
      const history = snapshot.val() || {};
      
      const timestamps = Object.keys(history).map(Number).sort((a, b) => b - a);
      
      if (timestamps.length > keepCount) {
        const toDelete = timestamps.slice(keepCount);
        for (const ts of toDelete) {
          await database.ref(`${this.CLOUD_BACKUP_PATH}/history/${ts}`).remove();
          console.log(`🗑️ Deleted old backup: ${new Date(ts).toLocaleString()}`);
        }
      }
    } catch (error) {
      console.warn('Cleanup error:', error);
    }
  },
  
  // === GET BACKUP HISTORY ===
  async getBackupHistory() {
    if (typeof database === 'undefined' || !database) {
      return [];
    }
    
    try {
      const snapshot = await database.ref(`${this.CLOUD_BACKUP_PATH}/history`).once('value');
      const history = snapshot.val() || {};
      
      return Object.entries(history)
        .map(([ts, backup]) => ({
          timestamp: Number(ts),
          date: new Date(Number(ts)).toLocaleString('id-ID'),
          deviceName: backup.metadata?.deviceName || 'Unknown',
          pathCount: backup.metadata?.pathCount || 0
        }))
        .sort((a, b) => b.timestamp - a.timestamp);
    } catch (error) {
      console.error('❌ Error getting history:', error);
      return [];
    }
  },
  
  // === RESTORE FROM HISTORY ===
  async restoreFromHistory(timestamp, progressCallback = null) {
    if (typeof database === 'undefined' || !database) {
      throw new Error('Firebase not available');
    }
    
    try {
      // Get metadata first
      const metaSnapshot = await database.ref(`${this.CLOUD_BACKUP_PATH}/history/${timestamp}/metadata`).once('value');
      const metadata = metaSnapshot.val();
      
      if (!metadata) {
        return { success: false, message: 'Backup tidak ditemukan' };
      }
      
      // Get list of paths from metadata or use default
      const pathsToRestore = metadata.paths 
        ? metadata.paths.map(p => p.name) 
        : HybridDB.INDEXEDDB_PATHS;
      
      let completed = 0;
      const total = pathsToRestore.length;
      let restoredCount = 0;
      
      // Restore each path separately
      for (const path of pathsToRestore) {
        try {
          const pathSnapshot = await database.ref(`${this.CLOUD_BACKUP_PATH}/history/${timestamp}/data/${path}`).once('value');
          const cloudPathData = pathSnapshot.val();
          
          if (cloudPathData && Object.keys(cloudPathData).length > 0) {
            await HybridDB.localClearPath(path);
            await HybridDB.localSet(path, cloudPathData);
            restoredCount++;
            console.log(`📥 Restored: ${path} (${Object.keys(cloudPathData).length} items)`);
          }
          completed++;
          if (progressCallback) progressCallback(completed, total, path);
        } catch (error) {
          console.error(`❌ Error restoring ${path}:`, error);
        }
      }
      
      return {
        success: true,
        timestamp: metadata.uploadedAt,
        sourceDevice: metadata.deviceName,
        pathCount: restoredCount,
        message: `Data restored from backup ${new Date(timestamp).toLocaleString('id-ID')}`
      };
    } catch (error) {
      console.error('❌ Restore error:', error);
      throw error;
    }
  }
};

// === SYNC UI HELPER ===
// Fungsi untuk menampilkan UI sync
function showCloudSyncUI() {
  // Remove existing
  const existing = document.getElementById('cloud-sync-modal');
  if (existing) existing.remove();
  
  const modal = document.createElement('div');
  modal.id = 'cloud-sync-modal';
  modal.innerHTML = `
    <style>
      #cloud-sync-modal {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0,0,0,0.7);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10000;
        font-family: 'Exo 2', sans-serif;
      }
      .sync-dialog {
        background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
        border-radius: 16px;
        padding: 24px;
        max-width: 500px;
        width: 90%;
        max-height: 80vh;
        overflow-y: auto;
        box-shadow: 0 20px 60px rgba(0,0,0,0.5);
        border: 1px solid rgba(255,255,255,0.1);
      }
      .sync-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 20px;
        padding-bottom: 16px;
        border-bottom: 1px solid rgba(255,255,255,0.1);
      }
      .sync-header h2 {
        color: #fff;
        margin: 0;
        font-size: 1.4rem;
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .sync-close {
        background: none;
        border: none;
        color: #888;
        font-size: 24px;
        cursor: pointer;
        padding: 4px 8px;
        border-radius: 8px;
        transition: all 0.2s;
      }
      .sync-close:hover {
        background: rgba(255,255,255,0.1);
        color: #fff;
      }
      .sync-status {
        background: rgba(255,255,255,0.05);
        border-radius: 12px;
        padding: 16px;
        margin-bottom: 20px;
      }
      .sync-status-row {
        display: flex;
        justify-content: space-between;
        padding: 8px 0;
        color: #ccc;
        font-size: 0.9rem;
      }
      .sync-status-row:not(:last-child) {
        border-bottom: 1px solid rgba(255,255,255,0.05);
      }
      .sync-status-label {
        color: #888;
      }
      .sync-status-value {
        color: #fff;
        font-weight: 600;
      }
      .sync-status-value.newer {
        color: #4ade80;
      }
      .sync-actions {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 12px;
        margin-bottom: 20px;
      }
      .sync-btn {
        padding: 16px 20px;
        border: none;
        border-radius: 12px;
        font-size: 1rem;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.3s;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;
      }
      .sync-btn:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
      .sync-btn-upload {
        background: linear-gradient(135deg, #3b82f6, #1d4ed8);
        color: white;
      }
      .sync-btn-upload:hover:not(:disabled) {
        transform: translateY(-2px);
        box-shadow: 0 8px 20px rgba(59, 130, 246, 0.4);
      }
      .sync-btn-download {
        background: linear-gradient(135deg, #10b981, #059669);
        color: white;
      }
      .sync-btn-download:hover:not(:disabled) {
        transform: translateY(-2px);
        box-shadow: 0 8px 20px rgba(16, 185, 129, 0.4);
      }
      .sync-btn-icon {
        font-size: 1.5rem;
      }
      .sync-progress {
        background: rgba(255,255,255,0.05);
        border-radius: 12px;
        padding: 16px;
        margin-bottom: 20px;
        display: none;
      }
      .sync-progress.active {
        display: block;
      }
      .sync-progress-bar {
        height: 8px;
        background: rgba(255,255,255,0.1);
        border-radius: 4px;
        overflow: hidden;
        margin-bottom: 8px;
      }
      .sync-progress-fill {
        height: 100%;
        background: linear-gradient(90deg, #3b82f6, #10b981);
        border-radius: 4px;
        transition: width 0.3s;
        width: 0%;
      }
      .sync-progress-text {
        color: #ccc;
        font-size: 0.85rem;
        text-align: center;
      }
      .sync-device-name {
        background: rgba(255,255,255,0.05);
        border-radius: 12px;
        padding: 16px;
        margin-bottom: 20px;
      }
      .sync-device-name label {
        color: #888;
        font-size: 0.85rem;
        display: block;
        margin-bottom: 8px;
      }
      .sync-device-input {
        width: 100%;
        padding: 10px 14px;
        border: 1px solid rgba(255,255,255,0.1);
        border-radius: 8px;
        background: rgba(255,255,255,0.05);
        color: #fff;
        font-size: 1rem;
        box-sizing: border-box;
      }
      .sync-device-input:focus {
        outline: none;
        border-color: #3b82f6;
      }
      .sync-result {
        padding: 16px;
        border-radius: 12px;
        margin-bottom: 16px;
        display: none;
      }
      .sync-result.success {
        display: block;
        background: rgba(16, 185, 129, 0.2);
        border: 1px solid rgba(16, 185, 129, 0.3);
        color: #4ade80;
      }
      .sync-result.error {
        display: block;
        background: rgba(239, 68, 68, 0.2);
        border: 1px solid rgba(239, 68, 68, 0.3);
        color: #f87171;
      }
      .sync-footer {
        text-align: center;
        color: #666;
        font-size: 0.8rem;
        padding-top: 16px;
        border-top: 1px solid rgba(255,255,255,0.05);
      }
    </style>
    <div class="sync-dialog">
      <div class="sync-header">
        <h2>☁️ Cloud Sync</h2>
        <button class="sync-close" onclick="document.getElementById('cloud-sync-modal').remove()">×</button>
      </div>
      
      <div class="sync-device-name">
        <label>Nama Device Ini:</label>
        <input type="text" class="sync-device-input" id="sync-device-name" 
               placeholder="Contoh: Laptop Kantor, HP Admin..." 
               value="${CloudSync.getDeviceName()}"
               onchange="CloudSync.setDeviceName(this.value)">
      </div>
      
      <div class="sync-status" id="sync-status">
        <div class="sync-status-row">
          <span class="sync-status-label">Status Cloud:</span>
          <span class="sync-status-value" id="sync-cloud-status">Memeriksa...</span>
        </div>
        <div class="sync-status-row">
          <span class="sync-status-label">Backup Terakhir:</span>
          <span class="sync-status-value" id="sync-last-backup">-</span>
        </div>
        <div class="sync-status-row">
          <span class="sync-status-label">Dari Device:</span>
          <span class="sync-status-value" id="sync-source-device">-</span>
        </div>
        <div class="sync-status-row">
          <span class="sync-status-label">Sync Lokal Terakhir:</span>
          <span class="sync-status-value" id="sync-local-last">-</span>
        </div>
      </div>
      
      <div class="sync-result" id="sync-result"></div>
      
      <div class="sync-progress" id="sync-progress">
        <div class="sync-progress-bar">
          <div class="sync-progress-fill" id="sync-progress-fill"></div>
        </div>
        <div class="sync-progress-text" id="sync-progress-text">Memproses...</div>
      </div>
      
      <div class="sync-permission-error" id="sync-permission-error" style="display:none;">
        <div style="color:#f87171;margin-bottom:12px;font-weight:600;">⚠️ Permission Denied</div>
        <div style="color:#ccc;font-size:0.85rem;margin-bottom:12px;">
          Firebase Database Rules perlu diupdate untuk mengaktifkan Cloud Sync.
        </div>
        <details style="background:rgba(0,0,0,0.3);padding:12px;border-radius:8px;">
          <summary style="cursor:pointer;color:#4ade80;font-weight:500;">Lihat Instruksi Setup</summary>
          <pre id="sync-setup-instructions" style="margin-top:12px;padding:12px;background:rgba(0,0,0,0.4);border-radius:6px;font-size:0.75rem;overflow-x:auto;color:#a5f3fc;white-space:pre-wrap;"></pre>
        </details>
      </div>
      
      <div class="sync-actions" id="sync-actions">
        <button class="sync-btn sync-btn-upload" id="sync-upload-btn" onclick="handleCloudUpload()">
          <span class="sync-btn-icon">📤</span>
          <span>Upload ke Cloud</span>
        </button>
        <button class="sync-btn sync-btn-download" id="sync-download-btn" onclick="handleCloudDownload()">
          <span class="sync-btn-icon">📥</span>
          <span>Download dari Cloud</span>
        </button>
      </div>
      
      <div style="margin-bottom: 20px;">
        <button class="sync-btn" id="sync-repair-btn" onclick="handleRepairData()" 
                style="width:100%;background:linear-gradient(135deg, #f59e0b, #d97706);color:white;">
          <span class="sync-btn-icon">🔧</span>
          <span>Repair Data Corrupt</span>
        </button>
        <p style="color:#888;font-size:0.75rem;text-align:center;margin-top:8px;">
          Gunakan jika data rusak akibat download terputus
        </p>
      </div>
      
      <div style="margin-bottom: 20px;">
        <button class="sync-btn" id="sync-to-firebase-btn" onclick="handleSyncToFirebase()" 
                style="width:100%;background:linear-gradient(135deg, #8b5cf6, #6d28d9);color:white;">
          <span class="sync-btn-icon">🔥</span>
          <span>Sync ke Firebase Database</span>
        </button>
        <p style="color:#888;font-size:0.75rem;text-align:center;margin-top:8px;">
          Upload data lokal ke Firebase root (untuk export JSON)
        </p>
      </div>
      
      <details style="margin-bottom:20px;background:rgba(255,255,255,0.03);padding:12px;border-radius:12px;">
        <summary style="cursor:pointer;color:#a78bfa;font-weight:600;font-size:0.9rem;">
          🚀 Download + Sync ke Firebase (All-in-One)
        </summary>
        <div style="margin-top:12px;">
          <button class="sync-btn" id="sync-download-firebase-btn" onclick="handleDownloadAndSyncToFirebase()" 
                  style="width:100%;background:linear-gradient(135deg, #ec4899, #be185d);color:white;">
            <span class="sync-btn-icon">⚡</span>
            <span>Download & Sync ke Firebase</span>
          </button>
          <p style="color:#888;font-size:0.75rem;text-align:center;margin-top:8px;">
            Download dari cloud backup lalu langsung sync ke Firebase root
          </p>
        </div>
      </details>
      
      <div class="sync-footer">
        Data lokal (invoice, expenses, stok, dll) disinkronkan ke Firebase.<br>
        Upload dari device sumber, Download di device tujuan.
      </div>
    </div>
  `;
  
  document.body.appendChild(modal);
  
  // Close on backdrop click
  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.remove();
  });
  
  // Load status
  refreshSyncStatus();
}

async function refreshSyncStatus() {
  const status = await CloudSync.getCloudStatus();
  
  const permissionError = document.getElementById('sync-permission-error');
  const syncActions = document.getElementById('sync-actions');
  
  // Handle permission error
  if (status.permissionError) {
    document.getElementById('sync-cloud-status').textContent = '⚠️ Permission Error';
    document.getElementById('sync-cloud-status').style.color = '#f87171';
    document.getElementById('sync-last-backup').textContent = '-';
    document.getElementById('sync-source-device').textContent = '-';
    document.getElementById('sync-local-last').textContent = '-';
    
    // Show permission error section
    permissionError.style.display = 'block';
    document.getElementById('sync-setup-instructions').textContent = status.setupInstructions || '';
    
    // Disable buttons
    document.getElementById('sync-upload-btn').disabled = true;
    document.getElementById('sync-download-btn').disabled = true;
    return;
  }
  
  // Hide permission error section if no error
  permissionError.style.display = 'none';
  document.getElementById('sync-upload-btn').disabled = false;
  document.getElementById('sync-download-btn').disabled = false;
  
  document.getElementById('sync-cloud-status').textContent = 
    status.available ? '✅ Tersedia' : '❌ Tidak tersedia';
  document.getElementById('sync-cloud-status').style.color = '';
  
  if (status.hasBackup) {
    document.getElementById('sync-last-backup').textContent = status.lastBackup.date;
    document.getElementById('sync-source-device').textContent = status.lastBackup.deviceName;
    
    if (status.isNewer) {
      document.getElementById('sync-last-backup').classList.add('newer');
      document.getElementById('sync-last-backup').textContent += ' (Lebih baru)';
    }
  } else {
    document.getElementById('sync-last-backup').textContent = 'Belum ada backup';
    document.getElementById('sync-source-device').textContent = '-';
  }
  
  document.getElementById('sync-local-last').textContent = 
    status.localLastSync || 'Belum pernah sync';
}

async function handleCloudUpload() {
  const uploadBtn = document.getElementById('sync-upload-btn');
  const downloadBtn = document.getElementById('sync-download-btn');
  const progress = document.getElementById('sync-progress');
  const progressFill = document.getElementById('sync-progress-fill');
  const progressText = document.getElementById('sync-progress-text');
  const result = document.getElementById('sync-result');
  
  // Disable buttons
  uploadBtn.disabled = true;
  downloadBtn.disabled = true;
  progress.classList.add('active');
  result.className = 'sync-result';
  result.style.display = 'none';
  
  try {
    const response = await CloudSync.uploadToCloud((completed, total, path) => {
      const percent = Math.round((completed / total) * 100);
      progressFill.style.width = percent + '%';
      progressText.textContent = `Uploading ${path}... (${completed}/${total})`;
    });
    
    progressFill.style.width = '100%';
    progressText.textContent = 'Upload selesai!';
    
    result.className = 'sync-result success';
    result.textContent = `✅ ${response.message} (${response.pathCount} kategori data)`;
    result.style.display = 'block';
    
    // Refresh status
    await refreshSyncStatus();
    
  } catch (error) {
    result.className = 'sync-result error';
    result.textContent = `❌ Error: ${error.message}`;
    result.style.display = 'block';
  } finally {
    uploadBtn.disabled = false;
    downloadBtn.disabled = false;
    setTimeout(() => {
      progress.classList.remove('active');
    }, 2000);
  }
}

async function handleCloudDownload() {
  const uploadBtn = document.getElementById('sync-upload-btn');
  const downloadBtn = document.getElementById('sync-download-btn');
  const progress = document.getElementById('sync-progress');
  const progressFill = document.getElementById('sync-progress-fill');
  const progressText = document.getElementById('sync-progress-text');
  const result = document.getElementById('sync-result');
  
  // Confirm
  if (!confirm('⚠️ Download akan mengganti data lokal dengan data dari cloud. Lanjutkan?')) {
    return;
  }
  
  // Disable buttons
  uploadBtn.disabled = true;
  downloadBtn.disabled = true;
  progress.classList.add('active');
  result.className = 'sync-result';
  result.style.display = 'none';
  
  try {
    const response = await CloudSync.downloadFromCloud((completed, total, path) => {
      const percent = Math.round((completed / total) * 100);
      progressFill.style.width = percent + '%';
      progressText.textContent = `Downloading ${path}... (${completed}/${total})`;
    });
    
    if (response.success) {
      progressFill.style.width = '100%';
      progressText.textContent = 'Download selesai!';
      
      result.className = 'sync-result success';
      result.textContent = `✅ ${response.message} (${response.pathCount} kategori data). Refresh halaman untuk melihat data terbaru.`;
      result.style.display = 'block';
      
      // Refresh status
      await refreshSyncStatus();
      
      // Prompt reload
      setTimeout(() => {
        if (confirm('Data berhasil didownload. Refresh halaman sekarang?')) {
          location.reload();
        }
      }, 1500);
    } else {
      // Show partial download info
      let errorMsg = `❌ ${response.message}`;
      if (response.failedPaths && response.failedPaths.length > 0) {
        errorMsg += `\n\nPath yang gagal:\n${response.failedPaths.map(p => `• ${p.path}: ${p.reason}`).join('\n')}`;
      }
      result.className = 'sync-result error';
      result.innerHTML = errorMsg.replace(/\n/g, '<br>');
      result.style.display = 'block';
    }
    
  } catch (error) {
    result.className = 'sync-result error';
    result.innerHTML = `❌ Error: ${error.message}<br><br>💡 Tips: Coba klik "Repair Data Corrupt" jika ada data yang rusak`;
    result.style.display = 'block';
  } finally {
    uploadBtn.disabled = false;
    downloadBtn.disabled = false;
    setTimeout(() => {
      progress.classList.remove('active');
    }, 2000);
  }
}

// Handle repair corrupt data
async function handleRepairData() {
  const repairBtn = document.getElementById('sync-repair-btn');
  const progress = document.getElementById('sync-progress');
  const progressFill = document.getElementById('sync-progress-fill');
  const progressText = document.getElementById('sync-progress-text');
  const result = document.getElementById('sync-result');
  
  if (!confirm('🔧 Repair akan mencari dan menghapus data corrupt/tidak valid.\n\nData yang valid tidak akan dihapus. Lanjutkan?')) {
    return;
  }
  
  repairBtn.disabled = true;
  progress.classList.add('active');
  progressFill.style.width = '0%';
  progressText.textContent = 'Memeriksa data...';
  result.className = 'sync-result';
  result.style.display = 'none';
  
  try {
    // Run repair
    progressFill.style.width = '50%';
    progressText.textContent = 'Sedang memperbaiki data corrupt...';
    
    const repairResult = await CloudSync.repairCorruptData();
    
    progressFill.style.width = '100%';
    progressText.textContent = 'Repair selesai!';
    
    // Show result
    let resultMsg = `🔧 Repair selesai!\n\n`;
    resultMsg += `• Diperiksa: ${repairResult.checked} kategori\n`;
    resultMsg += `• Diperbaiki: ${repairResult.repaired} kategori\n`;
    resultMsg += `• Entry dihapus: ${repairResult.deleted} item`;
    
    if (repairResult.errors.length > 0) {
      resultMsg += `\n\n⚠️ Error:\n${repairResult.errors.map(e => `• ${e.path}: ${e.error}`).join('\n')}`;
      result.className = 'sync-result error';
    } else if (repairResult.repaired > 0) {
      resultMsg += `\n\n✅ Data berhasil diperbaiki!`;
      result.className = 'sync-result success';
    } else {
      resultMsg += `\n\n✅ Tidak ada data corrupt ditemukan.`;
      result.className = 'sync-result success';
    }
    
    result.innerHTML = resultMsg.replace(/\n/g, '<br>');
    result.style.display = 'block';
    
  } catch (error) {
    result.className = 'sync-result error';
    result.textContent = `❌ Error: ${error.message}`;
    result.style.display = 'block';
  } finally {
    repairBtn.disabled = false;
    setTimeout(() => {
      progress.classList.remove('active');
    }, 2000);
  }
}

// Handle sync to Firebase root
async function handleSyncToFirebase() {
  const syncBtn = document.getElementById('sync-to-firebase-btn');
  const progress = document.getElementById('sync-progress');
  const progressFill = document.getElementById('sync-progress-fill');
  const progressText = document.getElementById('sync-progress-text');
  const result = document.getElementById('sync-result');
  
  if (!confirm('🔥 Sync ke Firebase Database\n\nIni akan mengupload data lokal ke Firebase root paths:\n• /invoices\n• /expenses\n• /customerList\n• /stokKaos\n• dll\n\nData di Firebase akan ditimpa. Lanjutkan?')) {
    return;
  }
  
  syncBtn.disabled = true;
  progress.classList.add('active');
  progressFill.style.width = '0%';
  progressText.textContent = 'Mempersiapkan sync...';
  result.className = 'sync-result';
  result.style.display = 'none';
  
  try {
    const response = await CloudSync.syncToFirebaseRoot((completed, total, path) => {
      const percent = Math.round((completed / total) * 100);
      progressFill.style.width = percent + '%';
      progressText.textContent = `Syncing /${path}... (${completed}/${total})`;
    });
    
    progressFill.style.width = '100%';
    progressText.textContent = 'Sync selesai!';
    
    if (response.success) {
      result.className = 'sync-result success';
      result.innerHTML = `✅ ${response.message}<br><br>Data sekarang tersedia di Firebase Console dan bisa di-export ke JSON.`;
    } else {
      result.className = 'sync-result error';
      let errorMsg = `⚠️ Sync selesai dengan error`;
      if (response.errors) {
        errorMsg += `<br><br>Errors:<br>${response.errors.map(e => `• ${e.path}: ${e.error}`).join('<br>')}`;
      }
      result.innerHTML = errorMsg;
    }
    result.style.display = 'block';
    
  } catch (error) {
    result.className = 'sync-result error';
    result.textContent = `❌ Error: ${error.message}`;
    result.style.display = 'block';
  } finally {
    syncBtn.disabled = false;
    setTimeout(() => {
      progress.classList.remove('active');
    }, 2000);
  }
}

// Handle download and sync to Firebase (all-in-one)
async function handleDownloadAndSyncToFirebase() {
  const downloadSyncBtn = document.getElementById('sync-download-firebase-btn');
  const progress = document.getElementById('sync-progress');
  const progressFill = document.getElementById('sync-progress-fill');
  const progressText = document.getElementById('sync-progress-text');
  const result = document.getElementById('sync-result');
  
  if (!confirm('⚡ Download + Sync ke Firebase\n\nProses ini akan:\n1. Download data dari cloud backup\n2. Simpan ke IndexedDB lokal\n3. Sync ke Firebase root paths\n\nData lokal dan Firebase akan ditimpa. Lanjutkan?')) {
    return;
  }
  
  downloadSyncBtn.disabled = true;
  progress.classList.add('active');
  progressFill.style.width = '0%';
  progressText.textContent = 'Memulai download...';
  result.className = 'sync-result';
  result.style.display = 'none';
  
  try {
    const response = await CloudSync.downloadAndSyncToFirebase((completed, total, path, phase) => {
      const percent = Math.round((completed / total) * 100);
      progressFill.style.width = percent + '%';
      if (phase === 'downloading') {
        progressText.textContent = `📥 Downloading ${path}... (${completed}/${total})`;
      } else {
        progressText.textContent = `🔥 Syncing /${path}... (${completed}/${total})`;
      }
    });
    
    progressFill.style.width = '100%';
    progressText.textContent = 'Selesai!';
    
    if (response.success) {
      result.className = 'sync-result success';
      result.innerHTML = `✅ ${response.message}<br><br>Data sudah tersimpan di:<br>• IndexedDB (lokal)<br>• Firebase Database (cloud)`;
      
      // Prompt reload
      setTimeout(() => {
        if (confirm('Data berhasil disync. Refresh halaman sekarang?')) {
          location.reload();
        }
      }, 1500);
    } else {
      result.className = 'sync-result error';
      result.innerHTML = `⚠️ Proses selesai dengan masalah:<br>${response.message}`;
    }
    result.style.display = 'block';
    
  } catch (error) {
    result.className = 'sync-result error';
    result.innerHTML = `❌ Error: ${error.message}`;
    result.style.display = 'block';
  } finally {
    downloadSyncBtn.disabled = false;
    setTimeout(() => {
      progress.classList.remove('active');
    }, 2000);
  }
}

// ============================================================
// === PENDING SYNC QUEUE - Hemat Firebase Usage ===
// ============================================================
// Sistem untuk menyimpan data sementara di IndexedDB sebelum upload ke Firebase
// Ini menghemat Firebase usage dengan:
// 1. Batching writes - mengumpulkan perubahan sebelum upload
// 2. Offline support - bisa bekerja offline dan sync saat online
// 3. Retry mechanism - retry otomatis jika gagal

const PendingSyncQueue = {
  STORE_NAME: 'pendingSync',
  isInitialized: false,
  syncInProgress: false,
  autoSyncInterval: null,
  AUTO_SYNC_DELAY: 30000, // 30 detik delay sebelum auto-sync
  MAX_RETRY_COUNT: 3,
  BATCH_SIZE: 10, // Jumlah item per batch upload
  
  // === INITIALIZATION ===
  async init() {
    if (this.isInitialized) return;
    
    await HybridDB.init();
    
    // Pastikan store pendingSync ada
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(HybridDB.DB_NAME, HybridDB.DB_VERSION + 1);
      
      request.onerror = () => {
        console.error('❌ PendingSyncQueue init error:', request.error);
        reject(request.error);
      };
      
      request.onsuccess = () => {
        HybridDB.localDB = request.result;
        this.isInitialized = true;
        console.log('✅ PendingSyncQueue initialized');
        
        // Start auto-sync
        this.startAutoSync();
        
        // Listen for online event
        window.addEventListener('online', () => {
          console.log('🌐 Online detected - starting sync...');
          this.processQueue();
        });
        
        resolve();
      };
      
      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        
        // Create pending sync store if not exists
        if (!db.objectStoreNames.contains(this.STORE_NAME)) {
          const store = db.createObjectStore(this.STORE_NAME, { keyPath: 'id', autoIncrement: true });
          store.createIndex('path', 'path', { unique: false });
          store.createIndex('operation', 'operation', { unique: false });
          store.createIndex('timestamp', 'timestamp', { unique: false });
          store.createIndex('status', 'status', { unique: false });
          console.log('✅ PendingSync store created');
        }
        
        // Keep existing stores
        if (!db.objectStoreNames.contains(HybridDB.STORE_NAME)) {
          const store = db.createObjectStore(HybridDB.STORE_NAME, { keyPath: 'path' });
          store.createIndex('path', 'path', { unique: true });
          store.createIndex('lastModified', 'lastModified', { unique: false });
        }
        
        if (!db.objectStoreNames.contains('syncMeta')) {
          db.createObjectStore('syncMeta', { keyPath: 'key' });
        }
      };
    });
  },
  
  // === ADD TO QUEUE ===
  // Tambahkan operasi ke pending queue
  async addToQueue(operation, path, data, options = {}) {
    await this.init();
    
    const entry = {
      operation: operation, // 'set', 'update', 'delete', 'push'
      path: path,
      data: data,
      timestamp: Date.now(),
      status: 'pending', // 'pending', 'processing', 'completed', 'failed'
      retryCount: 0,
      priority: options.priority || 'normal', // 'high', 'normal', 'low'
      options: options
    };
    
    return new Promise((resolve, reject) => {
      const tx = HybridDB.localDB.transaction([this.STORE_NAME], 'readwrite');
      const store = tx.objectStore(this.STORE_NAME);
      const request = store.add(entry);
      
      request.onsuccess = () => {
        const id = request.result;
        console.log(`📝 Added to sync queue: ${operation} ${path} (ID: ${id})`);
        
        // Trigger sync status update
        this.updateSyncIndicator();
        
        resolve(id);
      };
      
      request.onerror = () => reject(request.error);
    });
  },
  
  // === GET PENDING ITEMS ===
  async getPendingItems() {
    await this.init();
    
    return new Promise((resolve) => {
      const tx = HybridDB.localDB.transaction([this.STORE_NAME], 'readonly');
      const store = tx.objectStore(this.STORE_NAME);
      const index = store.index('status');
      const request = index.getAll('pending');
      
      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => resolve([]);
    });
  },
  
  // === GET ALL QUEUE ITEMS ===
  async getAllQueueItems() {
    await this.init();
    
    return new Promise((resolve) => {
      const tx = HybridDB.localDB.transaction([this.STORE_NAME], 'readonly');
      const store = tx.objectStore(this.STORE_NAME);
      const request = store.getAll();
      
      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => resolve([]);
    });
  },
  
  // === UPDATE QUEUE ITEM ===
  async updateQueueItem(id, updates) {
    await this.init();
    
    return new Promise((resolve, reject) => {
      const tx = HybridDB.localDB.transaction([this.STORE_NAME], 'readwrite');
      const store = tx.objectStore(this.STORE_NAME);
      const getRequest = store.get(id);
      
      getRequest.onsuccess = () => {
        const item = getRequest.result;
        if (item) {
          const updated = { ...item, ...updates };
          store.put(updated);
        }
      };
      
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  },
  
  // === REMOVE FROM QUEUE ===
  async removeFromQueue(id) {
    await this.init();
    
    return new Promise((resolve) => {
      const tx = HybridDB.localDB.transaction([this.STORE_NAME], 'readwrite');
      const store = tx.objectStore(this.STORE_NAME);
      store.delete(id);
      
      tx.oncomplete = () => {
        console.log(`🗑️ Removed from sync queue: ID ${id}`);
        this.updateSyncIndicator();
        resolve(true);
      };
      tx.onerror = () => resolve(false);
    });
  },
  
  // === CLEAR COMPLETED ===
  async clearCompleted() {
    await this.init();
    
    return new Promise((resolve) => {
      const tx = HybridDB.localDB.transaction([this.STORE_NAME], 'readwrite');
      const store = tx.objectStore(this.STORE_NAME);
      const index = store.index('status');
      const request = index.openCursor('completed');
      let count = 0;
      
      request.onsuccess = (event) => {
        const cursor = event.target.result;
        if (cursor) {
          store.delete(cursor.primaryKey);
          count++;
          cursor.continue();
        }
      };
      
      tx.oncomplete = () => {
        console.log(`🧹 Cleared ${count} completed items from queue`);
        resolve(count);
      };
    });
  },
  
  // === PROCESS QUEUE ===
  // Upload pending items ke Firebase
  async processQueue(forceAll = false) {
    if (this.syncInProgress) {
      console.log('⏳ Sync already in progress...');
      return { success: false, message: 'Sync in progress' };
    }
    
    // Check if online
    if (!navigator.onLine) {
      console.log('📴 Offline - sync postponed');
      return { success: false, message: 'Offline' };
    }
    
    // Check if Firebase available
    if (typeof database === 'undefined' || !database) {
      console.log('⚠️ Firebase not available');
      return { success: false, message: 'Firebase not available' };
    }
    
    this.syncInProgress = true;
    this.updateSyncIndicator('syncing');
    
    try {
      const pendingItems = await this.getPendingItems();
      
      if (pendingItems.length === 0) {
        console.log('✅ No pending items to sync');
        this.syncInProgress = false;
        this.updateSyncIndicator('synced');
        return { success: true, message: 'No pending items', synced: 0 };
      }
      
      console.log(`🔄 Processing ${pendingItems.length} pending items...`);
      
      // Sort by priority and timestamp
      pendingItems.sort((a, b) => {
        const priorityOrder = { high: 0, normal: 1, low: 2 };
        if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
          return priorityOrder[a.priority] - priorityOrder[b.priority];
        }
        return a.timestamp - b.timestamp;
      });
      
      let syncedCount = 0;
      let failedCount = 0;
      
      // Process in batches
      const batchSize = forceAll ? pendingItems.length : this.BATCH_SIZE;
      const itemsToProcess = pendingItems.slice(0, batchSize);
      
      for (const item of itemsToProcess) {
        try {
          // Mark as processing
          await this.updateQueueItem(item.id, { status: 'processing' });
          
          // Execute Firebase operation
          await this.executeFirebaseOperation(item);
          
          // Mark as completed and remove
          await this.removeFromQueue(item.id);
          syncedCount++;
          
          console.log(`✅ Synced: ${item.operation} ${item.path}`);
          
        } catch (error) {
          console.error(`❌ Sync failed: ${item.operation} ${item.path}`, error);
          
          const newRetryCount = (item.retryCount || 0) + 1;
          
          if (newRetryCount >= this.MAX_RETRY_COUNT) {
            // Mark as failed permanently
            await this.updateQueueItem(item.id, { 
              status: 'failed', 
              retryCount: newRetryCount,
              lastError: error.message 
            });
            failedCount++;
          } else {
            // Mark as pending for retry
            await this.updateQueueItem(item.id, { 
              status: 'pending', 
              retryCount: newRetryCount,
              lastError: error.message 
            });
          }
        }
      }
      
      console.log(`📊 Sync complete: ${syncedCount} synced, ${failedCount} failed`);
      
      // Clear completed items periodically
      await this.clearCompleted();
      
      this.syncInProgress = false;
      this.updateSyncIndicator(failedCount > 0 ? 'error' : 'synced');
      
      return { 
        success: true, 
        synced: syncedCount, 
        failed: failedCount,
        remaining: pendingItems.length - itemsToProcess.length
      };
      
    } catch (error) {
      console.error('❌ Queue processing error:', error);
      this.syncInProgress = false;
      this.updateSyncIndicator('error');
      return { success: false, error: error.message };
    }
  },
  
  // === EXECUTE FIREBASE OPERATION ===
  async executeFirebaseOperation(item) {
    const { operation, path, data, options } = item;
    
    switch (operation) {
      case 'set':
        await database.ref(path).set(data);
        if (typeof trackFirebaseWrite === 'function') trackFirebaseWrite(data);
        break;
        
      case 'update':
        await database.ref(path).update(data);
        if (typeof trackFirebaseWrite === 'function') trackFirebaseWrite(data);
        break;
        
      case 'delete':
        await database.ref(path).remove();
        break;
        
      case 'push':
        const ref = database.ref(path).push();
        await ref.set(data);
        if (typeof trackFirebaseWrite === 'function') trackFirebaseWrite(data);
        break;
        
      default:
        throw new Error(`Unknown operation: ${operation}`);
    }
    
    // Invalidate cache if exists
    if (typeof FirebasePersistentCache !== 'undefined') {
      await FirebasePersistentCache.invalidate(path);
    }
  },
  
  // === AUTO SYNC ===
  startAutoSync() {
    if (this.autoSyncInterval) {
      clearInterval(this.autoSyncInterval);
    }
    
    this.autoSyncInterval = setInterval(() => {
      if (navigator.onLine && !this.syncInProgress) {
        this.processQueue();
      }
    }, this.AUTO_SYNC_DELAY);
    
    console.log(`⏰ Auto-sync started (every ${this.AUTO_SYNC_DELAY / 1000}s)`);
  },
  
  stopAutoSync() {
    if (this.autoSyncInterval) {
      clearInterval(this.autoSyncInterval);
      this.autoSyncInterval = null;
      console.log('⏹️ Auto-sync stopped');
    }
  },
  
  // === SYNC INDICATOR ===
  updateSyncIndicator(status = null) {
    // Update visual indicator if element exists
    const indicator = document.getElementById('sync-status-indicator');
    if (!indicator) return;
    
    if (status === 'syncing') {
      indicator.className = 'sync-indicator syncing';
      indicator.title = 'Syncing to Firebase...';
    } else if (status === 'synced') {
      indicator.className = 'sync-indicator synced';
      indicator.title = 'All data synced';
    } else if (status === 'error') {
      indicator.className = 'sync-indicator error';
      indicator.title = 'Sync error - click to retry';
    } else {
      // Check pending count
      this.getPendingItems().then(items => {
        if (items.length > 0) {
          indicator.className = 'sync-indicator pending';
          indicator.title = `${items.length} items pending sync`;
          indicator.textContent = items.length;
        } else {
          indicator.className = 'sync-indicator synced';
          indicator.title = 'All data synced';
          indicator.textContent = '';
        }
      });
    }
  },
  
  // === GET QUEUE STATS ===
  async getStats() {
    const allItems = await this.getAllQueueItems();
    
    const stats = {
      total: allItems.length,
      pending: 0,
      processing: 0,
      completed: 0,
      failed: 0,
      byPath: {},
      byOperation: {}
    };
    
    allItems.forEach(item => {
      stats[item.status]++;
      
      const rootPath = item.path.split('/')[0];
      stats.byPath[rootPath] = (stats.byPath[rootPath] || 0) + 1;
      stats.byOperation[item.operation] = (stats.byOperation[item.operation] || 0) + 1;
    });
    
    return stats;
  },
  
  // === FORCE SYNC ALL ===
  async forceSyncAll() {
    console.log('🚀 Force syncing all pending items...');
    return this.processQueue(true);
  },
  
  // === CLEAR ALL FAILED ===
  async clearFailed() {
    await this.init();
    
    return new Promise((resolve) => {
      const tx = HybridDB.localDB.transaction([this.STORE_NAME], 'readwrite');
      const store = tx.objectStore(this.STORE_NAME);
      const index = store.index('status');
      const request = index.openCursor('failed');
      let count = 0;
      
      request.onsuccess = (event) => {
        const cursor = event.target.result;
        if (cursor) {
          store.delete(cursor.primaryKey);
          count++;
          cursor.continue();
        }
      };
      
      tx.oncomplete = () => {
        console.log(`🗑️ Cleared ${count} failed items`);
        this.updateSyncIndicator();
        resolve(count);
      };
    });
  },
  
  // === RETRY FAILED ===
  async retryFailed() {
    await this.init();
    
    return new Promise((resolve) => {
      const tx = HybridDB.localDB.transaction([this.STORE_NAME], 'readwrite');
      const store = tx.objectStore(this.STORE_NAME);
      const index = store.index('status');
      const request = index.openCursor('failed');
      let count = 0;
      
      request.onsuccess = (event) => {
        const cursor = event.target.result;
        if (cursor) {
          const item = cursor.value;
          item.status = 'pending';
          item.retryCount = 0;
          store.put(item);
          count++;
          cursor.continue();
        }
      };
      
      tx.oncomplete = () => {
        console.log(`🔄 Reset ${count} failed items for retry`);
        this.updateSyncIndicator();
        resolve(count);
      };
    });
  }
};

// === SMART SAVE FUNCTIONS ===
// Fungsi save yang menyimpan ke IndexedDB dulu, lalu queue untuk Firebase

async function smartSaveToDB(path, data, options = {}) {
  const { 
    immediate = false,  // Langsung sync ke Firebase tanpa queue
    priority = 'normal',
    skipLocal = false   // Skip simpan ke local (untuk data yang hanya di Firebase)
  } = options;
  
  // Cek apakah path ini untuk Firebase
  const isFirebasePath = HybridDB.shouldUseFirebase(path);
  
  if (isFirebasePath) {
    // Data Firebase (shares, productionQueue)
    if (immediate && navigator.onLine && typeof database !== 'undefined') {
      // Langsung ke Firebase
      await database.ref(path).set(data);
      if (typeof trackFirebaseWrite === 'function') trackFirebaseWrite(data);
      console.log(`🔥 Immediate save to Firebase: ${path}`);
    } else {
      // Simpan ke local sebagai backup
      if (!skipLocal) {
        await HybridDB.localSet(path, data);
      }
      // Queue untuk sync nanti
      await PendingSyncQueue.addToQueue('set', path, data, { priority });
      console.log(`📝 Queued for Firebase: ${path}`);
    }
  } else {
    // Data lokal (invoices, expenses, dll)
    await HybridDB.localSet(path, data);
    console.log(`💾 Saved locally: ${path}`);
  }
}

async function smartUpdateToDB(path, data, options = {}) {
  const { immediate = false, priority = 'normal' } = options;
  
  const isFirebasePath = HybridDB.shouldUseFirebase(path);
  
  if (isFirebasePath) {
    if (immediate && navigator.onLine && typeof database !== 'undefined') {
      await database.ref(path).update(data);
      if (typeof trackFirebaseWrite === 'function') trackFirebaseWrite(data);
      console.log(`🔥 Immediate update to Firebase: ${path}`);
    } else {
      // Update local
      const existing = await HybridDB.localGet(path);
      const merged = { ...(existing || {}), ...data };
      await HybridDB.localSet(path, merged);
      // Queue for sync
      await PendingSyncQueue.addToQueue('update', path, data, { priority });
      console.log(`📝 Queued update for Firebase: ${path}`);
    }
  } else {
    // Local update
    const existing = await HybridDB.localGet(path);
    const merged = { ...(existing || {}), ...data };
    await HybridDB.localSet(path, merged);
    console.log(`💾 Updated locally: ${path}`);
  }
}

async function smartDeleteFromDB(path, options = {}) {
  const { immediate = false, priority = 'high' } = options;
  
  const isFirebasePath = HybridDB.shouldUseFirebase(path);
  
  if (isFirebasePath) {
    if (immediate && navigator.onLine && typeof database !== 'undefined') {
      await database.ref(path).remove();
      console.log(`🔥 Immediate delete from Firebase: ${path}`);
    } else {
      // Delete local
      await HybridDB.localDelete(path);
      // Queue for sync
      await PendingSyncQueue.addToQueue('delete', path, null, { priority });
      console.log(`📝 Queued delete for Firebase: ${path}`);
    }
  } else {
    await HybridDB.localDelete(path);
    console.log(`💾 Deleted locally: ${path}`);
  }
}

async function smartPushToDB(path, data, options = {}) {
  const { immediate = false, priority = 'normal' } = options;
  
  const isFirebasePath = HybridDB.shouldUseFirebase(path);
  const key = HybridDB.generatePushKey();
  const fullPath = `${path}/${key}`;
  
  if (isFirebasePath) {
    if (immediate && navigator.onLine && typeof database !== 'undefined') {
      const ref = database.ref(path).push();
      await ref.set(data);
      if (typeof trackFirebaseWrite === 'function') trackFirebaseWrite(data);
      console.log(`🔥 Immediate push to Firebase: ${path}`);
      return ref.key;
    } else {
      // Save locally
      await HybridDB.localSet(fullPath, data);
      // Queue for sync
      await PendingSyncQueue.addToQueue('set', fullPath, data, { priority });
      console.log(`📝 Queued push for Firebase: ${fullPath}`);
      return key;
    }
  } else {
    await HybridDB.localSet(fullPath, data);
    console.log(`💾 Pushed locally: ${fullPath}`);
    return key;
  }
}

// === SYNC STATUS UI ===
function createSyncStatusIndicator() {
  // Don't create if already exists
  if (document.getElementById('sync-status-indicator')) return;
  
  const indicator = document.createElement('div');
  indicator.id = 'sync-status-indicator';
  indicator.className = 'sync-indicator synced';
  indicator.title = 'Sync status';
  indicator.onclick = async () => {
    const stats = await PendingSyncQueue.getStats();
    if (stats.pending > 0 || stats.failed > 0) {
      showSyncStatusPopup(stats);
    }
  };
  
  // Add styles
  const style = document.createElement('style');
  style.textContent = `
    @keyframes pulse {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.1); }
    }
    @keyframes spin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }
  `;
  
  document.head.appendChild(style);
  document.body.appendChild(indicator);
  
  // Update indicator
  PendingSyncQueue.updateSyncIndicator();
}

function showSyncStatusPopup(stats) {
  const existing = document.getElementById('sync-status-popup');
  if (existing) existing.remove();
  
  const popup = document.createElement('div');
  popup.id = 'sync-status-popup';
  popup.innerHTML = `
    <style>
      #sync-status-popup {
        position: fixed;
        bottom: 70px;
        right: 20px;
        background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
        border-radius: 12px;
        padding: 16px;
        min-width: 280px;
        box-shadow: 0 10px 40px rgba(0,0,0,0.5);
        z-index: 10000;
        color: white;
        font-family: 'Exo 2', sans-serif;
      }
      .sync-popup-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 12px;
        padding-bottom: 8px;
        border-bottom: 1px solid rgba(255,255,255,0.1);
      }
      .sync-popup-header h3 {
        margin: 0;
        font-size: 14px;
      }
      .sync-popup-close {
        background: none;
        border: none;
        color: #888;
        cursor: pointer;
        padding: 4px;
        font-size: 16px;
      }
      .sync-popup-close:hover {
        color: white;
      }
      .sync-stat {
        display: flex;
        justify-content: space-between;
        padding: 6px 0;
        font-size: 13px;
      }
      .sync-stat-label {
        color: #888;
      }
      .sync-stat-value {
        font-weight: 600;
      }
      .sync-stat-value.pending { color: #f59e0b; }
      .sync-stat-value.failed { color: #ef4444; }
      .sync-stat-value.success { color: #10b981; }
      .sync-popup-actions {
        display: flex;
        gap: 8px;
        margin-top: 12px;
      }
      .sync-popup-btn {
        flex: 1;
        padding: 8px 12px;
        border: none;
        border-radius: 6px;
        cursor: pointer;
        font-size: 12px;
        font-weight: 600;
        transition: all 0.2s;
      }
      .sync-popup-btn.primary {
        background: #3b82f6;
        color: white;
      }
      .sync-popup-btn.primary:hover {
        background: #2563eb;
      }
      .sync-popup-btn.secondary {
        background: rgba(255,255,255,0.1);
        color: #ccc;
      }
      .sync-popup-btn.secondary:hover {
        background: rgba(255,255,255,0.2);
      }
    </style>
    <div class="sync-popup-header">
      <h3>📊 Sync Status</h3>
      <button class="sync-popup-close" onclick="this.closest('#sync-status-popup').remove()">×</button>
    </div>
    <div class="sync-stat">
      <span class="sync-stat-label">Pending</span>
      <span class="sync-stat-value pending">${stats.pending}</span>
    </div>
    <div class="sync-stat">
      <span class="sync-stat-label">Failed</span>
      <span class="sync-stat-value failed">${stats.failed}</span>
    </div>
    <div class="sync-stat">
      <span class="sync-stat-label">Completed</span>
      <span class="sync-stat-value success">${stats.completed}</span>
    </div>
    <div class="sync-popup-actions">
      <button class="sync-popup-btn primary" onclick="PendingSyncQueue.forceSyncAll().then(() => this.closest('#sync-status-popup').remove())">
        🚀 Sync Now
      </button>
      ${stats.failed > 0 ? `
      <button class="sync-popup-btn secondary" onclick="PendingSyncQueue.retryFailed().then(() => this.closest('#sync-status-popup').remove())">
        🔄 Retry Failed
      </button>
      ` : ''}
    </div>
  `;
  
  document.body.appendChild(popup);
  
  // Auto close after 10 seconds
  setTimeout(() => {
    popup.remove();
  }, 10000);
}

// Initialize sync status indicator when DOM ready
document.addEventListener('DOMContentLoaded', () => {
  setTimeout(createSyncStatusIndicator, 1000);
});

// Initialize PendingSyncQueue
PendingSyncQueue.init().catch(console.error);

// === EXPORT TO WINDOW ===
window.HybridDB = HybridDB;
window.hybridSaveToDB = hybridSaveToDB;
window.hybridClearAndSaveToDB = hybridClearAndSaveToDB;
window.hybridGetFromDB = hybridGetFromDB;
window.hybridDeleteFromDB = hybridDeleteFromDB;
window.exportLocalData = exportLocalData;
window.importLocalData = importLocalData;
window.getStorageInfo = getStorageInfo;
window.getHybridDBStats = getHybridDBStats;
window.migrateFirebaseToLocal = migrateFirebaseToLocal;
window.forceMigrateFirebaseToLocal = forceMigrateFirebaseToLocal;
window.checkDataSources = checkDataSources;

// Pending Sync Queue exports
window.PendingSyncQueue = PendingSyncQueue;
window.smartSaveToDB = smartSaveToDB;
window.smartUpdateToDB = smartUpdateToDB;
window.smartDeleteFromDB = smartDeleteFromDB;
window.smartPushToDB = smartPushToDB;

// Cloud Sync exports
window.CloudSync = CloudSync;
window.showCloudSyncUI = showCloudSyncUI;
window.handleRepairData = handleRepairData;
window.handleSyncToFirebase = handleSyncToFirebase;
window.handleDownloadAndSyncToFirebase = handleDownloadAndSyncToFirebase;

console.log('✅ Hybrid Database System loaded');
console.log('☁️ Cloud Sync System loaded');
console.log('💡 Tips:');
console.log('   - showCloudSyncUI() - Buka UI sinkronisasi cloud');
console.log('   - CloudSync.uploadToCloud() - Upload data ke cloud backup');
console.log('   - CloudSync.downloadFromCloud() - Download data dari cloud (SAFE mode)');
console.log('   - CloudSync.syncToFirebaseRoot() - Sync data lokal ke Firebase root paths');
console.log('   - CloudSync.downloadAndSyncToFirebase() - Download + Sync ke Firebase (all-in-one)');
console.log('   - CloudSync.repairCorruptData() - Perbaiki data corrupt');
console.log('   - CloudSync.getCloudStatus() - Cek status backup cloud');
console.log('   - CloudSync.downloadFromCloud() - Download data dari cloud (SAFE mode dengan backup & rollback)');
console.log('   - CloudSync.safeDownloadFromCloud() - Download dengan info status lengkap');
console.log('   - CloudSync.repairCorruptData() - Perbaiki data corrupt');
console.log('   - CloudSync.getCloudStatus() - Cek status backup cloud');

// === AUTO MIGRATE STOK KAOS DARI FIREBASE ===
// Jalankan otomatis saat page load untuk memastikan data stokKaos tersedia
(async function autoMigrateStokKaos() {
  // Tunggu Firebase siap
  const waitForFirebase = () => new Promise((resolve) => {
    const check = () => {
      if (typeof database !== 'undefined' && database) {
        resolve(true);
      } else {
        setTimeout(check, 500);
      }
    };
    check();
    // Timeout setelah 10 detik
    setTimeout(() => resolve(false), 10000);
  });

  const firebaseReady = await waitForFirebase();
  if (!firebaseReady) {
    console.log('⚠️ Auto-migrate: Firebase tidak tersedia');
    return;
  }

  try {
    // Cek apakah stokKaos sudah ada di IndexedDB
    await HybridDB.init();
    const localStok = await HybridDB.localGetAll('stokKaos');
    
    if (localStok && Object.keys(localStok).length > 0) {
      console.log(`✅ StokKaos sudah ada di IndexedDB: ${Object.keys(localStok).length} item`);
      return;
    }

    // Ambil dari Firebase
    console.log('🔄 Auto-migrating stokKaos dari Firebase...');
    const snapshot = await database.ref('stokKaos').once('value');
    const firebaseStok = snapshot.val();

    if (firebaseStok && Object.keys(firebaseStok).length > 0) {
      // Simpan ke IndexedDB per-item (agar bisa dibaca dengan localGetAll)
      for (const [key, value] of Object.entries(firebaseStok)) {
        await HybridDB.localSet(`stokKaos/${key}`, value);
      }
      console.log(`✅ StokKaos berhasil di-migrate: ${Object.keys(firebaseStok).length} item`);
    } else {
      console.log('ℹ️ Tidak ada data stokKaos di Firebase');
    }
  } catch (error) {
    console.error('❌ Auto-migrate stokKaos error:', error);
  }
})();

// === FORCE MIGRATE STOK KAOS (Manual) ===
// Hapus data lokal dan ambil ulang dari Firebase
async function forceMigrateStokKaos() {
  try {
    console.log('🗑️ Menghapus data stokKaos lokal...');
    await HybridDB.init();
    await HybridDB.localClearPath('stokKaos');
    
    console.log('🔄 Mengambil stokKaos dari Firebase...');
    const snapshot = await database.ref('stokKaos').once('value');
    const firebaseStok = snapshot.val();
    
    if (firebaseStok && Object.keys(firebaseStok).length > 0) {
      for (const [key, value] of Object.entries(firebaseStok)) {
        await HybridDB.localSet(`stokKaos/${key}`, value);
      }
      console.log(`✅ StokKaos berhasil di-migrate: ${Object.keys(firebaseStok).length} item`);
      return { success: true, count: Object.keys(firebaseStok).length };
    } else {
      console.log('ℹ️ Tidak ada data stokKaos di Firebase');
      return { success: false, message: 'Tidak ada data stokKaos di Firebase' };
    }
  } catch (error) {
    console.error('❌ Force migrate stokKaos error:', error);
    return { success: false, error: error.message };
  }
}

window.forceMigrateStokKaos = forceMigrateStokKaos;

// === LOGGING & TIPS ===
console.log('✅ Hybrid Database System loaded');
console.log('☁️ Cloud Sync System loaded');
console.log('📝 Pending Sync Queue loaded');
console.log('');
console.log('💡 Fitur Hemat Firebase Usage:');
console.log('   1. Data disimpan ke IndexedDB DULU sebelum Firebase');
console.log('   2. Offline mode - bisa bekerja tanpa internet');
console.log('   3. Auto-sync setiap 30 detik saat online');
console.log('   4. Batch upload untuk menghemat operasi Firebase');
console.log('');
console.log('🔧 Debug commands:');
console.log('   - PendingSyncQueue.getStats() - Lihat status pending sync');
console.log('   - PendingSyncQueue.forceSyncAll() - Sync semua data sekarang');
console.log('   - PendingSyncQueue.getPendingItems() - Lihat item yang pending');
console.log('   - showCloudSyncUI() - Buka UI sinkronisasi cloud');
console.log('   - getHybridDBStats() - Statistik penyimpanan lokal');
