import { Button, View, Text } from 'react-native';
import { useNavigation } from '@react-navigation/native';

export default function RecordPage({ route }) {
  const navigation = useNavigation();
  const { json_response } = route.params;

  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <Text>Details Screen</Text>
      <Text>{JSON.stringify(json_response)}</Text>
      <Button title="Retour au Record musical" onPress={() => navigation.navigate('Record')} />
      </View>
  );
}