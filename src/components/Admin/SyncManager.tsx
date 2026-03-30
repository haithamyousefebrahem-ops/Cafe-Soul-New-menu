import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';

const SyncManager: React.FC = () => {
  const { settings, setSettings, menuItems, categories } = useApp();
  const [syncing, setSyncing] = useState(false);
  const [lastSync, setLastSync] = useState<string | null>(
    localStorage.getItem('lastSync')
  );
  const [syncLog, setSyncLog] = useState<string[]>([]);

  const addLog = (message: string) => {
    setSyncLog(prev => [...prev, `[${new Date().toLocaleTimeString('ar-LY')}] ${message}`]);
  };

  const generateDataFile = () => {
    const data = {
      settings,
      menuItems,
      categories,
      exportedAt: new Date().toISOString(),
      version: '1.0',
    };
    return JSON.stringify(data, null, 2);
  };

  const downloadBackup = () => {
    const data = generateDataFile();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cafe-soul-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    addLog('✅ تم تحميل النسخة الاحتياطية');
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        if (data.settings && data.menuItems && data.categories) {
          if (confirm('هل أنت متأكد من استيراد هذه البيانات؟ سيتم استبدال جميع البيانات الحالية.')) {
            setSettings(data.settings);
            localStorage.setItem('menuItems', JSON.stringify(data.menuItems));
            localStorage.setItem('categories', JSON.stringify(data.categories));
            addLog('✅ تم استيراد البيانات بنجاح');
            alert('تم استيراد البيانات بنجاح. سيتم إعادة تحميل الصفحة.');
            window.location.reload();
          }
        } else {
          throw new Error('ملف غير صالح');
        }
      } catch {
        alert('خطأ في قراءة الملف. تأكد من أنه ملف نسخة احتياطية صالح.');
        addLog('❌ خطأ في استيراد البيانات');
      }
    };
    reader.readAsText(file);
  };

  const syncToGitHub = async () => {
    if (!settings.githubRepo || !settings.githubToken) {
      alert('الرجاء إدخال معلومات GitHub أولاً');
      return;
    }

    setSyncing(true);
    addLog('🔄 جاري الاتصال بـ GitHub...');

    try {
      const [owner, repo] = settings.githubRepo.split('/');
      const content = btoa(unescape(encodeURIComponent(generateDataFile())));
      const path = 'data/menu-data.json';

      // Get current file SHA if exists
      let sha = '';
      try {
        const getResponse = await fetch(
          `https://api.github.com/repos/${owner}/${repo}/contents/${path}`,
          {
            headers: {
              Authorization: `token ${settings.githubToken}`,
              Accept: 'application/vnd.github.v3+json',
            },
          }
        );
        if (getResponse.ok) {
          const fileData = await getResponse.json();
          sha = fileData.sha;
        }
      } catch {
        // File doesn't exist, will create new
      }

      addLog('📤 جاري رفع التعديلات...');

      const response = await fetch(
        `https://api.github.com/repos/${owner}/${repo}/contents/${path}`,
        {
          method: 'PUT',
          headers: {
            Authorization: `token ${settings.githubToken}`,
            Accept: 'application/vnd.github.v3+json',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            message: `تحديث بيانات المنيو - ${new Date().toLocaleString('ar-LY')}`,
            content,
            sha: sha || undefined,
          }),
        }
      );

      if (response.ok) {
        const now = new Date().toLocaleString('ar-LY');
        setLastSync(now);
        localStorage.setItem('lastSync', now);
        addLog('✅ تم المزامنة بنجاح!');
        alert('تم رفع التعديلات إلى GitHub بنجاح!');
      } else {
        const error = await response.json();
        throw new Error(error.message);
      }
    } catch (error) {
      addLog(`❌ خطأ: ${error instanceof Error ? error.message : 'فشل الاتصال'}`);
      alert('فشل في المزامنة. تحقق من معلومات GitHub.');
    } finally {
      setSyncing(false);
    }
  };

  const copyShareLink = () => {
    const data = generateDataFile();
    const encoded = btoa(unescape(encodeURIComponent(data)));
    // For demo, just copy to clipboard
    navigator.clipboard.writeText(window.location.origin + '?data=' + encoded.substring(0, 100) + '...');
    addLog('📋 تم نسخ رابط المشاركة');
    alert('تم نسخ الرابط! (ملاحظة: لمشاركة البيانات الكاملة استخدم GitHub أو تحميل النسخة الاحتياطية)');
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <h2 className="text-xl font-bold">المزامنة والنسخ الاحتياطي</h2>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <button
          onClick={downloadBackup}
          className="p-6 bg-white rounded-xl shadow-lg hover:shadow-xl transition-all text-center"
        >
          <span className="text-4xl block mb-3">💾</span>
          <h3 className="font-bold mb-1">تحميل نسخة احتياطية</h3>
          <p className="text-sm text-gray-500">حفظ جميع البيانات في ملف</p>
        </button>

        <label className="p-6 bg-white rounded-xl shadow-lg hover:shadow-xl transition-all text-center cursor-pointer">
          <span className="text-4xl block mb-3">📂</span>
          <h3 className="font-bold mb-1">استيراد نسخة احتياطية</h3>
          <p className="text-sm text-gray-500">استعادة البيانات من ملف</p>
          <input
            type="file"
            accept=".json"
            onChange={handleImport}
            className="hidden"
          />
        </label>
      </div>

      {/* GitHub Sync */}
      <div className="bg-white rounded-xl p-6 shadow-lg space-y-4">
        <h3 className="font-bold flex items-center gap-2">
          <span>🔄</span>
          المزامنة مع GitHub
        </h3>
        
        <p className="text-sm text-gray-600">
          اربط المنيو بمستودع GitHub لمزامنة التعديلات تلقائياً ونشرها للعملاء.
        </p>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            رابط المستودع (owner/repo)
          </label>
          <input
            type="text"
            value={settings.githubRepo}
            onChange={(e) => setSettings({ ...settings, githubRepo: e.target.value })}
            className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500"
            placeholder="username/repository"
            dir="ltr"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            رمز الوصول (Personal Access Token)
          </label>
          <input
            type="password"
            value={settings.githubToken}
            onChange={(e) => setSettings({ ...settings, githubToken: e.target.value })}
            className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500"
            placeholder="ghp_xxxxxxxxxxxxx"
            dir="ltr"
          />
          <p className="text-xs text-gray-500 mt-1">
            أنشئ رمز من: GitHub → Settings → Developer settings → Personal access tokens
          </p>
        </div>

        <button
          onClick={syncToGitHub}
          disabled={syncing || !settings.githubRepo || !settings.githubToken}
          className={`w-full py-4 rounded-xl text-white font-bold flex items-center justify-center gap-2 transition-all ${
            syncing ? 'bg-gray-400' : 'hover:opacity-90'
          }`}
          style={{ backgroundColor: syncing ? undefined : settings.primaryColor }}
        >
          {syncing ? (
            <>
              <span className="animate-spin">⏳</span>
              <span>جاري المزامنة...</span>
            </>
          ) : (
            <>
              <span>🚀</span>
              <span>مزامنة ورفع التعديلات</span>
            </>
          )}
        </button>

        {lastSync && (
          <p className="text-center text-sm text-gray-500">
            آخر مزامنة: {lastSync}
          </p>
        )}
      </div>

      {/* Share Link */}
      <div className="bg-white rounded-xl p-6 shadow-lg space-y-4">
        <h3 className="font-bold flex items-center gap-2">
          <span>🔗</span>
          مشاركة المنيو
        </h3>
        
        <button
          onClick={copyShareLink}
          className="w-full py-3 bg-blue-100 text-blue-700 rounded-xl font-medium flex items-center justify-center gap-2"
        >
          <span>📋</span>
          <span>نسخ رابط المنيو</span>
        </button>
      </div>

      {/* Sync Log */}
      {syncLog.length > 0 && (
        <div className="bg-gray-900 rounded-xl p-4 text-green-400 font-mono text-sm max-h-48 overflow-y-auto">
          <div className="flex items-center justify-between mb-2">
            <span className="text-gray-400">سجل العمليات</span>
            <button
              onClick={() => setSyncLog([])}
              className="text-gray-500 hover:text-gray-300"
            >
              مسح
            </button>
          </div>
          {syncLog.map((log, i) => (
            <div key={i}>{log}</div>
          ))}
        </div>
      )}

      {/* Info */}
      <div className="bg-amber-50 rounded-xl p-4 text-amber-700 text-sm space-y-2">
        <p className="font-bold">💡 نصائح:</p>
        <ul className="list-disc list-inside space-y-1">
          <li>احتفظ دائماً بنسخة احتياطية من بياناتك</li>
          <li>استخدم GitHub لمشاركة المنيو مع فريقك</li>
          <li>يمكنك نشر الموقع على Vercel أو Netlify من GitHub</li>
        </ul>
      </div>
    </div>
  );
};

export default SyncManager;
