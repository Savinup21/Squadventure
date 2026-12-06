import { createContext, useContext, useState} from 'react';

const TripContext = createContext(null);

export function TripProvider({ children}) {
    const [trip, setTrip] = useState({
        name: "My Trip",
        destination: '',
        start: '2027-04-08',
        end: '2027-04-10',
        budgetCents: 150000,
        members: ['Ana', 'Ben', 'Chris'],
    });

    function updateTrip(changes) {
        setTrip((current) => ({ ...current, ...changes}));
    }

    return (
        <TripContext.Provider value={{ trip, updateTrip}}>
        {children}
        </TripContext.Provider>
    );
}

export function useTrip() {
    return useContext(TripContext);
}