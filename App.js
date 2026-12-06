import {useState} from 'react';
import {View, Text, Pressable, StyleSheet} from 'react-native';
import {TripProvider} from './TripContext';
import TripScreen from './TripScreen';
import IteneraryScreen from './ItineraryScreen';
import BudgetScreen from './BudgetScreen';
import DecisionScreen from './DecisionScreen';
import GroupScreen from './GroupScreen';
import WrapUpScreen from './WrapUpScreen';

const TABS = {
    Trip: TripScreen,
    Plan: IteneraryScreen,
    Budget: BudgetScreen,
    Decide: DecisionScreen,
    Group: GroupScreen,
    Wrap: WrapUpScreen,
};

export default function App() {
    const [tab, setTab] = useState('Trip');


    return (
        <TripProvider>
        <View style={styles.app}>
        {Object.entries(TABS).map(([name, Screen]) => (
            <View key={name} style={[styles.app, tab !== name && styles.hidden]}> 
                <Screen />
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


const styles = StyleSheet.create ({
    app: {flex: 1, backgroundColor: '#fff'},
    tab: {flex: 1, alignItems: 'center', padding: 14},
    active: {color: '#1d4ed8', fontWeight: 'bold' },
    bar: {flexDirection: 'row', borderTopWidth: 1, borderColor: '#ccc', paddingBottom: 24},
    hidden: {display: 'none'},
});