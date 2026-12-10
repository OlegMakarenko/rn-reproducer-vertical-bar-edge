/**
 * Reproducer: shows the vertical bar edge from three sources.
 *
 * @format
 */

import { useEffect, useState } from 'react';
import {
  Button,
  DeviceEventEmitter,
  StatusBar,
  StyleSheet,
  Text,
  View,
  useVerticalBarEdgeIOS,
} from 'react-native';

const VERTICAL_BAR_EDGE_EVENT = 'verticalBarEdgeDidChange';
const NO_VERTICAL_BAR_LABEL = 'none';
const NOT_READ_LABEL = 'not read yet';
const NO_EVENT_LABEL = 'no event yet';

/** Returns the text to show for an edge. */
const toLabel = (edge: string | null | undefined) =>
  edge ?? NO_VERTICAL_BAR_LABEL;

/** Shows the edge from the hook, from a direct read and from the native event. */
function App() {
  const hookEdge = useVerticalBarEdgeIOS();
  const [directReadLabel, setDirectReadLabel] = useState(NOT_READ_LABEL);
  const [eventLabel, setEventLabel] = useState(NO_EVENT_LABEL);

  useEffect(() => {
    const subscription = DeviceEventEmitter.addListener(
      VERTICAL_BAR_EDGE_EVENT,
      (event: { edge: string | null }) => setEventLabel(toLabel(event.edge)),
    );

    return () => subscription.remove();
  }, []);

  const readDirectly = () =>
    setDirectReadLabel(toLabel(StatusBar.getVerticalBarEdgeIOS()));

  return (
    <View style={styles.container}>
      <Text style={styles.label}>useVerticalBarEdgeIOS()</Text>
      <Text style={styles.value}>{toLabel(hookEdge)}</Text>

      <Text style={styles.label}>StatusBar.getVerticalBarEdgeIOS()</Text>
      <Text style={styles.value}>{directReadLabel}</Text>
      <Button title="Read now" onPress={readDirectly} />

      <Text style={styles.label}>Last {VERTICAL_BAR_EDGE_EVENT} event</Text>
      <Text style={styles.value}>{eventLabel}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'white',
  },
  label: {
    marginTop: 16,
    fontSize: 16,
    color: 'black',
  },
  value: {
    fontSize: 28,
    fontWeight: '600',
    color: 'black',
  },
});

export default App;
