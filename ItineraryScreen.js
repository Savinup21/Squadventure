import { useState } from 'react';
import { usePersistentState } from './usePersistentState';
import { ScrollView, View, Text, TextInput, Button, StyleSheet } from 'react-native';
import { parseDate } from './validation';
import {useTrip} from './TripContext';



// "09:30" becomes 570 minutes after midnight
function toMinutes(text) {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(text)) return null;
  const [hours, minutes] = text.split(':').map(Number);
  return hours * 60 + minutes;
}

function overlaps(a, b) {
  return a.date === b.date && a.start < b.end && b.start < a.end;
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

export default function ItineraryScreen() {
  const {trip} = useTrip();
  const TRIP_START = trip.start;
  const TRIP_END = trip.end;
  const [activities, setActivities] = usePersistentState('activities-v1', []);
  const [name, setName] = useState('');
  const [date, setDate] = useState(TRIP_START);
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [error, setError] = useState('');

  function addActivity() {
    const from = toMinutes(start);
    const to = toMinutes(end);

    if (!name.trim()) return setError('Enter an activity name');
    if (!parseDate(date)) return setError('Use a real date: YYYY-MM-DD');
    if (date < TRIP_START || date > TRIP_END) {
      return setError('That date is outside the trip');
    }
    if (from === null || to === null) {
      return setError('Use 24-hour times like 09:30');
    }
    if (to <= from) return setError('End time must be after start time');

    const activity = {
      id: Date.now().toString(),
      name: name.trim(),
      date,
      start: from,
      end: to,
      startText: start,
      endText: end,
    };
    setActivities([...activities, activity]);
    setName('');
    setStart('');
    setEnd('');
    setError('');
  }

  function removeActivity(id) {
    setActivities(activities.filter((a) => a.id !== id));
  }

  const sorted = [...activities].sort(
    (a, b) => a.date.localeCompare(b.date) || a.start - b.start
  );
  const days = [...new Set(sorted.map((a) => a.date))];

  return (
    <ScrollView
      contentContainerStyle={styles.screen}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.title}>Itinerary</Text>
      <Text>{TRIP_START} to {TRIP_END}</Text>

      <Input value={name} onChangeText={setName} placeholder="Activity" />
      <Input value={date} onChangeText={setDate} placeholder="Date (YYYY-MM-DD)" />
      <Input value={start} onChangeText={setStart} placeholder="Start (HH:MM)" />
      <Input value={end} onChangeText={setEnd} placeholder="End (HH:MM)" />

      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Button title="Add activity" onPress={addActivity} />

      {days.length === 0 && <Text>Nothing planned yet</Text>}

      {days.map((day) => (
        <View key={day}>
          <Text style={styles.heading}>{day}</Text>
          {sorted.filter((a) => a.date === day).map((a) => {
            const clashes = sorted.filter(
              (other) => other.id !== a.id && overlaps(a, other)
            );
            return (
              <View key={a.id} style={styles.card}>
                <Text>{a.startText} - {a.endText}  {a.name}</Text>
                {clashes.length > 0 && (
                  <Text style={styles.error}>
                    Clashes with {clashes.map((c) => c.name).join(', ')}
                  </Text>
                )}
                <Button title="Delete" onPress={() => removeActivity(a.id)} />
              </View>
            );
          })}
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { padding: 24, paddingTop: 60, paddingBottom: 60 },
  title: { fontSize: 28, fontWeight: 'bold' },
  heading: { fontSize: 20, fontWeight: 'bold', marginTop: 20, marginBottom: 8 },
  input: { borderWidth: 1, borderColor: '#888', borderRadius: 8, padding: 10, marginTop: 8 },
  card: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12, marginBottom: 8 },
  error: { color: '#b00020', marginVertical: 4 },
});