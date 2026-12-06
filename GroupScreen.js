import { useState } from 'react';
impor
import { usePersistentState } from './usePersistentState';
import {
  ScrollView, View, Text, TextInput, Button,
  Pressable, Share, StyleSheet,
} from 'react-native';
import { useTrip } from './TripContext';

const SECTIONS = ['News', 'Packing', 'Bookings'];

function makeId() {
  return Date.now().toString() + Math.random().toString(16).slice(2);
}

function Chip({ label, selected, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.chip, selected && styles.chipOn]}
      accessibilityRole="button"
      accessibilityState={{ selected }}
    >
      <Text style={selected && styles.chipTextOn}>{label}</Text>
    </Pressable>
  );
}

function ChipRow({ options, value, onChange }) {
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

function Input(props) {
  return (
    <TextInput
      style={styles.input}
      accessibilityLabel={props.placeholder}
      {...props}
    />
  );
}

export default function GroupScreen() {
  const { trip } = useTrip();
  const [section, setSection] = useState('News');
  const [person, setPerson] = useState(trip.members[0]);
  const [error, setError] = useState('');

  const [posts, setPosts] = usePersistentState('posts-v1', []);
  const [message, setMessage] = useState('');

  const [items, setItems] = usePersistentState('packing-v1', []);
  const [itemName, setItemName] = useState('');

  const [bookings, setBookings] = usePersistentState('bookings-v1', []);
  const [place, setPlace] = useState('');
  const [code, setCode] = useState('');

  const packed = items.filter((i) => i.done).length;
  const percent = items.length ? Math.round((packed / items.length) * 100) : 0;

  function changeSection(next) {
    setSection(next);
    setError('');
  }

  function addPost() {
    const text = message.trim();
    if (!text) return setError('Write a message first');
    if (text.length > 200) return setError('Keep it under 200 characters');
    const time = new Date().toLocaleString();
    setPosts([{ id: makeId(), author: person, text, time }, ...posts]);
    setMessage('');
    setError('');
  }

  function addItem() {
    const name = itemName.trim();
    if (!name) return setError('Enter an item');
    const repeat = items.some(
      (i) => i.owner === person && i.name.toLowerCase() === name.toLowerCase()
    );
    if (repeat) return setError(`${person} already has that item`);
    setItems([...items, { id: makeId(), name, owner: person, done: false }]);
    setItemName('');
    setError('');
  }

  function toggleItem(id) {
    setItems(items.map((i) => (i.id === id ? { ...i, done: !i.done } : i)));
  }

  function addBooking() {
    const name = place.trim();
    const number = code.trim().toUpperCase();
    if (!name) return setError('Enter the hotel, flight or place');
    if (!/^[A-Z0-9-]{4,20}$/.test(number)) {
      return setError('Code: 4 to 20 letters, numbers or dashes');
    }
    setBookings([...bookings, { id: makeId(), name, number, owner: person }]);
    setPlace('');
    setCode('');
    setError('');
  }

  async function sharePost(post) {
    try {
      await Share.share({ message: `${trip.name}: ${post.text} (${post.author})` });
    } catch {
      setError('Could not open sharing');
    }
  }

  return (
    <ScrollView
      contentContainerStyle={styles.screen}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.title}>{trip.name}</Text>
      {trip.destination ? <Text>{trip.destination}</Text> : null}
      <ChipRow options={SECTIONS} value={section} onChange={changeSection} />

      <Text>Who are you?</Text>
      <ChipRow options={trip.members} value={person} onChange={setPerson} />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {section === 'News' && (
        <View>
          <Input value={message} onChangeText={setMessage} placeholder="Message to the group" multiline />
          <Text>{message.length}/200</Text>
          <Button title="Post" onPress={addPost} />
          {posts.length === 0 && <Text>No announcements yet</Text>}
          {posts.map((p) => (
            <View key={p.id} style={styles.card}>
              <Text style={styles.bold}>{p.author}</Text>
              <Text>{p.text}</Text>
              <Text style={styles.hint}>{p.time}</Text>
              <Button title="Share" onPress={() => sharePost(p)} />
              <Button title="Delete" onPress={() => setPosts(posts.filter((x) => x.id !== p.id))} />
            </View>
          ))}
        </View>
      )}

      {section === 'Packing' && (
        <View>
          <Text style={styles.bold}>Packed {packed} of {items.length} ({percent}%)</Text>
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${percent}%` }]} />
          </View>
          <Input value={itemName} onChangeText={setItemName} placeholder="Item to pack" />
          <Button title={`Assign to ${person}`} onPress={addItem} />
          {items.length === 0 && <Text>Nothing on the list yet</Text>}
          {items.map((i) => (
            <View key={i.id} style={styles.card}>
              <Pressable
                onPress={() => toggleItem(i.id)}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: i.done }}
              >
                <Text style={i.done && styles.done}>
                  {i.done ? '☑' : '☐'} {i.name} ({i.owner})
                </Text>
              </Pressable>
              <Button title="Delete" onPress={() => setItems(items.filter((x) => x.id !== i.id))} />
            </View>
          ))}
        </View>
      )}

      {section === 'Bookings' && (
        <View>
          <Input value={place} onChangeText={setPlace} placeholder="Hotel, flight or place" />
          <Input value={code} onChangeText={setCode} placeholder="Confirmation code" autoCapitalize="characters" />
          <Button title="Save booking" onPress={addBooking} />
          {bookings.length === 0 && <Text>No bookings saved</Text>}
          {bookings.map((b) => (
            <View key={b.id} style={styles.card}>
              <Text style={styles.bold}>{b.name}</Text>
              <Text selectable>{b.number}</Text>
              <Text style={styles.hint}>Added by {b.owner}</Text>
              <Button title="Delete" onPress={() => setBookings(bookings.filter((x) => x.id !== b.id))} />
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { padding: 24, paddingTop: 60, paddingBottom: 60 },
  title: { fontSize: 28, fontWeight: 'bold' },
  bold: { fontWeight: 'bold' },
  hint: { color: '#555', fontSize: 12 },
  input: { borderWidth: 1, borderColor: '#888', borderRadius: 8, padding: 10, marginVertical: 8 },
  row: { flexDirection: 'row', flexWrap: 'wrap', marginVertical: 8 },
  chip: { borderWidth: 1, borderColor: '#555', borderRadius: 16, padding: 8, marginRight: 8, marginBottom: 8 },
  chipOn: { backgroundColor: '#1d4ed8', borderColor: '#1d4ed8' },
  chipTextOn: { color: '#fff' },
  card: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12, marginTop: 8 },
  track: { height: 10, backgroundColor: '#ddd', borderRadius: 5, marginTop: 6 },
  fill: { height: 10, backgroundColor: '#15803d', borderRadius: 5 },
  done: { textDecorationLine: 'line-through', color: '#555' },
  error: { color: '#b00020', marginVertical: 4 },
});