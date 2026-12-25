import { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { TripProvider } from './TripContext';
import TripScreen from './TripScreen';
import ItineraryScreen from './ItineraryScreen';
import BudgetScreen from './BudgetScreen';
import DecisionScreen from './DecisionScreen';
import MoreScreen from './MoreScreen';

const TABS = {
  Trip: TripScreen,
  Plan: ItineraryScreen,
  Budget: BudgetScreen,
  Decide: DecisionScreen,
  More: MoreScreen,
};

export default function App() {
    const [tab, setTab] = useState('Trip');
    const [version, setVersion] = useState(0);

    function reload() {
        setVersion(version + 1);
    }


    return (
        <TripProvider key={version}>
            <View style={styles.app}>
        {Object.entries(TABS).map(([name, Screen]) => (
            <View key={name} style={[styles.app, tab !== name && styles.hidden]}> 
                <Screen reload={reload}/>
            </View>
        ))}
        <View style={styles.bar}>
        {Object.keys(TABS).map((name) => (
            <Pressable
            key={name}
            style={styles.tab}
            onPress={() => setTab(name)}
            accessibilityRole="tab"
            accessibilityState={{ selected: tab === name}}
            >
            <Text style={tab === name && styles.active}>{name}</Text>
            </Pressable>
        ))}
        </View>
    </View>
</TripProvider>
);
}


const styles = StyleSheet.create({
  app: { flex: 1, backgroundColor: '#fff' },
  hidden: { display: 'none' },
  bar: { flexDirection: 'row', borderTopWidth: 1, borderColor: '#ccc', paddingBottom: 24 },
  tab: { flex: 1, alignItems: 'center', padding: 14 },
  active: { color: '#1d4ed8', fontWeight: 'bold' },
});