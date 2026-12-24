import {useState} from 'react';
import {Platform, Pressable, Text, View, Button, StyleSheet} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import {dateToText, timeToText, textToDate, textToTime} from './pickerFormat';

export default function PickerField({label, value, mode, onChange, minimumDate, maximumDate}) {
    const [open, setOpen] = useState(false);
    const isDate = mode === 'date';
    const current = isDate ? textToDate(value, minimumDate || new Date()) : textToTime(value);

    function handleChange(event, picked) {

        if (Platform.OS === 'android') {
            setOpen(false);
        }

        if (event.type === 'set' &&  picked) {
            onChange(isDate ? dateToText(picked) : timeToText(picked));
        }
    }

    return (
        <View>
            <Pressable
                style={styles.field}
                onPress={() => setOpen(true)}
                accessibilityRole="button"
                accessibilityLabel={label}
            >
                <Text style={value ? styles.value : styles.placeholder}>{value || label}</Text>
            </Pressable>

            {open && (
                <DateTimePicker
                    value={current}
                    mode={mode}
                    is24Hour
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    minimumDate={isDate?minimumDate : undefined}
                    maximumDate={isDate ? maximumDate: undefined}
                    onChange={handleChange}
                    />
            )}
            {open && Platform.OS === 'ios' && (
                <Button title="Done" onPress={() => setOpen(false)} />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    field: {borderWidth: 1, borderColor: '#888', borderRadius: 0, padding: 10, marginTop : 8},
    value: {color: '#000'},
    placeholder: {color: '#888'},

});