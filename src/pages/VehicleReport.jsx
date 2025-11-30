import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Printer, CheckCircle, Calendar, MapPin, Shield } from 'lucide-react';
import { VehicleService } from '../lib/vehicleService';

export default function VehicleReport() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [vehicle, setVehicle] = useState(null);
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);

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
                console.error('Failed to load report data', error);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, [id]);

    if (loading) return <div className="p-12 text-center">Generating Report...</div>;
    if (!vehicle) return <div className="p-12 text-center">Vehicle not found</div>;

    const totalCost = logs.reduce((sum, log) => {
        const cost = parseFloat(String(log.cost).replace(/[^0-9.]/g, '')) || 0;
        return sum + cost;
    }, 0);

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            {/* Print/Nav Header - Hidden when printing */}
            <div className="bg-white border-b border-gray-200 px-4 py-3 flex justify-between items-center print:hidden sticky top-0 z-10">
                <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-600 hover:text-gray-900">
                    <ArrowLeft className="w-5 h-5" />
                    Back
                </button>
                <button
                    onClick={() => window.print()}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 hover:bg-blue-700 transition-colors"
                >
                    <Printer className="w-4 h-4" />
                    Print Report
                </button>
            </div>

            {/* Report Content */}
            <div className="max-w-3xl mx-auto bg-white mt-8 p-8 shadow-lg print:shadow-none print:mt-0 print:p-0">
                {/* Report Header */}
                <div className="border-b-2 border-gray-900 pb-6 mb-8">
                    <div className="flex justify-between items-start">
                        <div>
                            <h1 className="text-4xl font-bold text-gray-900 mb-2">Vehicle History Report</h1>
                            <p className="text-gray-500 text-sm">Generated on {new Date().toLocaleDateString()}</p>
                        </div>
                        <div className="text-right">
                            <div className="flex items-center gap-2 text-green-600 font-bold mb-1 justify-end">
                                <Shield className="w-5 h-5" />
                                <span>VERIFIED OWNER</span>
                            </div>
                            <p className="text-sm text-gray-400">TrackMyRide Certified</p>
                        </div>
                    </div>
                </div>

                {/* Vehicle Specs */}
                <div className="grid grid-cols-2 gap-8 mb-8">
                    <div>
                        <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Vehicle</h2>
                        <p className="text-2xl font-bold text-gray-900">{vehicle.year} {vehicle.make} {vehicle.model}</p>
                        <p className="text-gray-600">{vehicle.trim}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">VIN</h2>
                            <p className="font-mono text-gray-900">{vehicle.vin || 'N/A'}</p>
                        </div>
                        <div>
                            <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Current Mileage</h2>
                            <p className="font-bold text-gray-900">{(vehicle.mileage || 0).toLocaleString()} mi</p>
                        </div>
                    </div>
                </div>

                {/* Summary Stats */}
                <div className="bg-gray-50 rounded-xl p-6 mb-8 flex justify-between items-center print:bg-gray-100">
                    <div>
                        <p className="text-sm text-gray-500 mb-1">Total Service Records</p>
                        <p className="text-3xl font-bold text-gray-900">{logs.length}</p>
                    </div>
                    <div className="text-right">
                        <p className="text-sm text-gray-500 mb-1">Total Invested</p>
                        <p className="text-3xl font-bold text-green-600">${totalCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                    </div>
                </div>

                {/* Service Timeline */}
                <div>
                    <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                        <CheckCircle className="w-5 h-5 text-blue-600" />
                        Maintenance History
                    </h3>

                    <div className="space-y-0">
                        {logs.map((log, index) => (
                            <div key={log.id} className="relative pl-8 pb-8 border-l-2 border-gray-200 last:border-0 last:pb-0">
                                {/* Timeline Dot */}
                                <div className="absolute -left-[9px] top-0 w-4 h-4 bg-blue-600 rounded-full border-4 border-white shadow-sm"></div>

                                <div className="flex justify-between items-start">
                                    <div>
                                        <h4 className="font-bold text-gray-900 text-lg">{log.title}</h4>
                                        <div className="flex items-center gap-4 text-sm text-gray-500 mt-1">
                                            <span className="flex items-center gap-1">
                                                <Calendar className="w-4 h-4" />
                                                {new Date(log.date).toLocaleDateString()}
                                            </span>
                                            <span className="font-medium text-gray-700">
                                                {(log.mileage || 0).toLocaleString()} mi
                                            </span>
                                        </div>
                                        {log.shop && (
                                            <div className="flex items-center gap-1 text-sm text-gray-500 mt-1">
                                                <MapPin className="w-3 h-3" />
                                                {log.shop}
                                            </div>
                                        )}
                                        {log.notes && (
                                            <p className="text-gray-600 mt-2 text-sm bg-gray-50 p-2 rounded border border-gray-100 inline-block print:bg-transparent print:border-0 print:p-0 print:italic">
                                                "{log.notes}"
                                            </p>
                                        )}
                                    </div>
                                    <div className="text-right">
                                        <span className="font-bold text-gray-900">${log.cost}</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Footer */}
                <div className="mt-12 pt-6 border-t border-gray-200 text-center text-sm text-gray-400">
                    <p>Report generated by TrackMyRide</p>
                </div>
            </div>
        </div>
    );
}
