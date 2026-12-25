import {useState} from 'react';
import {
    ScrollView, View, Text, TextInput, Button, StyleSheet, 
} from 'react-native';
import { usePersistentState } from './usePersistentState';
import {useTrip} from './TripContext';
import {EMPTY_INFO, validateInfo, formatPhone } from './infoLogic';


const FIELDS = [
    ['meetingPlace', 'Meeting Place'],
    ['meetingTime', 'Meeting Time (HH:MM)'],
    ['hotelName', 'Hotel name'],
    ['hotelAddress', 'Hotel Address'],
    ['hotelPhone', 'Hotel Phone'],
];

function Row({label, value}) {
    return (
        <View style={styles.row}>
            <Text style={styles.label}>{label}</Text>
            <Text selectable>{value || 'Not set'}</Text>
        </View>
    );
}

export default function InfoScreen() {
    const {trip} = useTrip();
    const [info, setInfo] = usePersistentState('info-v1', EMPTY_INFO);
    const [draft, setDraft] = useState(null);
    const [errors, setErrors] = useState({});

    const editing = draft !== null;

    function startEditing() {
        setDraft({...info, phones: {...info.phones}});
        setErrors({});
    }

    function cancelEditing() {
        setDraft(null);
        setErrors({});
    }

    function changeField(key, value) {
        setDraft({...draft, [key]: value});
    }

    function changePhone(member, value) {
        setDraft({...draft, phones: {...draft.phones, [member] : value}});
    }

    function save() {
        const found = validateInfo(draft, trip.members);
        setErrors(found);
        if (Object.keys(found).length > 0) return;

        const phones = {};
        trip.members.forEach((member) => {
            phones[member] = formatPhone((draft.phones[member] || '').trim());
        });

        const cleaned = {phones};

        FIELDS.forEach(([key]) => {
            cleaned[key] = draft[key].trim();
        });
        cleaned.hotelPhone = formatPhone(cleaned.hotelPhone);

        setInfo(cleaned);
        setDraft(null);
    }


    return (
        <ScrollView
            contentContainerStyle={styles.screen}
            keyboardShouldPersistTaps="handled"
        >
            <Text style={styles.title}>Trip Info</Text>
            <Text style={styles.hint}>Everything the group needs in one place</Text>

            {editing ? (
                <View>
                    {FIELDS.map(([key, label]) => (
                        <View key={key}>
                            <TextInput
                                style={styles.input}
                                value={draft[key]}
                                onChangeText={(value) => changeField(key, value)}
                                placeholder={label}
                                accessibilityLabel={label}
                            />
                            {errors[key] ? <Text style={styles.error}>{errors[key]}</Text> : null}
                </View>
                ))}
                

                <Text style={styles.heading}>Phone Numbers</Text>
                {trip.members.map((member) => (
                    <View key={member}>
                        <TextInput
                            style={styles.input}
                            value={draft.phones[member] || ''}
                            onChangeText={(value) => changePhone(member, value)}
                            placeholder={`${member}'s phone`}
                            accessibilityLabel={`${member}'s phone`}
                            keyboardType="phone-pad"
                        />
                        {errors[`phone-${member}`] ? (
                            <Text style={styles.error}>{errors[`phone-${member}`]}</Text>
                        ) : null}
                    </View>
                ))}


                <Button title="Save" onPress={save}/>
                <Button title="Cancel" onPress={cancelEditing} />
            </View>
            ) : (
                <View>
                    <Row label="Meeting Place" value={info.meetingPlace} />
                    <Row label="Meeting Time" value={info.meetingTime} />
                    <Row label="Hotel" value={info.hotelName} />
                    <Row label="Address" value={info.hotelAddress} />
                    <Row label="Hotel Phone" value={info.hotelPhone}/>
                    

                    <Text style={styles.heading}>Phone Numbers</Text>
                    {trip.members.map((member) => (
                        <Row key={member} label={member} value={info.phones[member]} />
                    ))}


                    <Button title="Edit" onPress={startEditing} />
                </View>
            )}
        </ScrollView>
    );

}

const styles = StyleSheet.create({
    screen: {padding: 24, paddingTop: 16, paddingBottom: 60},
    title: { fontSize: 28, fontWeight: 'bold' },
    heading: { fontSize: 20, fontWeight: 'bold', marginTop: 24, marginBottom: 8 },
    hint: { color: '#555', marginBottom: 8 },
    label: { fontWeight: 'bold' },
    row: { marginTop: 10 },
    input: { borderWidth: 1, borderColor: '#888', borderRadius: 8, padding: 10, marginTop: 8 },
    error: { color: '#b00020', marginVertical: 4 },
});