import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Car } from 'lucide-react';
import { VehicleService } from '../lib/vehicleService';

export default function Dashboard() {
    const [vehicles, setVehicles] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadVehicles = async () => {
            try {
                const data = await VehicleService.getVehicles();
                setVehicles(data);
            } catch (error) {
                console.error('Failed to load vehicles', error);
            } finally {
                setLoading(false);
            }
        };
        loadVehicles();
    }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold text-gray-900">My Garage</h1>
                <Link
                    to="/add-vehicle"
                    className="hidden md:flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
                >
                    <Plus className="w-5 h-5" />
                    Add Vehicle
                </Link>
            </div>

            {vehicles.length === 0 ? (
                <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100 text-center py-12">
                    <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Car className="w-8 h-8 text-blue-500" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No vehicles yet</h3>
                    <p className="text-gray-500 mb-6">Add your first car to start tracking maintenance.</p>
                    <Link
                        to="/add-vehicle"
                        className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 transition-colors font-medium"
                    >
                        <Plus className="w-5 h-5" />
                        Add Your First Car
                    </Link>
                </div>
            ) : (
                <div className="grid gap-4">
                    {vehicles.map((vehicle) => (
                        <Link
                            key={vehicle.id}
                            to={`/vehicle/${vehicle.id}`}
                            className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 hover:shadow-md hover:border-blue-100 transition-all group"
                        >
                            <div className="flex items-start justify-between">
                                <div className="flex gap-4">
                                    <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center group-hover:bg-blue-50 transition-colors">
                                        <Car className="w-6 h-6 text-gray-500 group-hover:text-blue-600" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-lg text-gray-900 leading-tight">
                                            {vehicle.year} {vehicle.make} {vehicle.model}
                                        </h3>
                                        {vehicle.nickname && (
                                            <p className="text-sm text-blue-600 font-medium mt-0.5">"{vehicle.nickname}"</p>
                                        )}
                                        <div className="flex items-center gap-3 mt-2 text-sm text-gray-500">
                                            <span>{vehicle.trim}</span>
                                            {vehicle.licensePlate && (
                                                <>
                                                    <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                                                    <span className="uppercase bg-gray-100 px-1.5 py-0.5 rounded text-xs font-mono text-gray-600 border border-gray-200">
                                                        {vehicle.licensePlate}
                                                    </span>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="text-2xl font-bold text-gray-900">
                                        {vehicle.mileage.toLocaleString()}
                                        <span className="text-xs font-normal text-gray-500 ml-1">mi</span>
                                    </div>
                                    <p className="text-xs text-gray-400 mt-1">Current Mileage</p>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}
