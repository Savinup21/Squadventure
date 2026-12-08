import { createContext, useContext } from 'react';
import { usePersistentState } from './usePersistentState';

const TripContext = createContext(null);


const DEFAULT_TRIP = {
    name: 'My Trip',
    destination: '',
    start: '2027-04-08',
    end: '2027-04-10',
    budgetCents: 150000,
    members: ['Ana', 'Ben', 'Chris'],
}; 

export function TripProvider({children}) {
    const [trip, setTrip, loaded] = usePersistentState('trip-v1', DEFAULT_TRIP);

    function updateTrip(changes) {
        setTrip((current) => ({...current, ...changes}));
    }

    if (!loaded) {
        return null;
    }

    return (
        <TripContext.Provider value={{trip, updateTrip}}>
            {children}
        </TripContext.Provider>
    );
}

export function useTrip() {
    return useContext(TripContext);
}