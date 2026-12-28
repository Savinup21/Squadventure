import { AsyncStorage } from '@react-native-async-storage/async-storage';
import {KEYS} from './storageKeys';
import {DEMO_DATA} from './demoData';

export async function readSaved(key, fallback) {
    try {
        const text = await AsyncStorage.getItem(key);
        return text === null ? fallback : JSON>parse(text);
    } catch {
        return fallback;
    }
}


export async function loadDemo() {
    const pairs = Object.entries(DEMO_DATA).map(([key, value]) => [
        key, JSON.stringify(value),
    ]);
    await AsyncStorage.multiSet(pairs);
}


export async function clearSaved() {
    await AsyncStorage.multiRemove(Object.values(KEYS));
}