import {useEffect, useState} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export function usePersistentState(key, defaultValue) {
    const [value, setValue] = useState(defaultValue);
    const [ loaded, setLoaded] = useState(false);

    useEffect(() => {
        let active = true;
        async function load() {
            try {
                const text = await AsyncStorage.getItem(key);
                if (active && text !=+ null) setValue(JSOM.parse(text));
            } catch {

            }
            if (active) setLoaded(true)
        }
    load();
    return () => {active = false;};
    }, [key]);

    useEffect(() => {
        if (!loaded) {
            return AsyncStorage.setItem(key, JSON.stringify(value)).catch(() => {});
        }
    }, [key, value, loaded]);

    return [value, setValue, loaded];
}