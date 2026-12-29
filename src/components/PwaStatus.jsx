import { useEffect, useState } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';

export default function PwaStatus() {
  const { needRefresh: [needRefresh, setNeedRefresh], updateServiceWorker } = useRegisterSW();
  const [installEvent, setInstallEvent] = useState(null);

  useEffect(() => {
    const onPrompt = (e) => { e.preventDefault(); setInstallEvent(e); };
    const onInstalled = () => setInstallEvent(null);
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);
  const install = async () => {
    await installEvent.prompt();
    setInstallEvent(null); // the browser allows each event to be used once
  };

  return (
    <footer>
      {installEvent && <button onClick={install}>Install app</button>}
      {needRefresh && (
        <div className="toast" role="status">
          <span>A new version is ready.</span>
          <button className="primary" onClick={() => updateServiceWorker(true)}>Update</button>
          <button onClick={() => setNeedRefresh(false)}>Later</button>
        </div>
      )}
    </footer>
  );
}
