import {View, Text, Pressable, StyleSheet} from 'react-native';


export function Chip({label, selected, onPress}) {
    return (
        <Pressable
            onPress={onPress}
            style={selected  ? styles.chipOn: styles.chip}
            accessibilityRole="button"
            accessibilityState={{selected: selected}}
        >
            <Text style={selected ? styles.textOn : styles.text}>{String(label)}</Text>
        </Pressable>
    );
}

export function ChipRow({options, value, onChange}) {
    const chips = [];
    for (let option of options) {
        chips.push(
            <Chip
                key={option}
                label={option}
                selected={value===option}
                onPress={() => onChange(option)}
            />
        );
    }
    return <View style={styles.row}>{chips}</View>;
}

const styles = StyleSheet.create({
    row: {flexDirection: 'row', flexWrap: 'wrap', marginVertical: 8},
    chip: {borderWidth: 1, borderColor: "#555", borderRadius: 16, padding: 8, marginRight: 8, marginBottom: 8},
    chipOn: {borderWidth: 1, borderColor: '#1d4ed8', backgroundColor: "#1d4ed8", borderRadius: 16, padding: 8, marginRight: 8, marginBottom: 8},
    text: {color: '#000'},
    textOn: {color: '#fff'},
});