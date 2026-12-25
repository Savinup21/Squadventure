import { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { ChipRow } from './Chip';
import GroupScreen from './GroupScreen';
import TasksScreen from './TasksScreen';
import ChatScreen from './ChatScreen';
import InfoScreen from './InfoScreen';
import WrapUpScreen from './WrapUpScreen';


const SECTIONS = {
    Group: GroupScreen,
    Tasks: TasksScreen,
    Chat: ChatScreen,
    Info: InfoScreen,
    'Wrap-up': WrapUpScreen,
};


export default function MoreScreen({reload}) {
    const [section, setSection] = useState('Group');


    return  (
        <View style={styles.screen}>
            <View style={styles.menu}>
                <ChipRow
                    options={Object.keys(SECTIONS)}
                    value={section}
                    onChange={setSection}
                />
            </View>

            {Object.entries(SECTIONS).map(([name, Screen]) => (
                <View key={name} style={name === section ? styles.show : styles.hide}>
                    <Screen reload={reload}/>
                </View>
            ))}
        </View>
    );
}

const styles =  StyleSheet.create({
    screen: {flex: 1, backgroundColor: '#fff'},
    menu: {paddingTop: 50, paddingHorizontal: 24},
    show: {flex:1},
    hide: {display: 'none'},
});
