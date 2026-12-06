import {View, Text, StyleSheet} from "react-native";
import {useTrip} from "./TripContext";

export default function TripHeader() {
    const {trip} = useTrip();



    let details = trip.start + " to " + trip.end;
    if (trip.destination) {
        details = trip.destination + ', ' + details;
    }


    return (
        <View style={styles.box}>
            <Text style={styles.name}>{trip.name}</Text>
            <Text style={styles.details}>{details}</Text>
        </View>
            );
}

const styles = StyleSheet.create({
    box: {marginBottom: 12},
    name: {fontSize: 28, fontWeight: 'bold'},
    details: {color: '#555'}, 
});