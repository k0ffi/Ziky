import React, { useState, useEffect, useRef } from 'react'
import { StyleSheet, View, TouchableWithoutFeedback, Text } from 'react-native'

const AUTO_STOP_DELAY = 60 * 1000 // délai d’arrêt auto en ms (1 min)

const RecordButton = () => {
  const [isActive, setIsActive] = useState(false)
  const timeoutRef = useRef(null)

  // Fonction déclenchée lors de l’appui
  const onClick = () => {
    if (!isActive) {
      console.log('Start Record')
      startRecord()
      setIsActive(true)
      timeoutRef.current = setTimeout(() => {
        StopRecord() // arrêt auto après délai
      }, AUTO_STOP_DELAY)
    } else {
      console.log('Stop Record')
      StopRecord()
    }
  }

  // Démarrage de l’enregistrement
  const startRecord = () => {
    console.log('StartRecord() appelée')
    // -> logique d’enregistrement ici (micro, vidéo, etc.)
  }

  // Arrêt de l’enregistrement (manuel ou automatique)
  const StopRecord = () => {
    console.log('StopRecord() appelée')
    setIsActive(false)
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
      timeoutRef.current = null
    }
  }

  // Nettoyage à la destruction du composant
  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
    }
  }, [])

  return (
    <TouchableWithoutFeedback onPress={onClick}>
      <View
        style={[
          styles.burgerButton,
          isActive ? styles.burgerButtonActive : styles.burgerButtonInactive
        ]}
      >
        <Text style={styles.buttonText}>{isActive ? 'Recording...' : 'Start'}</Text>
      </View>
    </TouchableWithoutFeedback>
  )
}

const styles = StyleSheet.create({
  burgerButton: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5
  },
  burgerButtonInactive: {
    backgroundColor: 'green'
  },
  burgerButtonActive: {
    backgroundColor: 'red'
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold'
  }
})

export default RecordButton
