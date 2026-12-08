import {useState} from 'react';
import  {
  ScrollView, View, Text, TextInput, Button, Pressable, StyleSheet,
} from 'react-native';
import { usePersistentState } from './usePersistentState';
import { useTrip } from './TripContext';
import { parseDate } from './validation';
import { ChipRow } from './Chip';


const FILTERS = ['All', 'Mine', 'Open', 'Done'];

function makeId() {
    return Date.now().toString() + Math.random().toString(16).slice(2);
}


function todayText() {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${now.getFullYear()}-${month}-${day}`;
}


function isOverdue(task) {
    return !task.done && task.due < todayText();
}

function matchesFilter(task, filter, person) {
    if(filter === "Mine") {
        return task.assignee === person;
    }

    if (filter === 'Open') {
        return !task.done;
    }

    if (filter === 'Done') {
        return task.done;
    }

    return true;
}

export default function TasksScreen() {
    const {trip} = useTrip();
    const [tasks, setTasks] = usePersistentState('tasks-v1', []);
    const [person, setPerson] = useState(trip.members[0]);
    const [filter, setFilter] = useState('All');
    const [title, setTitle] = useState('');
    const [assignee, setAssignee] = useState(trip.members[0]);
    const [due, setDue] = useState('');
    const [error, setError] = useState('');

    const doneCount = tasks.filter((t) => t.done).length;

    const shown = tasks
        .filter((t) => matchesFilter(t, filter, person))
        .sort((a, b) => Number(a.done) - Number(b.done) || a.due.localeCompare(b.due));

        function addTask() {
            const clean = title.trim();

            if (clean.length < 2) {
                return setError('Task needs at least 2 characters.');
            }
            if (clean.length > 60) {
                return setError('Keep the task under 60 characters');
            }
            if (!parseDate(due)) {
                return setError('Use a real due date: YYYY-MM-DD');
            }
            if (due > trip.start) {
                return setError(`Due date must be on or before the trip starts (${trip.start})`);
            }


            const task = { id: makeId(), title: clean, assignee, due, done: false};
            setTasks([...tasks, task]);
            setTitle('');
            setDue('');
            setError('');
        }

        function toggleTask(id) {
            setTasks(tasks.map((t) => (t.id === id ? {...t, done: !t.done } : t)));
        }

        function removeTask(id) {
            setTasks(tasks.filter((t) => t.id !== id))
        }

        return (
            <ScrollView 
                contentContainerStyle={styles.screen}
                keyboardShouldPersistTaps="handled"
            >

                <Text style={styles.title}>Trip Tasks</Text>
                <Text>{doneCount} of {tasks.length} done</Text>

                <Text style={styles.label}>Who are you?</Text>
                <ChipRow options={trip.members} value={person} onChange={setPerson} />

                <Text style={styles.heading}>Add a task</Text>

                <TextInput
                    style={styles.input}
                    value={title}
                    onChangeText={setTitle}
                    placeholder="What needs doing?"
                    accessibilityLabel="Task"
                />

                <Text>Assign to</Text>
                <ChipRow options={trip.members} value={assignee} onChange={setAssignee} />

                <TextInput
                    style={styles.input}
                    value={due}
                    onChangeText={setDue}
                    placeholder="Due date (YYY-MM-DD)"
                    accessibilityLabel="Due date"
                />
                {error ? <Text style={styles.error}>{error}</Text> : null}
                <Button title="Add task" onPress={addTask}/>

                <Text style={styles.heading}>Tasks</Text>
                <ChipRow options={FILTERS} value={filter} onChange={setFilter} />

                {shown.length  === 0 && <Text>No tasks to show</Text>}
                {shown.map((t) => (
                    <View key={t.id} style={styles.card}>
                        <Pressable
                            onPress={() => toggleTask(t.id)}
                            accessibilityRole="checkbox"
                            accessibilityState={{checked: t.done}}
                        >
                            <Text style={t.done ? styles.done : styles.taskTitle}>
                                {t.done ? '☑' : '☐'} {t.title}
                            </Text>
                        </Pressable>

                        <Text style={styles.hint}>
                            {t.assignee}, due {t.due}
                        </Text>
                        {isOverdue(t) && <Text style={styles.error}>Overdue</Text>}
                        <Button title="Delete" onPress={() => removeTask(t.id)}/>                                                
                        </View>
                ))}

            </ScrollView>
    );
}

const styles = StyleSheet.create({
  screen: { padding: 24, paddingTop: 60, paddingBottom: 60 },
  title: { fontSize: 28, fontWeight: 'bold' },
  heading: { fontSize: 20, fontWeight: 'bold', marginTop: 24, marginBottom: 8 },
  label: { marginTop: 12 },
  input: { borderWidth: 1, borderColor: '#888', borderRadius: 8, padding: 10, marginVertical: 8 },
  card: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12, marginTop: 8 },
  taskTitle: { fontSize: 16 },
  done: { fontSize: 16, textDecorationLine: 'line-through', color: '#555' },
  hint: { color: '#555', fontSize: 12, marginTop: 4 },
  error: { color: '#b00020', marginVertical: 4 },
});