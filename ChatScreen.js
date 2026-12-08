import { useState } from 'react';
import {
  ScrollView, View, Text, TextInput, Button, Pressable, StyleSheet,
} from 'react-native';
import { usePersistentState } from './usePersistentState';
import { useTrip } from './TripContext';
import { ChipRow } from './Chip';


const MAX_LENGTH = 300;
const MAX_MESSAGES = 200;
const QUICK_REPLIES = [
  'On my way',
  'Running late',
  'Need a break',
  'Where are we meeting?',
  'Sounds good',
];

function makeId() {
    return Date.now().toString() + Math.random().toString(16).slice(2);
}

function timeText() {
    return new Date().toLocaleTimeString([], {hour : '2-digit', minute: '2-digit'});
}

export default function ChatScreen() {
    const {trip} = useTrip();
    const [messages, setMessages] = usePersistentState('chat-v1', [])
    const [person, setPerson] = useState(trip.members[0]);
    const [draft, setDraft] = useState('');
    const [error, setError] = useState('');

    function sendText(text) {
        const clean = text.trim();
        if (!clean) {
            return setError('Write a message first');
        }
        if (clean.length > MAX_LENGTH) {
            return setError(`Keep it under ${MAX_LENGTH} characters`)
        }
        const message = {id: makeId(), author: person, text: clean, time: timeText()};


        setMessages([message, ...messages].slice(0, MAX_MESSAGES));
        setDraft('');
        setError('');
    }

    function clearChat() {
        setMessages([]);
    }

    return (
        <ScrollView
            contentContainerStyle={styles.screen}
            keyboardShouldPersistTaps="handled"
        >
            <Text style={styles.title}>Group Chat</Text>
            <Text style={styles.hint}>Messages are saved on this phone only</Text>

            <Text style={styles.label}>Sending as</Text>
            <ChipRow options={trip.members} value={person} onChange={setPerson} />

            <TextInput
                style={styles.input}
                value={draft}
                onChangeText={setDraft}
                placeholder="Type a message"
                accessibilityLabel="Message"
                multiline
            />
            <Text style={styles.hint}>{draft.length}/{MAX_LENGTH}</Text>
            {error ? <Text style={styles.error}>{error}</Text> : null}
            <Button title="Send" onPress={() => sendText(draft)} />

                <Text style={styles.label}>Quick replies</Text>
                <View style={styles.row}>
                    {QUICK_REPLIES.map((reply) => (
                        <Pressable
                            key={reply}
                            style={styles.quick}
                            onPress={() => sendText(reply)}
                            accessibilityRole="button"
                        >
                            <Text>{reply}</Text>
                        </Pressable>
                    ))}
                </View>


                <Text style={styles.heading}>Messages</Text>
                {messages.length === 0 && <Text>No messages yet</Text>}
                {messages.map((m) => (
                    <View   key={m.id}
                    style={m.author === person ? styles.mine : styles.theirs}
                    >
                        <Text style={styles.bold}>{m.author}</Text>
                        <Text>{m.text}</Text>
                        <Text style={styles.hint}>{m.time}</Text>
                    </View>
                ))}

                {messages.length > 0 && <Button title="Clear chat" onPress={clearChat} />}
        </ScrollView>
    )
}

const styles = StyleSheet.create({
  screen: { padding: 24, paddingTop: 60, paddingBottom: 60 },
  title: { fontSize: 28, fontWeight: 'bold' },
  heading: { fontSize: 20, fontWeight: 'bold', marginTop: 24, marginBottom: 8 },
  label: { marginTop: 12 },
  bold: { fontWeight: 'bold' },
  hint: { color: '#555', fontSize: 12 },
  input: { borderWidth: 1, borderColor: '#888', borderRadius: 8, padding: 10, marginVertical: 8 },
  row: { flexDirection: 'row', flexWrap: 'wrap', marginVertical: 8 },
  quick: { borderWidth: 1, borderColor: '#555', borderRadius: 16, padding: 8, marginRight: 8, marginBottom: 8 },
  mine: { backgroundColor: '#dbeafe', borderRadius: 8, padding: 10, marginTop: 8 },
  theirs: { backgroundColor: '#f3f4f6', borderRadius: 8, padding: 10, marginTop: 8 },
  error: { color: '#b00020', marginVertical: 4 },
});
