import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, Car, Info } from 'lucide-react';
import { VehicleService } from '../lib/vehicleService';
import { POPULAR_VEHICLES } from '../lib/vehicleData';

export default function AddVehicle() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        year: new Date().getFullYear(),
        make: '',
        model: '',
        trim: '',
        vin: '',
        licensePlate: '',
        nickname: '',
        mileage: '',
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await VehicleService.addVehicle({
                ...formData,
                year: parseInt(formData.year),
                mileage: parseInt(formData.mileage) || 0,
            });
            navigate('/');
        } catch (error) {
            console.error('Failed to add vehicle', error);
            // Show the specific error from Firebase (e.g., "Missing or insufficient permissions")
            alert(`Failed to save: ${error.message}`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6 pb-20">
            {/* Header */}
            <div className="flex items-center gap-4">
                <button
                    onClick={() => navigate(-1)}
                    className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                    <ArrowLeft className="w-6 h-6 text-gray-600" />
                </button>
                <h1 className="text-2xl font-bold text-gray-900">Add New Vehicle</h1>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">
                {/* Basic Info Section */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 space-y-6">
                    <div className="flex items-center gap-2 border-b border-gray-100 pb-4">
                        <Car className="w-5 h-5 text-blue-600" />
                        <h2 className="font-semibold text-lg text-gray-800">Vehicle Details</h2>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="col-span-1">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Year</label>
                            <input
                                type="number"
                                name="year"
                                required
                                min="1900"
                                max={new Date().getFullYear() + 1}
                                value={formData.year}
                                onChange={handleChange}
                                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                            />
                        </div>

                        <div className="col-span-1">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Make</label>
                            <input
                                type="text"
                                name="make"
                                required
                                list="makes"
                                placeholder="e.g. Toyota"
                                value={formData.make}
                                onChange={handleChange}
                                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                            />
                            <datalist id="makes">
                                {Object.keys(POPULAR_VEHICLES).map(make => (
                                    <option key={make} value={make} />
                                ))}
                            </datalist>
                        </div>

                        <div className="col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Model</label>
                            <input
                                type="text"
                                name="model"
                                required
                                list="models"
                                placeholder="e.g. Camry"
                                value={formData.model}
                                onChange={handleChange}
                                disabled={!formData.make}
                                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all disabled:bg-gray-100 disabled:text-gray-400"
                            />
                            <datalist id="models">
                                {formData.make && POPULAR_VEHICLES[formData.make]?.map(model => (
                                    <option key={model} value={model} />
                                ))}
                            </datalist>
                        </div>

                        <div className="col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Trim (Optional)</label>
                            <input
                                type="text"
                                name="trim"
                                placeholder="e.g. SE, XLE, Limited"
                                value={formData.trim}
                                onChange={handleChange}
                                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                            />
                        </div>
                    </div>
                </div>

                {/* Identification Section */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 space-y-6">
                    <div className="flex items-center gap-2 border-b border-gray-100 pb-4">
                        <Info className="w-5 h-5 text-blue-600" />
                        <h2 className="font-semibold text-lg text-gray-800">Identification & Tracking</h2>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                VIN <span className="text-gray-400 font-normal">(Recommended)</span>
                            </label>
                            <input
                                type="text"
                                name="vin"
                                placeholder="17-character Vehicle Identification Number"
                                value={formData.vin}
                                onChange={handleChange}
                                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all uppercase"
                                maxLength={17}
                            />
                            <p className="text-xs text-gray-500 mt-1">Helps with accurate maintenance schedules and resale value.</p>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">License Plate</label>
                                <input
                                    type="text"
                                    name="licensePlate"
                                    placeholder="ABC-123"
                                    value={formData.licensePlate}
                                    onChange={handleChange}
                                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all uppercase"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Current Mileage</label>
                                <input
                                    type="number"
                                    name="mileage"
                                    required
                                    placeholder="0"
                                    value={formData.mileage}
                                    onChange={handleChange}
                                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Nickname (Optional)</label>
                            <input
                                type="text"
                                name="nickname"
                                placeholder="e.g. 'The Daily Driver' or 'Blue Truck'"
                                value={formData.nickname}
                                onChange={handleChange}
                                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                            />
                            <p className="text-xs text-gray-500 mt-1">Useful if you have multiple similar vehicles.</p>
                        </div>
                    </div>
                </div>

                {/* Submit Button */}
                <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-blue-600 text-white py-3.5 rounded-xl font-semibold text-lg shadow-lg shadow-blue-200 hover:bg-blue-700 hover:shadow-xl active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                >
                    {loading ? (
                        <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                        <>
                            <Save className="w-5 h-5" />
                            Save Vehicle
                        </>
                    )}
                </button>
            </form>
        </div>
    );
}
