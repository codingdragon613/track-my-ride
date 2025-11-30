import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Wrench, Calendar, MapPin, DollarSign, Plus, Car, FileText } from 'lucide-react';
import { VehicleService } from '../lib/vehicleService';
import { DEFAULT_MAINTENANCE_SCHEDULE, calculateNextService, getEffectiveSchedule } from '../lib/maintenanceData';

export default function VehicleDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [vehicle, setVehicle] = useState(null);
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isEditingSchedule, setIsEditingSchedule] = useState(false);

    useEffect(() => {
        const loadData = async () => {
            try {
                const [vehicleData, logsData] = await Promise.all([
                    VehicleService.getVehicleById(id),
                    VehicleService.getServiceLogs(id)
                ]);
                setVehicle(vehicleData);
                setLogs(logsData);
            } catch (error) {
                console.error('Failed to load vehicle data', error);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, [id]);

    const handleScheduleUpdate = async (itemId, updates) => {
        const currentPrefs = vehicle.maintenancePreferences || {};
        const newPrefs = {
            ...currentPrefs,
            [itemId]: { ...currentPrefs[itemId], ...updates }
        };

        // Optimistic update
        setVehicle(prev => ({ ...prev, maintenancePreferences: newPrefs }));

        try {
            await VehicleService.updateVehicle(id, { maintenancePreferences: newPrefs });
        } catch (error) {
            console.error("Failed to update schedule", error);
            // Revert on failure (could be improved)
        }
    };

    if (loading) {
        return <div className="flex justify-center p-12"><div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div></div>;
    }

    if (!vehicle) {
        return <div className="p-8 text-center">Vehicle not found</div>;
    }

    return (
        <div className="space-y-6 pb-20">
            {/* Header */}
            <div className="flex items-center gap-4">
                <button onClick={() => navigate('/')} className="p-2 hover:bg-gray-100 rounded-full">
                    <ArrowLeft className="w-6 h-6 text-gray-600" />
                </button>
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">{vehicle.year} {vehicle.make} {vehicle.model}</h1>
                    {vehicle.nickname && <p className="text-blue-600 text-sm font-medium">{vehicle.nickname}</p>}
                </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 gap-4">
                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                    <p className="text-gray-500 text-xs uppercase font-bold tracking-wider">Mileage</p>
                    <p className="text-2xl font-bold text-gray-900 mt-1">{vehicle.mileage.toLocaleString()}</p>
                </div>
                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                    <p className="text-gray-500 text-xs uppercase font-bold tracking-wider">VIN</p>
                    <p className="text-lg font-mono font-medium text-gray-700 mt-1 truncate">{vehicle.vin || 'N/A'}</p>
                </div>
            </div>

            {/* Maintenance Status */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 space-y-4">
                <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                    <div className="flex items-center gap-2">
                        <Wrench className="w-5 h-5 text-blue-600" />
                        <h2 className="font-semibold text-lg text-gray-800">Maintenance Status</h2>
                    </div>
                    <button
                        onClick={() => setIsEditingSchedule(!isEditingSchedule)}
                        className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                    >
                        {isEditingSchedule ? 'Done' : 'Customize'}
                    </button>
                </div>

                <div className="grid gap-4">
                    {isEditingSchedule ? (
                        // EDIT MODE
                        <div className="space-y-4">
                            <p className="text-sm text-gray-500 bg-blue-50 p-3 rounded-lg">
                                Uncheck items you don't need (like Oil Changes for EVs) or adjust the miles.
                            </p>
                            {DEFAULT_MAINTENANCE_SCHEDULE.map(item => {
                                const prefs = vehicle.maintenancePreferences || {};
                                const pref = prefs[item.id] || {};
                                const isEnabled = pref.enabled !== false;
                                const miles = pref.intervalMiles || item.intervalMiles;

                                return (
                                    <div key={item.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                        <div className="flex items-center gap-3">
                                            <input
                                                type="checkbox"
                                                checked={isEnabled}
                                                onChange={(e) => handleScheduleUpdate(item.id, { enabled: e.target.checked })}
                                                className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
                                            />
                                            <div>
                                                <span className={`font-medium ${isEnabled ? 'text-gray-900' : 'text-gray-400'}`}>
                                                    {item.name}
                                                </span>
                                            </div>
                                        </div>
                                        {isEnabled && (
                                            <div className="flex items-center gap-2">
                                                <span className="text-sm text-gray-500">Every</span>
                                                <input
                                                    type="number"
                                                    value={miles}
                                                    onChange={(e) => handleScheduleUpdate(item.id, { intervalMiles: parseInt(e.target.value) })}
                                                    className="w-20 p-1 text-right border border-gray-300 rounded text-sm"
                                                />
                                                <span className="text-sm text-gray-500">mi</span>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        // VIEW MODE
                        getEffectiveSchedule(vehicle).map(item => {
                            const status = calculateNextService(vehicle, logs, item);

                            let statusColor = 'bg-green-100 text-green-700';
                            let statusText = 'OK';

                            if (status.status === 'overdue') {
                                statusColor = 'bg-red-100 text-red-700';
                                statusText = 'Overdue';
                            } else if (status.status === 'due_soon') {
                                statusColor = 'bg-yellow-100 text-yellow-700';
                                statusText = 'Due Soon';
                            }

                            return (
                                <div key={item.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                    <div>
                                        <h3 className="font-medium text-gray-900">{item.name}</h3>
                                        <p className="text-xs text-gray-500">
                                            Every {item.intervalMiles.toLocaleString()} mi / {item.intervalMonths} mos
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <span className={`inline-block px-2 py-1 rounded-full text-xs font-bold ${statusColor} mb-1`}>
                                            {statusText}
                                        </span>
                                        <p className="text-xs text-gray-500">
                                            Next: {status.dueMileage.toLocaleString()} mi
                                        </p>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>

            {/* Service History */}
            <div>
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-bold text-gray-900">Service History</h2>
                    <div className="flex gap-2">
                        <Link
                            to={`/vehicle/${id}/report`}
                            className="flex items-center gap-1 text-sm font-medium text-gray-600 bg-white border border-gray-200 px-3 py-1.5 rounded-lg hover:bg-gray-50 transition-colors"
                        >
                            <FileText className="w-4 h-4" />
                            Report
                        </Link>
                        <Link
                            to={`/vehicle/${id}/add-service`}
                            className="flex items-center gap-1 text-sm font-medium text-blue-600 bg-blue-50 px-3 py-1.5 rounded-lg hover:bg-blue-100 transition-colors"
                        >
                            <Plus className="w-4 h-4" />
                            Log Service
                        </Link>
                    </div>
                </div>

                {logs.length === 0 ? (
                    <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100 text-center">
                        <Wrench className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                        <p className="text-gray-500">No service records yet.</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {logs.map((log) => (
                            <div key={log.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                                <div className="flex justify-between items-start mb-2">
                                    <div>
                                        <h3 className="font-bold text-gray-900">{log.title}</h3>
                                        <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
                                            <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {new Date(log.date).toLocaleDateString()}</span>
                                            <span className="flex items-center gap-1"><Car className="w-3 h-3" /> {log.mileage.toLocaleString()} mi</span>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <span className="block font-bold text-gray-900">${log.cost}</span>
                                        <span className="text-xs text-gray-500">{log.type}</span>
                                    </div>
                                </div>
                                {(log.shop || log.notes) && (
                                    <div className="mt-3 pt-3 border-t border-gray-50 text-sm">
                                        {log.shop && (
                                            <div className="flex items-center gap-2 text-gray-600 mb-1">
                                                <MapPin className="w-3 h-3" />
                                                <span>{log.shop}</span>
                                            </div>
                                        )}
                                        {log.notes && <p className="text-gray-500 italic">"{log.notes}"</p>}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
