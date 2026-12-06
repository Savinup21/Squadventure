import { useState } from 'react';
import { usePersistentState } from './usePersistentState';
import {
  ScrollView, View, Text, TextInput, Button,
  Pressable, Share, StyleSheet,
} from 'react-native';

import {useTrip} from './TripContext';


// Money is stored in whole cents to avoid rounding errors
function formatMoney(cents) {
  const sign = cents < 0 ? '-' : '';
  return sign + '$' + (Math.abs(cents) / 100).toFixed(2);
}

function parseAmount(text) {
  const clean = text.trim();
  if (!/^\d+(\.\d{1,2})?$/.test(clean)) return null;
  const cents = Math.round(Number(clean) * 100);
  return cents > 0 && cents <= 10000000 ? cents : null;
}

function getBalances(members, expenses) {
  const balances = {};
  members.forEach((m) => { balances[m] = 0; });

  expenses.forEach((e) => {
    balances[e.payer] += e.cents;
    const share = Math.floor(e.cents / e.sharedBy.length);
    const extra = e.cents % e.sharedBy.length;
    e.sharedBy.forEach((m, i) => {
      balances[m] -= share + (i < extra ? 1 : 0);
    });
  });
  return balances;
}

function getPayments(balances) {
  const owes = [];
  const owed = [];
  Object.entries(balances).forEach(([name, cents]) => {
    if (cents < 0) owes.push({ name, cents: -cents });
    if (cents > 0) owed.push({ name, cents });
  });

  const payments = [];
  let i = 0;
  let j = 0;
  while (i < owes.length && j < owed.length) {
    const amount = Math.min(owes[i].cents, owed[j].cents);
    payments.push({ from: owes[i].name, to: owed[j].name, cents: amount });
    owes[i].cents -= amount;
    owed[j].cents -= amount;
    if (owes[i].cents === 0) i++;
    if (owed[j].cents === 0) j++;
  }
  return payments;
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

export default function BudgetScreen() {
  const {trip, updateTrip} = useTrip();
  const {members, budgetCents} = trip;
  const [newMember, setNewMember] = useState('');
  const [expenses, setExpenses] = usePersistentState('expenses-v1', []);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [payer, setPayer] = useState('Ana');
  const [sharedBy, setSharedBy] = useState(['Ana', 'Ben', 'Chris']);
  const [error, setError] = useState('');

  const spent = expenses.reduce((sum, e) => sum + e.cents, 0);
  const left = budgetCents - spent;
  const balances = getBalances(members, expenses);
  const payments = getPayments(balances);

  function addMember() {
    const name = newMember.trim();
    if (!name) return setError('Enter a name');
    const taken = members.some((m) => m.toLowerCase() === name.toLowerCase());
    if (taken) return setError('That name is already on the trip');
    updateTrip({members: [...members, name]});
    setSharedBy([...sharedBy, name]);
    setNewMember('');
    setError('');
  }

  function toggleShare(name) {
    if (sharedBy.includes(name)) {
      setSharedBy(sharedBy.filter((m) => m !== name));
    } else {
      setSharedBy([...sharedBy, name]);
    }
  }

  function addExpense() {
    const cents = parseAmount(amount);
    if (!title.trim()) return setError('Enter what the expense was');
    if (cents === null) return setError('Enter an amount like 24.50');
    if (sharedBy.length === 0) return setError('Pick who shares this cost');

    const expense = {
      id: Date.now().toString(),
      title: title.trim(),
      cents,
      payer,
      sharedBy,
    };
    setExpenses([expense, ...expenses]);
    setTitle('');
    setAmount('');
    setError('');
  }

  function removeExpense(id) {
    setExpenses(expenses.filter((e) => e.id !== id));
  }

  async function shareSummary() {
    const lines = payments.map(
      (p) => `${p.from} pays ${p.to} ${formatMoney(p.cents)}`
    );
    const message = [`Trip spending: ${formatMoney(spent)}`, ...lines].join('\n');
    try {
      await Share.share({ message });
    } catch {
      setError('Could not open sharing');
    }
  }

  return (
    <ScrollView
      contentContainerStyle={styles.screen}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.title}>Trip Budget</Text>
      <Text>Budget: {formatMoney(budgetCents)}</Text>
      <Text>Spent: {formatMoney(spent)}</Text>
      <Text style={left < 0 && styles.error}>
        {left < 0 ? 'Over budget by ' : 'Left: '}
        {formatMoney(Math.abs(left))}
      </Text>

      <Text style={styles.heading}>Add a traveler</Text>
      <TextInput
        style={styles.input}
        value={newMember}
        onChangeText={setNewMember}
        placeholder="Name"
      />
      <Button title="Add traveler" onPress={addMember} />

      <Text style={styles.heading}>Add an expense</Text>
      <TextInput
        style={styles.input}
        value={title}
        onChangeText={setTitle}
        placeholder="What was it?"
      />
      <TextInput
        style={styles.input}
        value={amount}
        onChangeText={setAmount}
        placeholder="Amount"
        keyboardType="decimal-pad"
      />

      <Text>Who paid?</Text>
      <View style={styles.row}>
        {members.map((m) => (
          <Chip key={m} label={m} selected={payer === m} onPress={() => setPayer(m)} />
        ))}
      </View>

      <Text>Who shares it?</Text>
      <View style={styles.row}>
        {members.map((m) => (
          <Chip
            key={m}
            label={m}
            selected={sharedBy.includes(m)}
            onPress={() => toggleShare(m)}
          />
        ))}
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Button title="Add expense" onPress={addExpense} />

      <Text style={styles.heading}>Expenses</Text>
      {expenses.length === 0 && <Text>No expenses yet</Text>}
      {expenses.map((e) => (
        <View key={e.id} style={styles.card}>
          <Text>{e.title}: {formatMoney(e.cents)}</Text>
          <Text>Paid by {e.payer}, shared by {e.sharedBy.join(', ')}</Text>
          <Button title="Delete" onPress={() => removeExpense(e.id)} />
        </View>
      ))}

      <Text style={styles.heading}>Balances</Text>
      {members.map((m) => (
        <Text key={m}>{m}: {formatMoney(balances[m])}</Text>
      ))}

      <Text style={styles.heading}>Settle up</Text>
      {payments.length === 0 && <Text>Everyone is even</Text>}
      {payments.map((p) => (
        <Text key={p.from + p.to}>
          {p.from} pays {p.to} {formatMoney(p.cents)}
        </Text>
      ))}
      <Button title="Share summary" onPress={shareSummary} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { padding: 24, paddingTop: 60, paddingBottom: 60 },
  title: { fontSize: 28, fontWeight: 'bold', marginBottom: 8 },
  heading: { fontSize: 20, fontWeight: 'bold', marginTop: 24, marginBottom: 8 },
  input: { borderWidth: 1, borderColor: '#888', borderRadius: 8, padding: 10, marginBottom: 8 },
  row: { flexDirection: 'row', flexWrap: 'wrap', marginVertical: 8 },
  chip: { borderWidth: 1, borderColor: '#555', borderRadius: 16, padding: 8, marginRight: 8, marginBottom: 8 },
  chipOn: { backgroundColor: '#1d4ed8', borderColor: '#1d4ed8' },
  chipTextOn: { color: '#fff' },
  card: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12, marginBottom: 8 },
  error: { color: '#b00020' },
});