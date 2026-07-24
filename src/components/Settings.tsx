export default function Settings({ appName, setAppName }: { appName: string; setAppName: (name: string) => void }) {
  return (
    <div className="mx-auto max-w-3xl space-y-8 animate-in fade-in duration-300">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight text-gray-900">Settings</h1>
        <p className="mt-2 text-sm text-gray-500">Manage your application preferences.</p>
      </header>

      <div className="rounded-3xl bg-white p-8 shadow-[0_2px_10px_rgba(0,0,0,0.02)] border border-gray-100">
        <h2 className="text-lg font-medium text-gray-900">General</h2>
        <div className="mt-6 space-y-4">
          <div>
            <label htmlFor="appName" className="block text-sm font-medium text-gray-700">
              Application Name
            </label>
            <p className="mb-3 text-xs text-gray-500">This name will be displayed in the sidebar and login screen.</p>
            <input
              id="appName"
              type="text"
              value={appName}
              onChange={(e) => setAppName(e.target.value)}
              className="w-full max-w-md rounded-xl bg-gray-50 px-4 py-2.5 text-sm text-gray-900 outline-none transition-all focus:bg-white focus:ring-2 focus:ring-black/10"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
