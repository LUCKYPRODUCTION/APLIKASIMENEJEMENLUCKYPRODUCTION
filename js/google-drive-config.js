// Google Drive Integration Config
// Isi dengan kredensial Google Cloud OAuth untuk Web.
// 1) Buat OAuth Client ID (Web) di Google Cloud Console
// 2) Tambahkan Authorized JavaScript origins (mis: http://localhost:5500 atau domain hosting Anda)
// 3) Pastikan Drive API aktif (Google Drive API)
//
// Catatan: Tanpa konfigurasi ini, fitur Google Drive akan non-aktif.

window.GOOGLE_DRIVE_CLIENT_ID = "587523087230-dtj8ldjfbi1jt70tg8snhi86gq46vond.apps.googleusercontent.com"; // OAuth Client ID (Web)

// Scope minimal agar aplikasi bisa membuat/membaca file yang dibuat oleh aplikasi ini.
window.GOOGLE_DRIVE_SCOPES = "https://www.googleapis.com/auth/drive.file";

// Prefix nama file backup di Drive
window.GOOGLE_DRIVE_BACKUP_PREFIX = "KANVASMERCH";
