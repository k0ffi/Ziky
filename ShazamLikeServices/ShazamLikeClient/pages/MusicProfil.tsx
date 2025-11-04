import React, { useEffect } from 'react';
import { View, Text, Image, ScrollView, StyleSheet, Dimensions, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';

export default function MusicProfilePage({ route }) {
  const navigation = useNavigation();
  
  const { json_response } = route.params || {};

  // Protection si json_response est nul ou mal formé
  if (!json_response) {
    useEffect(() => {
      Alert.alert(
        "Erreur",
        "json_response est nul ou invalide : " + JSON.stringify(json_response),
        [{ text: "OK", onPress: () => navigation.goBack() }]
      );
    }, []);
    return null; // On ne rend rien si les données sont invalides
  }

  let dataString = "{}";
  try {
    dataString = JSON.stringify(json_response.response?.message || json_response || {});
  } catch (e) {
    Alert.alert(
      "Erreur JSON",
      "Impossible de parser json_response : " + e.message,
      [{ text: "OK", onPress: () => navigation.goBack() }]
    );
    return null;
  }

  // Nettoyage de la chaîne pour extraire la partie 'track'
  let data1 = dataString.replace("Audio recognized:", "Audio_recognized\":")
                        .replace("\"Audio_recognized\": {", "")
                        .slice(0, -2)
                        .match(/'track': \{.*?\},/s);

  if (!data1) {
    useEffect(() => {
      Alert.alert(
        "Erreur",
        "Impossible de trouver la section 'track' dans json_response : " + dataString,
        [{ text: "OK", onPress: () => navigation.goBack() }]
      );
    }, []);
    return null;
  }

  let data2 = data1[0].replace("'track': {", "").slice(0, -1);

  let jsonString = data2
    .replace(/'/g, '"')        // Remplace toutes les quotes simples par doubles
    .replace(/,}/g, '}')       // Supprime les virgules finales avant }
    .replace(/,]/g, ']');      // Supprime les virgules finales avant ]

  let parsedData = {};
  try {
    parsedData = JSON.parse("{" + jsonString + "}");
  } catch (e) {
    Alert.alert(
      "Erreur JSON",
      "Impossible de parser la section 'track' : " + e.message,
      [{ text: "OK", onPress: () => navigation.goBack() }]
    );
    return null;
  }

  // Sélection des champs pertinents à afficher
  const fields = [
    { label: 'Title', value: parsedData.title },
    { label: 'Subtitle', value: parsedData.subtitle },
    { label: 'Type', value: parsedData.type },
    { label: 'Key', value: parsedData.key },
    { label: 'Layout', value: parsedData.layout },
  ];

  const screenWidth = Dimensions.get('window').width;
  const bannerHeight = 250;

  return (
    <View style={styles.container}>
      {/* Background parallaxe */}
      <Image
        source={{ uri: parsedData.images?.background }}
        style={[styles.backgroundImage, { width: screenWidth, height: bannerHeight }]}
        blurRadius={3}
      />

      <ScrollView contentContainerStyle={{ paddingTop: bannerHeight }}>
        <View style={styles.contentContainer}>
          {fields.map((field, index) => (
            <View style={styles.row} key={index}>
              <Text style={styles.label}>{field.label}</Text>
              <Text style={styles.value}>{field.value}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#101010',
  },
  backgroundImage: {
    position: 'absolute',
    top: 0,
    resizeMode: 'cover',
  },
  contentContainer: {
    padding: 20,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#1e1e1e',
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
  },
  label: {
    color: '#00ff80',
    fontWeight: 'bold',
    width: '40%',
  },
  value: {
    color: '#fff',
    width: '55%',
  },
});
