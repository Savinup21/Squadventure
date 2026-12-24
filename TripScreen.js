import { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet } from 'react-native';
import { validateTrip } from './validation';
import { useTrip } from './TripContext';
import TripHeader from './TripHeader';


function Field({ label, value, onChange, error }) {
  return (
    <View style={styles.field}>
      <Text>{label}</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChange}
        accessibilityLabel={label}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

export default function TripScreen() {
  const [destination, setDestination] = useState('');
  const {updateTrip} = useTrip();
  const [name, setName] = useState('');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');

  function handleCreate() {
    const found = validateTrip(name, start, end);
    if (!destination.trim()) {{
      found.destination = "Enter a destination";
    }}
    setErrors(found);
    const ok = Object.keys(found).length === 0;
    setMessage(ok ? `${name.trim()} is ready!` : '');
    if (ok) {
      updateTrip({name: name.trim(), destination: destinstion.trim(), start, end});
    }
  }

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>New Trip</Text>
      <Field label="Trip name" value={name} onChange={setName} error={errors.name} />
      <Field label="Destination" value={destination} onChange={setDestination} error={errors.destination} />
      <Field label="Start date (YYYY-MM-DD)" value={start} onChange={setStart} error={errors.start} />
      <Field label="End date (YYYY-MM-DD)" value={end} onChange={setEnd} error={errors.end} />
      <Button title="Create trip" onPress={handleCreate} />
      <Text>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 24, paddingTop: 80 },
  title: { fontSize: 28, fontWeight: 'bold', marginBottom: 16 },
  field: { marginBottom: 12 },
  input: { borderWidth: 1, borderColor: '#888', borderRadius: 8, padding: 10 },
  error: { color: '#b00020' },
});