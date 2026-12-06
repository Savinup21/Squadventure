import { useState } from "react";
import {ScrollView, View, Text, TextInput, Button, Pressable, Share, StyleSheet} from 'react-native';
import {useTrip} from "./TripContext";
import { usePersistentState } from "./usePersistentState";

const RATINGS = [1,2,3,4,5];

function makeID() {
    return Date.now().toString() + Math.random().toString(16).slice(2);
}

function tripDays(start, end) {
    const ms = new Date(end + 'T00:00:00Z') - new Date(start + 'T00:00:00Z');
    const days = Math.round(ms / 86400000) + 1;
    return Number.isNaN(days) ? 0 : days;
}

function averageRating(memories) {
    if (memories.length === 0) {
        return '0.0';
    }
    const total = memories.reduce((sum, m) => sum + m.rating, 0);
    return (total / memories.length).toFixed(1);
}


function bestMemory(memories) {
    if (memories.length === 0) {
        return null;
    }
    return [...memories].sort((a,b) => b.rating - a.rating)[0];
}


function buildRecap(trip, memories) {
    const place = trip.destination ? ` in ${trip.destination}` : '';
    const days = tripDays(trip.start, trip.end);
    const lines = [
        `${trip.name}${place}`,
        `${trip.start} to ${trip.end} (${days} days)`,
        `${trip.members.length} travelers, ${memories.length} memories`,
        `Average rating: ${averageRating(memories)} / 5`,
    ];
    const best = bestMemory(memories);
    if (best) {
        lines.push(`Best moment: "${best.text}" (${best.author})`);
    }
    return lines.join('\n');
}

function Chip({label, selected, onPress}) {
    return (
        <Pressable
        onPress={onPress}
        style={[styles.chip, selected && styles.chipOn]}
        accessibilityRole="button"
        accessibilityState={{selected}}
        >
        <Text style={selected && styles.chipTextOn}>{String(label)}</Text>
        </Pressable>
    );
}

function ChipRow({options, value, onChange}) {
    return (
        <View style={styles.row}>
        {options.map((option) => (
            <Chip
            key={option}
            label={option}
            selected={value === option}
            onPress={() => onChange(option)}
            />
        ))} 
     </View>
    );
}

export default function WrapUpScreen() {
    const {trip} = useTrip();
    const [memories, setMemories] = usePersistentState('memories-v1', []);
    const [person, setPerson] = useState(trip.members[0]);
    const [rating, setRating] = useState(0);
    const [text, setText] = useState('');
    const [error, setError] = useState('');
    
    const best = bestMemory(memories);


    function addMemory() {
        const clean = text.trim();
        if (clean.length < 3) {
            return setError('Write at least 3 characters');
        }
        if (clean.length > 200) {

            return setError('Keep it under 200 characters');
        }
        if (rating === 0) {
            return setError('Pick a rating from 1 to 5');
        } 

        const memory = {id: makeID(),  author: person, text: clean, rating };
        setMemories([memory, ...memories]);
        setText('');
        setRating(0);
        setError('');
    }

    
    function removeMemory(id) {
        setMemories(memories.filter((m) => m.id !== id));
    }


    async function shareRecap() {
        try {
            await Share.share({message: buildRecap(trip, memories) });
        } catch {
            setError('Could not open sharing');
        }
    }


    return (
        <ScrollView
            contentContainerStyle={styles.screen}
            keyboardShouldPersistTaps="handled"
            >
        <View style={styles.stats}>
            <Text style={styles.title}>Trip Wrap-Up</Text>
            <Text>{trip.name}{trip.destination ? ` in ${trip.destination}` : ''}</Text>
            <Text>{trip.start} to {trip.end}</Text>
        </View>

        {best && (
            <View style={styles.best}>
            <Text style={styles.bold}>Best moment</Text>
            <Text>{best.text}</Text>
            <Text style={styles.hint}>{best.author}, {best.rating} / 5</Text>   
            </View>
        )}

        <Text style={styles.heading}>Add a memory</Text>
        <Text>Who are you?</Text>
        <ChipRow options={trip.members} value={person} onChange={setPerson} />

        <Text>Rating</Text>
        <ChipRow options={RATINGS} value={rating} onChange={setRating} />

        <TextInput
            style={styles.input}
            value={text}
            onChangeText={setText}
            placeholder="What was the best part?"
            accessibilityLabel="Memory"
            multiline
            />
            <Text style={styles.hint}>{text.length}/200</Text>

            {error ? <Text style={styles.error}>{error}</Text> : null}
            <Button title="Save memory" onPress={addMemory} />

            <Text style={styles.heading}>All memories</Text>
            {memories.length === 0 && <Text>No memories yet</Text>}
            {memories.map((m) => (
                <View key={m.id} style={styles.card}>
                <Text style={styles.bold}>{m.author}: {m.rating} / 5 </Text>
                <Text>{m.text}</Text>
                <Button title="Delete" onPress={() => removeMemory(m.id)} />
                </View>
            ))}


            <Text style={styles.heading}>Share the recap</Text>
            <Text style={styles.recap}>{buildRecap(trip, memories)}</Text>
            <Button title="Share recap" onPress={shareRecap}/>            

        </ScrollView>
    );
}

const styles = StyleSheet.create({
   screen: {padding: 24, paddingTop: 60, paddingBottom: 60},
   title: {fontSize: 28, fontWeight: 'bold'},
   heading: {fontSize: 20, fontWeight: 'bold', marginTop: 24, marginBottom: 8},

   bold: {fontWeight: 'bold'},
   hint: {color: '#555', fontSize: 12},
   big: {fontSize: 28, fontWeight: 'bold'},
   stats: {marginTop: 16},
   best: {borderWidth: 2, borderColor: '#15803d', borderRadius: 10, padding: 12, marginTop: 16},
   input: {borderWidth: 1, borderColor: '#888', borderRadius: 8, padding: 10, marginVertical: 8},
   row: {flexDirection: 'row', flexWrap: 'wrap', marginVertical: 8},
   chip: {borderWidth: 1, borderColor: '#555', borderRadius: 16, padding: 8, marginRight: 8, marginBottom: 8},
   chipOn: {backgroundColor: '#1d4ed8', borderColor: "#1d4ed8"},
   chipTextOn: {color: "#fff"},
   card: {borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12, marginTop: 8},
   recap: {backgroundColor: "#f3f4f6", padding: 12, borderRadius: 8, marginBottom: 8},
   error: {color: "#b00020", marginVertical: 4}
});