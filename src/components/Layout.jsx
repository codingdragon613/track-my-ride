import { Outlet, Link } from 'react-router-dom';
import { Car, PlusCircle, List, Settings, Download } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function Layout() {
    const [deferredPrompt, setDeferredPrompt] = useState(null);

    useEffect(() => {
        const handler = (e) => {
            e.preventDefault();
            setDeferredPrompt(e);
        };
        window.addEventListener('beforeinstallprompt', handler);
        return () => window.removeEventListener('beforeinstallprompt', handler);
    }, []);

    const handleInstallClick = async () => {
        if (!deferredPrompt) return;
        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        if (outcome === 'accepted') {
            setDeferredPrompt(null);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            {/* Header */}
            <header className="bg-white shadow-sm sticky top-0 z-10">
                <div className="max-w-3xl mx-auto px-4 h-16 flex items-center justify-between">
                    <Link to="/" className="flex items-center gap-2 font-bold text-xl text-blue-600">
                        <Car className="w-6 h-6" />
                        <span>TrackMyRide</span>
                    </Link>
                    <div className="flex items-center gap-4">
                        {deferredPrompt && (
                            <button
                                onClick={handleInstallClick}
                                className="flex items-center gap-1 text-sm font-medium text-blue-600 bg-blue-50 px-3 py-1.5 rounded-full hover:bg-blue-100 transition-colors"
                            >
                                <Download className="w-4 h-4" />
                                Install
                            </button>
                        )}
                        {/* Placeholder for User Menu */}
                        <div className="w-8 h-8 bg-gray-200 rounded-full"></div>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="flex-1 max-w-3xl mx-auto w-full p-4">
                <Outlet />
            </main>

            {/* Mobile Bottom Nav */}
            <nav className="bg-white border-t border-gray-200 fixed bottom-0 w-full pb-safe md:hidden">
                <div className="flex justify-around items-center h-16">
                    <Link to="/" className="flex flex-col items-center text-gray-600 hover:text-blue-600">
                        <List className="w-6 h-6" />
                        <span className="text-xs mt-1">Vehicles</span>
                    </Link>
                    <Link to="/add-vehicle" className="flex flex-col items-center text-blue-600">
                        <PlusCircle className="w-10 h-10 -mt-4 bg-white rounded-full shadow-lg" />
                        <span className="text-xs mt-1 font-medium">Add</span>
                    </Link>
                    <Link to="/settings" className="flex flex-col items-center text-gray-600 hover:text-blue-600">
                        <Settings className="w-6 h-6" />
                        <span className="text-xs mt-1">Settings</span>
                    </Link>
                </div>
            </nav>
        </div>
    );
}
