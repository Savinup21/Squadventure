import {useState} from 'react';
import {ScrollView, View, Text, TextInput, Button, Share, StyleSheet } from 'react-native';
import { usePersistentState } from './usePersistentState';
import {useTrip} from './TripContext';
import { parseCost, money } from './utils';
import { findClashes, countVotes, budgetLeft, scoreProposal, whyNotAccept, checkForm } from './decisionLogic';
import { Chip } from './Chip';
import PickerField from './PickerField';
import { textToDate } from './pickerFormat';


const VOTES = ['yes', 'maybe', 'no'];
const EMPTY = {name: '', date: '', start: '', end: '', cost: ''};
const FIELDS = [
  ['name', 'Activity'],
  ['date', 'Date', 'date'],
  ['start', 'Start time', 'time'],
  ['end', 'End time', 'time'],
  ['cost', 'Cost per person', 'text'],
];


function ProposalCard({
  proposal, members, perPerson, accepted, onVote, onToggleAccept, onDelete, onShare,
}) {
  const isAccepted = accepted.some((p) => p.id === proposal.id);
  const counts = countVotes(proposal.votes);
  const clashes = findClashes(proposal, accepted);
  const blocker = isAccepted ? '' : whyNotAccept(proposal, accepted, members, perPerson);

  return (
    <View style={[styles.card, isAccepted && styles.accepted]}>
      <Text style={styles.name}>
        {isAccepted ? '✓ ' : ''}{proposal.name}
      </Text>
      <Text>{proposal.date}, {proposal.start} - {proposal.end}</Text>
      <Text>{money(proposal.cost)} per person</Text>
      <Text>Score: {scoreProposal(proposal, accepted, members, perPerson)} / 100</Text>
      <Text>Yes {counts.yes} · Maybe {counts.maybe} · No {counts.no}</Text>


      {clashes.length > 0 && (
        <Text style={styles.error}>
          Clashes with {clashes.map((c) => c.name).join(', ')}
        </Text>
      )}


      {!isAccepted && members.map((member) => (
        <View key={member} style={styles.row}>
          <Text style={styles.member}>{member}</Text>
          {VOTES.map((vote) => (
            <Chip
              key={vote}
              label={vote}
              selected={proposal.votes[member] === vote}
              onPress={() => onVote(proposal.id, member, vote)}
              />
      ))}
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


export default function DecisionScreen() {
  const {trip} = useTrip();
  const {members} = trip;
  const perPerson = Math.floor(trip.budgetCents / members.length);

  const [form, setForm] = useState(EMPTY);
  const [proposals, setProposals] = usePersistentState('proposals-v1', []);
  const [acceptedIds, setAcceptedIDs] = usePersistentState('accepted-v1', []);
  const [error, setError] = useState('');

  const accepted = proposals.filter((p) => acceptedIds.includes(p.id));
  const ranked = [...proposals].sort(
    (a,b) => 
      scoreProposal(b, accepted, members, perPerson) - scoreProposal(a, accepted, members, perPerson)
  );


  function updateField(key, value) {
    setForm({...form, [key]: value});
  }

  function addProposal() {
    const problem = checkForm(form, trip.start, trip.end);
    if (problem)  {
      return setError(problem);
    }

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
    p.id === id ? { ...p, votes: {...p.votes, [member]: choice } } : p 
  ));
}

function toggleAccept(id) {
  setAcceptedIDs(
    acceptedIds.includes(id)
      ? acceptedIds.filter((x) => x !== id)
      : [...acceptedIds, id]
  );

}

function remove(id) {
  setProposals(proposals.filter((p) => p.id !== id));
  setAcceptedIDs(acceptedIds.filter((x) => x !== id));
}

async function share(p) {
  const message = `Trip Idea:  ${p.name} on ${p.date} at ${p.start}, ${money(p.cost)} each`;
  try {
    await Share.share({message});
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
    <Text>Budget left per person: {money(budgetLeft(accepted, perPerson))}</Text>

    {FIELDS.map(([key, label, kind]) => 
      kind === 'text' ? (
        <TextInput
          key={key}
          style={styles.input}
          value={form[key]}
          onChangeText={(value) => updateField(key, value)}
          placeholder={label}
          accessibilityLabel={label}
          />
    ) : (
        <PickerField
          key={key}
          label={label}
          mode={kind}
          value={form[key]}
          onChange={(value) => updateField(key, value)}
          minimumDate={textToDate(trip.start)}
          maximumDate={textToDate(trip.end)}
        />
    )
  )}


    {error ? <Text style={styles.error}>{error}</Text> : null}
    <Button title="Propose Activity" onPress={addProposal} />


    {ranked.length === 0 && <Text>No ideas yet. Propose one!</Text>}
    {ranked.map((p) => (
      <ProposalCard
      key={p.id}
      proposal={p}
      accepted={accepted}
      members={members}
      perPerson={perPerson}
      onVote={vote}
      onToggleAccept={toggleAccept}
      onDelete={remove}
      onShare={share}
    />
    ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {padding: 24, paddingTop: 60, paddingBottom: 60},
  title: {fontSize: 28, fontWeight: 'bold'},
  input: { borderWidth: 1, borderColor: '#888', borderRadius: 8, padding: 10, marginTop: 8 },
  card: { borderWidth: 1, borderColor: '#ccc', borderRadius: 10, padding: 12, marginTop: 12 },
  accepted: { borderColor: '#15803d', borderWidth: 2 },
  name: { fontSize: 18, fontWeight: 'bold' },
  row: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  member: { width: 60 },
  hint: { color: '#555', marginTop: 8 },
  error: { color: '#b00020', marginVertical: 4 },
});