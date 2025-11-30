export const DEFAULT_MAINTENANCE_SCHEDULE = [
    {
        id: 'oil_change',
        name: 'Oil Change',
        intervalMiles: 5000,
        intervalMonths: 6,
        description: 'Regular oil and filter change.'
    },
    {
        id: 'tire_rotation',
        name: 'Tire Rotation',
        intervalMiles: 7500,
        intervalMonths: 6,
        description: 'Rotate tires to ensure even wear.'
    },
    {
        id: 'air_filter',
        name: 'Cabin Air Filter',
        intervalMiles: 15000,
        intervalMonths: 12,
        description: 'Replace cabin air filter.'
    },
    {
        id: 'brake_inspection',
        name: 'Brake Inspection',
        intervalMiles: 10000,
        intervalMonths: 12,
        description: 'Check brake pads and rotors.'
    }
];

export function getEffectiveSchedule(vehicle) {
    const prefs = vehicle.maintenancePreferences || {};

    return DEFAULT_MAINTENANCE_SCHEDULE.map(item => {
        const pref = prefs[item.id] || {};
        return {
            ...item,
            // Override if pref exists
            intervalMiles: pref.intervalMiles || item.intervalMiles,
            intervalMonths: pref.intervalMonths || item.intervalMonths,
            enabled: pref.enabled !== false // Default to true unless explicitly false
        };
    }).filter(item => item.enabled);
}

export function calculateNextService(vehicle, serviceLogs, scheduleItem) {
    // Find the last log for this specific service type
    // We match loosely on title string for now (e.g. "Oil Change")
    const lastLog = serviceLogs.find(log =>
        log.title.toLowerCase().includes(scheduleItem.name.toLowerCase())
    );

    if (!lastLog) {
        // Never done? It's due now (or based on vehicle mileage if we assume new car)
        // For simplicity, if never done, we say "Due Now" or "Unknown"
        return {
            status: 'due_soon', // Encourage them to log it
            dueDate: new Date().toISOString(),
            dueMileage: vehicle.mileage,
            lastDate: null,
            lastMileage: null
        };
    }

    const lastDate = new Date(lastLog.date);
    const lastMileage = lastLog.mileage || 0;

    // Calculate next due based on intervals
    const nextDate = new Date(lastDate);
    nextDate.setMonth(nextDate.getMonth() + scheduleItem.intervalMonths);

    const nextMileage = lastMileage + scheduleItem.intervalMiles;

    // Determine status
    const isOverdueByDate = new Date() > nextDate;
    const isOverdueByMiles = vehicle.mileage >= nextMileage;

    let status = 'ok';
    if (isOverdueByDate || isOverdueByMiles) {
        status = 'overdue';
    } else if (vehicle.mileage >= nextMileage - 500) {
        // Warn if within 500 miles
        status = 'due_soon';
    }

    return {
        status,
        dueDate: nextDate.toISOString(),
        dueMileage: nextMileage,
        lastDate: lastLog.date,
        lastMileage
    };
}
