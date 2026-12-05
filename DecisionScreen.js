import { useState } from 'react';
import {
  ScrollView, View, Text, TextInput, Button,
  Pressable, Share, StyleSheet,
} from 'react-native';
import { parseDate } from './validation';

// ---------- Settings ----------
const MEMBERS = ['Ana', 'Ben', 'Chris'];
const BUDGET_PER_PERSON = 50000; // cents
const VOTES = ['yes', 'maybe', 'no'];
const EMPTY = { name: '', date: '', start: '', end: '', cost: '' };
const FIELDS = [
  ['name', 'Activity'],
  ['date', 'Date (YYYY-MM-DD)'],
  ['start', 'Start (HH:MM)'],
  ['end', 'End (HH:MM)'],
  ['cost', 'Cost per person'],
];

// ---------- Logic ----------
function toMinutes(text) {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(text)) return null;
  const [hours, minutes] = text.split(':').map(Number);
  return hours * 60 + minutes;
}

function parseCost(text) {
  const clean = text.trim();
  if (!/^\d+(\.\d{1,2})?$/.test(clean)) return null;
  const cents = Math.round(Number(clean) * 100);
  return cents <= 1000000 ? cents : null;
}

function money(cents) {
  return '$' + (cents / 100).toFixed(2);
}

function findClashes(proposal, accepted) {
  return accepted.filter(
    (other) =>
      other.id !== proposal.id &&
      other.date === proposal.date &&
      toMinutes(proposal.start) < toMinutes(other.end) &&
      toMinutes(other.start) < toMinutes(proposal.end)
  );
}

function countVotes(votes) {
  const counts = { yes: 0, maybe: 0, no: 0 };
  Object.values(votes).forEach((v) => { counts[v] += 1; });
  return counts;
}

function budgetLeft(accepted) {
  return accepted.reduce((left, p) => left - p.cost, BUDGET_PER_PERSON);
}

// Score = group support, minus penalties for cost and clashes
function scoreProposal(proposal, accepted) {
  const others = accepted.filter((p) => p.id !== proposal.id);
  const { yes, maybe } = countVotes(proposal.votes);
  const support = ((yes + maybe * 0.5) / MEMBERS.length) * 100;
  const left = budgetLeft(others);

  let costPenalty = 0;
  if (proposal.cost > left) costPenalty = 40;
  else if (left > 0) costPenalty = (proposal.cost / left) * 20;

  const clashPenalty = findClashes(proposal, others).length > 0 ? 30 : 0;
  return Math.max(0, Math.round(support - costPenalty - clashPenalty));
}

function whyNotAccept(proposal, accepted) {
  if (countVotes(proposal.votes).yes <= MEMBERS.length / 2) {
    return 'Needs a majority of yes votes';
  }
  if (findClashes(proposal, accepted).length > 0) {
    return 'Clashes with an accepted plan';
  }
  if (proposal.cost > budgetLeft(accepted)) {
    return 'Costs more than the budget left';
  }
  return '';
}

function checkForm(form) {
  if (!form.name.trim()) return 'Enter an activity name';
  if (!parseDate(form.date)) return 'Use a real date: YYYY-MM-DD';
  const start = toMinutes(form.start);
  const end = toMinutes(form.end);
  if (start === null || end === null) return 'Use 24-hour times like 09:30';
  if (end <= start) return 'End time must be after start time';
  if (parseCost(form.cost) === null) return 'Enter a cost like 25 or 0';
  return '';
}

// ---------- One proposal ----------
function ProposalCard({
  proposal, accepted, onVote, onToggleAccept, onDelete, onShare,
}) {
  const isAccepted = accepted.some((p) => p.id === proposal.id);
  const counts = countVotes(proposal.votes);
  const clashes = findClashes(proposal, accepted);
  const blocker = isAccepted ? '' : whyNotAccept(proposal, accepted);

  return (
    <View style={[styles.card, isAccepted && styles.accepted]}>
      <Text style={styles.name}>
        {isAccepted ? '✓ ' : ''}{proposal.name}
      </Text>
      <Text>{proposal.date}, {proposal.start} - {proposal.end}</Text>
      <Text>{money(proposal.cost)} per person</Text>
      <Text>Score: {scoreProposal(proposal, accepted)} / 100</Text>
      <Text>
        Yes {counts.yes} · Maybe {counts.maybe} · No {counts.no}
      </Text>

      {clashes.length > 0 && (
        <Text style={styles.error}>
          Clashes with {clashes.map((c) => c.name).join(', ')}
        </Text>
      )}

      {!isAccepted && MEMBERS.map((member) => (
        <View key={member} style={styles.row}>
          <Text style={styles.member}>{member}</Text>
          {VOTES.map((vote) => {
            const selected = proposal.votes[member] === vote;
            return (
              <Pressable
                key={vote}
                onPress={() => onVote(proposal.id, member, vote)}
                style={[styles.chip, selected && styles.chipOn]}
                accessibilityRole="button"
                accessibilityLabel={`${member} votes ${vote}`}
                accessibilityState={{ selected }}
              >
                <Text style={selected && styles.chipTextOn}>{vote}</Text>
              </Pressable>
            );
          })}
        </View>
      ))}

      {blocker ? <Text style={styles.hint}>{blocker}</Text> : null}
      <Button
        title={isAccepted ? 'Undo accept' : 'Accept into plan'}
        disabled={blocker !== ''}
        onPress={() => onToggleAccept(proposal.id)}
      />
      <Button title="Share" onPress={() => onShare(proposal)} />
      <Button title="Delete" onPress={() => onDelete(proposal.id)} />
    </View>
  );
}

// ---------- Screen ----------
export default function DecisionScreen() {
  const [form, setForm] = useState(EMPTY);
  const [proposals, setProposals] = useState([]);
  const [acceptedIds, setAcceptedIds] = useState([]);
  const [error, setError] = useState('');

  const accepted = proposals.filter((p) => acceptedIds.includes(p.id));
  const ranked = [...proposals].sort(
    (a, b) => scoreProposal(b, accepted) - scoreProposal(a, accepted)
  );

  function updateField(key, value) {
    setForm({ ...form, [key]: value });
  }

  function addProposal() {
    const problem = checkForm(form);
    if (problem) return setError(problem);

    const proposal = {
      ...form,
      id: Date.now().toString(),
      name: form.name.trim(),
      cost: parseCost(form.cost),
      votes: {},
    };
    setProposals([...proposals, proposal]);
    setForm(EMPTY);
    setError('');
  }

  function vote(id, member, choice) {
    setProposals(proposals.map((p) =>
      p.id === id ? { ...p, votes: { ...p.votes, [member]: choice } } : p
    ));
  }

  function toggleAccept(id) {
    setAcceptedIds(
      acceptedIds.includes(id)
        ? acceptedIds.filter((x) => x !== id)
        : [...acceptedIds, id]
    );
  }

  function remove(id) {
    setProposals(proposals.filter((p) => p.id !== id));
    setAcceptedIds(acceptedIds.filter((x) => x !== id));
  }

  async function share(p) {
    const message = `Trip idea: ${p.name} on ${p.date} at ${p.start}, ${money(p.cost)} each`;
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
      <Text style={styles.title}>Decision Board</Text>
      <Text>Budget left per person: {money(budgetLeft(accepted))}</Text>

      {FIELDS.map(([key, label]) => (
        <TextInput
          key={key}
          style={styles.input}
          value={form[key]}
          onChangeText={(value) => updateField(key, value)}
          placeholder={label}
          accessibilityLabel={label}
        />
      ))}

      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Button title="Propose activity" onPress={addProposal} />

      {ranked.length === 0 && <Text>No ideas yet. Propose one!</Text>}
      {ranked.map((p) => (
        <ProposalCard
          key={p.id}
          proposal={p}
          accepted={accepted}
          onVote={vote}
          onToggleAccept={toggleAccept}
          onDelete={remove}
          onShare={share}
        />
      ))}
    </ScrollView>
  );
}

// ---------- Styles ----------
const styles = StyleSheet.create({
  screen: { padding: 24, paddingTop: 60, paddingBottom: 60 },
  title: { fontSize: 28, fontWeight: 'bold' },
  input: { borderWidth: 1, borderColor: '#888', borderRadius: 8, padding: 10, marginTop: 8 },
  card: { borderWidth: 1, borderColor: '#ccc', borderRadius: 10, padding: 12, marginTop: 12 },
  accepted: { borderColor: '#15803d', borderWidth: 2 },
  name: { fontSize: 18, fontWeight: 'bold' },
  row: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  member: { width: 60 },
  chip: { borderWidth: 1, borderColor: '#555', borderRadius: 16, padding: 8, marginRight: 8 },
  chipOn: { backgroundColor: '#1d4ed8', borderColor: '#1d4ed8' },
  chipTextOn: { color: '#fff' },
  hint: { color: '#555', marginTop: 8 },
  error: { color: '#b00020', marginVertical: 4 },
});