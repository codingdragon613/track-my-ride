import {
    collection,
    addDoc,
    getDocs,
    doc,
    getDoc,
    query,
    where,
    orderBy,
    updateDoc
} from 'firebase/firestore';
import { db, auth } from './firebase';

// Collection References
const VEHICLES_COLLECTION = 'vehicles';
const LOGS_COLLECTION = 'service_logs';

export const VehicleService = {
    // Get all vehicles for the current user
    getVehicles: async () => {
        if (!auth.currentUser) return [];

        const q = query(
            collection(db, VEHICLES_COLLECTION),
            where('userId', '==', auth.currentUser.uid),
            orderBy('createdAt', 'desc')
        );

        const snapshot = await getDocs(q);
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    },

    // Add a new vehicle
    addVehicle: async (vehicleData) => {
        console.log("Attempting to add vehicle...", vehicleData);

        if (!auth.currentUser) {
            console.error("User is not authenticated in VehicleService!");
            throw new Error('User not authenticated');
        }

        console.log("User ID:", auth.currentUser.uid);

        const newVehicle = {
            ...vehicleData,
            userId: auth.currentUser.uid,
            createdAt: new Date().toISOString(),
        };

        // Ensure no undefined values
        Object.keys(newVehicle).forEach(key => {
            if (newVehicle[key] === undefined) {
                console.warn(`Field ${key} is undefined, setting to null`);
                newVehicle[key] = null;
            }
        });

        try {
            const docRef = await addDoc(collection(db, VEHICLES_COLLECTION), newVehicle);
            console.log("Vehicle added with ID:", docRef.id);
            return { id: docRef.id, ...newVehicle };
        } catch (e) {
            console.error("Firestore Add Error:", e);
            throw e;
        }
    },

    // Get single vehicle
    getVehicleById: async (id) => {
        if (!auth.currentUser) return null;

        const docRef = doc(db, VEHICLES_COLLECTION, id);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists() && docSnap.data().userId === auth.currentUser.uid) {
            return { id: docSnap.id, ...docSnap.data() };
        }
        return null;
    },

    // Update vehicle
    updateVehicle: async (id, updates) => {
        if (!auth.currentUser) throw new Error('User not authenticated');

        const docRef = doc(db, VEHICLES_COLLECTION, id);
        await updateDoc(docRef, updates);
        return { id, ...updates };
    },

    // --- Service Logs ---

    getServiceLogs: async (vehicleId) => {
        if (!auth.currentUser) return [];

        const q = query(
            collection(db, LOGS_COLLECTION),
            where('vehicleId', '==', vehicleId),
            orderBy('date', 'desc')
        );

        const snapshot = await getDocs(q);
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    },

    addServiceLog: async (logData) => {
        if (!auth.currentUser) throw new Error('User not authenticated');

        const newLog = {
            ...logData,
            userId: auth.currentUser.uid,
            createdAt: new Date().toISOString(),
        };

        const docRef = await addDoc(collection(db, LOGS_COLLECTION), newLog);

        // Update vehicle mileage if new log has higher mileage
        if (logData.mileage) {
            const vehicleRef = doc(db, VEHICLES_COLLECTION, logData.vehicleId);
            const vehicleSnap = await getDoc(vehicleRef);

            if (vehicleSnap.exists() && vehicleSnap.data().mileage < logData.mileage) {
                await updateDoc(vehicleRef, { mileage: logData.mileage });
            }
        }

        return { id: docRef.id, ...newLog };
    }
};
